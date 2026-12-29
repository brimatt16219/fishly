import { randomBytes } from 'node:crypto';
import type { FriendRules } from '@fishly/content';
import type { FriendLink } from '@fishly/shared';
import { and, eq, sql } from 'drizzle-orm';
import { accountOf, faceOf } from './characters.ts';
import type { Database } from './database.ts';
import { areBlocked, pairOf } from './friends.ts';
import { accounts, friendLinks, friends, players } from './schema.ts';

/**
 * The link by which a player brings friends: one for all their characters. Making one is their yes to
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
    .where(and(eq(friendLinks.accountId, accountOf(playerId)), works(rules)));
  return row && { token: row.token, until: row.madeAt.getTime() + rules.link.days * DAY_MS };
}

/** Makes a player's link, unless the one they have still works: it may be on its way to somebody. */
export async function makeLink(db: Database, playerId: string, rules: FriendRules): Promise<void> {
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  const [of] = await db
    .select({ accountId: players.accountId })
    .from(players)
    .where(eq(players.id, playerId));
  if (!of) return;
  await db
    .insert(friendLinks)
    .values({ accountId: of.accountId, token })
    .onConflictDoUpdate({
      target: friendLinks.accountId,
      set: { token, madeAt: sql`now()`, used: 0 },
      setWhere: sql`not (${works(rules)})`,
    });
}

export async function dropLink(db: Database, playerId: string): Promise<void> {
  await db.delete(friendLinks).where(eq(friendLinks.accountId, accountOf(playerId)));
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
      .select({
        accountId: friendLinks.accountId,
      })
      .from(friendLinks)
      .where(and(eq(friendLinks.token, token), works(rules)))
      .for('update');
    if (!link) return 'lapsed';
    const { accountId } = link;
    const [who] = await tx
      .select({ playerId: faceOf(sql`${accountId}`), me: accountOf(by) })
      .from(accounts)
      .where(eq(accounts.id, accountId));
    if (who?.me === accountId) return 'own';
    // Whoever made it may have no character at the moment.
    if (!who?.playerId) return 'lapsed';
    const { playerId } = who;
    if (await areBlocked(tx, by, playerId)) return 'lapsed';
    const both = await pairOf(tx, by, playerId);
    if (!both) return 'lapsed';
    const { lowId, highId } = both;
    const pair = and(eq(friends.lowId, lowId), eq(friends.highId, highId));
    const [row] = await tx
      .select({
        state: friends.state,
        // After a no or an end it is `askedBy` who has to wait.
        rests: sql<boolean>`${friends.state} in ('declined', 'ended') and ${friends.askedBy} = ${both.first}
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
      .select({ mine: count(both.first), theirs: count(accountId) })
      .from(friendLinks)
      .where(eq(friendLinks.accountId, accountId));
    if (!have || have.theirs >= rules.most) return 'lapsed';
    if (have.mine >= rules.most) return 'most';
    await tx
      .insert(friends)
      .values({ lowId, highId, askedBy: accountId, state: 'friends' })
      .onConflictDoUpdate({
        target: [friends.lowId, friends.highId],
        set: { state: 'friends', askedBy: accountId, since: sql`now()` },
      });
    await tx
      .update(friendLinks)
      .set({ used: sql`${friendLinks.used} + 1` })
      .where(eq(friendLinks.accountId, accountId));
    return { playerId };
  });
}

/** Forgets every link that has lapsed. */
export async function pruneLinks(db: Database, { link }: FriendRules): Promise<void> {
  await db
    .delete(friendLinks)
    .where(sql`${friendLinks.madeAt} <= now() - make_interval(days => ${link.days})`);
}
