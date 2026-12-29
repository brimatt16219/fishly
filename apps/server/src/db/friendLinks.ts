import { randomBytes } from 'node:crypto';
import type { FriendRules } from '@fishly/content';
import type { FriendLink } from '@fishly/shared';
import { and, eq, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { areBlocked } from './friends.ts';
import { friendLinks, friends } from './schema.ts';

/**
 * The link by which a player brings friends. Making one is their yes to
 * whoever comes by it, and opening it is the other's: the two are friends at
 * once. A link that is no good says so in one way, whether it lapsed, was
 * taken back, never was, or there is a block between the two.
 */

const DAY_MS = 24 * 60 * 60_000;
/** 128 bits: nobody finds one by trying. */
const TOKEN_BYTES = 16;

const works = ({ link }: FriendRules) =>
  sql`${friendLinks.madeAt} > now() - make_interval(days => ${link.days}) and ${friendLinks.used} < ${link.most}`;

/** The link a player has, while it works. */
export async function linkOf(
  db: Database,
  playerId: string,
  rules: FriendRules,
): Promise<FriendLink | undefined> {
  const [row] = await db
    .select({ token: friendLinks.token, madeAt: friendLinks.madeAt })
    .from(friendLinks)
    .where(and(eq(friendLinks.playerId, playerId), works(rules)));
  return row && { token: row.token, until: row.madeAt.getTime() + rules.link.days * DAY_MS };
}

/** Makes a player's link, unless the one they have still works: it may be on its way to somebody. */
export async function makeLink(db: Database, playerId: string, rules: FriendRules): Promise<void> {
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  await db
    .insert(friendLinks)
    .values({ playerId, token })
    .onConflictDoUpdate({
      target: friendLinks.playerId,
      set: { token, madeAt: sql`now()`, used: 0 },
      setWhere: sql`not (${works(rules)})`,
    });
}

export async function dropLink(db: Database, playerId: string): Promise<void> {
  await db.delete(friendLinks).where(eq(friendLinks.playerId, playerId));
}

/**
 * Makes friends of a player and whoever made the link they opened, and gives
 * the id of the latter. Somebody who was told no, or whose friendship was
 * ended, by the one who made it waits as long as for an ask, and is told no
 * more than that the link does not work.
 */
export async function followLink(
  db: Database,
  token: string,
  by: string,
  rules: FriendRules,
): Promise<{ playerId: string } | 'lapsed' | 'own' | 'most'> {
  return db.transaction(async (tx) => {
    // Held to the end, so that no more come by it than may.
    const [link] = await tx
      .select({ playerId: friendLinks.playerId })
      .from(friendLinks)
      .where(and(eq(friendLinks.token, token), works(rules)))
      .for('update');
    if (!link) return 'lapsed';
    const { playerId } = link;
    if (playerId === by) return 'own';
    if (await areBlocked(tx, by, playerId)) return 'lapsed';
    const [lowId, highId] = by < playerId ? [by, playerId] : [playerId, by];
    const pair = and(eq(friends.lowId, lowId), eq(friends.highId, highId));
    const [row] = await tx
      .select({
        state: friends.state,
        // After a no or an end it is `askedBy` who has to wait.
        rests: sql<boolean>`${friends.state} in ('declined', 'ended') and ${friends.askedBy} = ${by}
          and ${friends.since} > now() - make_interval(days => ${rules.restDays})`,
      })
      .from(friends)
      .where(pair)
      .for('update');
    if (row?.state === 'friends') return { playerId };
    if (row?.rests) return 'lapsed';
    const count = (id: string) => sql<number>`(select count(*)::int from friends f
      where f.state = 'friends' and ${id}::uuid in (f.low_id, f.high_id))`;
    const [have] = await tx
      .select({ mine: count(by), theirs: count(playerId) })
      .from(friendLinks)
      .where(eq(friendLinks.playerId, playerId));
    if (!have || have.theirs >= rules.most) return 'lapsed';
    if (have.mine >= rules.most) return 'most';
    await tx
      .insert(friends)
      .values({ lowId, highId, askedBy: playerId, state: 'friends' })
      .onConflictDoUpdate({
        target: [friends.lowId, friends.highId],
        set: { state: 'friends', askedBy: playerId, since: sql`now()` },
      });
    await tx
      .update(friendLinks)
      .set({ used: sql`${friendLinks.used} + 1` })
      .where(eq(friendLinks.playerId, playerId));
    return { playerId };
  });
}

/** Forgets every link that has lapsed. */
export async function pruneLinks(db: Database, { link }: FriendRules): Promise<void> {
  await db
    .delete(friendLinks)
    .where(sql`${friendLinks.madeAt} <= now() - make_interval(days => ${link.days})`);
}
