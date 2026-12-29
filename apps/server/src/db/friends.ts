import type { FriendRules } from '@fishly/content';
import { type Privacy, readPrivacy } from '@fishly/shared';
import { and, eq, ne, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { idOf, moving, type Who } from './moving.ts';
import { blocks, friends, players } from './schema.ts';

/**
 * Friendships. Two players have one row, whoever asked, so two asks that
 * cross can only meet in it. A no is never told to the one who asked, and
 * whoever said it is the only one of the two who may ask again at once.
 */

/** Another player, as somebody's list of friends and asks has them. */
export interface FriendRow {
  /** Of the row, not the player. */
  id: string;
  playerId: string;
  name: string | null;
  privacy: Privacy;
  /** 'sent' also stands for an ask that got a no: that is not told. */
  state: 'friends' | 'asked' | 'sent';
}

const older = (days: number): SQL => sql`${friends.since} < now() - make_interval(days => ${days})`;
const has = (playerId: string): SQL => sql`${playerId} in (${friends.lowId}, ${friends.highId})`;
const friendsOf = (id: string): SQL => sql`(select count(*)::int from friends f
  where f.state = 'friends' and ${id} in (f.low_id, f.high_id))`;

/**
 * Asks somebody to be friends. If they had asked first, the two are friends
 * now, as long as neither has too many. After a no, or an end, whoever said
 * it may ask again at once and the other only after `restDays`. The page is
 * told 'sent' in every case but 'friends'.
 */
export async function askFriend(
  db: Database,
  from: string,
  to: string,
  { most, lapseDays, restDays }: FriendRules,
): Promise<'friends' | 'sent' | 'quiet'> {
  const [lowId, highId] = from < to ? [from, to] : [to, from];
  const crossing = sql`${friends.state} = 'asked' and ${friends.askedBy} <> ${from}
    and not (${older(lapseDays)}) and ${friendsOf(from)} < ${most} and ${friendsOf(to)} < ${most}`;
  const over = sql`(${friends.state} = 'asked' and ${older(lapseDays)})
    or (${friends.state} in ('declined', 'ended') and (${friends.askedBy} <> ${from} or ${older(restDays)}))`;
  const [row] = await db
    .insert(friends)
    .values({ lowId, highId, askedBy: from })
    .onConflictDoUpdate({
      target: [friends.lowId, friends.highId],
      set: {
        state: sql`case when ${crossing} then 'friends' else 'asked' end`,
        askedBy: from,
        since: sql`now()`,
      },
      setWhere: sql`(${crossing}) or (${over})`,
    })
    .returning({ state: friends.state });
  if (!row) return 'quiet';
  return row.state === 'friends' ? 'friends' : 'sent';
}

/** Says yes to an ask, if it still stands and both have room for one more. */
export async function acceptFriend(
  db: Database,
  id: string,
  by: string,
  { most, lapseDays }: FriendRules,
): Promise<{ playerId: string } | 'most' | 'gone'> {
  const open = and(
    eq(friends.id, id),
    has(by),
    eq(friends.state, 'asked'),
    ne(friends.askedBy, by),
    sql`not (${older(lapseDays)})`,
  );
  const [made] = await db
    .update(friends)
    .set({ state: 'friends', since: sql`now()` })
    .where(
      and(
        open,
        sql`${friendsOf(by)} < ${most}`,
        sql`(select count(*) from friends f where f.state = 'friends'
          and ${friends.askedBy} in (f.low_id, f.high_id)) < ${most}`,
      ),
    )
    .returning({ playerId: friends.askedBy });
  if (made) return made;
  const [still] = await db.select({ id: friends.id }).from(friends).where(open);
  return still ? 'most' : 'gone';
}

/**
 * Ends a friendship, takes back an ask, or says no to one. The other is told
 * nothing, and is the one who then has to wait before asking. Gives the other
 * player, if there was anything to end.
 */
export async function endFriend(
  db: Database,
  where: { id: string } | { with: string },
  by: string,
): Promise<string | undefined> {
  const mine = and('id' in where ? eq(friends.id, where.id) : has(where.with), has(by));
  const other = sql<string>`case when ${friends.lowId} = ${by} then ${friends.highId} else ${friends.lowId} end`;
  const [back] = await db
    .delete(friends)
    .where(and(mine, eq(friends.state, 'asked'), eq(friends.askedBy, by)))
    .returning({ other });
  if (back) return back.other;
  // An ask that got a no, taken back by who asked, only leaves their list: the no still rests.
  const [ended] = await db
    .update(friends)
    .set({
      state: sql`case when ${friends.state} = 'asked' then 'declined' else 'ended' end`,
      askedBy: sql`case when ${friends.state} = 'friends' then ${other} else ${friends.askedBy} end`,
      since: sql`case when ${friends.state} = 'declined' then ${friends.since} else now() end`,
    })
    .where(
      and(
        mine,
        or(
          eq(friends.state, 'friends'),
          and(eq(friends.state, 'asked'), ne(friends.askedBy, by)),
          and(eq(friends.state, 'declined'), eq(friends.askedBy, by)),
        ),
      ),
    )
    .returning({ other });
  return ended?.other;
}

/** The other of two friends, and since when they are, by the row of it that a page knows. */
export async function friendSince(
  db: Database,
  id: string,
  by: string,
): Promise<{ playerId: string; since: number } | undefined> {
  const [row] = await db
    .select({ lowId: friends.lowId, highId: friends.highId, since: friends.since })
    .from(friends)
    .where(and(eq(friends.id, id), has(by), eq(friends.state, 'friends')));
  if (!row) return undefined;
  return { playerId: row.lowId === by ? row.highId : row.lowId, since: row.since.getTime() };
}

/** A player's friends, the asks waiting for them, and those they sent. */
export async function listFriends(
  db: Database,
  playerId: string,
  { lapseDays }: FriendRules,
): Promise<FriendRow[]> {
  const rows = await db
    .select({
      id: friends.id,
      playerId: players.id,
      name: players.name,
      privacy: players.privacy,
      state: friends.state,
      askedBy: friends.askedBy,
    })
    .from(friends)
    .innerJoin(
      players,
      sql`${players.id} = case when ${friends.lowId} = ${playerId} then ${friends.highId} else ${friends.lowId} end`,
    )
    .where(
      and(
        has(playerId),
        or(
          eq(friends.state, 'friends'),
          and(
            or(
              eq(friends.state, 'asked'),
              and(eq(friends.state, 'declined'), eq(friends.askedBy, playerId)),
            ),
            sql`not (${older(lapseDays)})`,
          ),
        ),
      ),
    )
    .orderBy(sql`lower(${players.name})`, friends.id);
  return rows.map(({ state, askedBy, privacy, ...row }) => ({
    ...row,
    privacy: readPrivacy(privacy),
    state: state === 'friends' ? 'friends' : askedBy === playerId ? 'sent' : 'asked',
  }));
}

/** What limits asking: friends now, asks out that got no answer, and asks sent in the last day. */
export async function askCounts(
  db: Database,
  playerId: string,
  { lapseDays }: FriendRules,
): Promise<{ friends: number; out: number; today: number }> {
  const [counts] = await db
    .select({
      friends: sql<number>`count(*) filter (where ${friends.state} = 'friends')::int`,
      // One that got a no counts on, or the count would tell of it.
      out: sql<number>`count(*) filter (where ${friends.state} in ('asked', 'declined')
        and ${friends.askedBy} = ${playerId} and not (${older(lapseDays)}))::int`,
      today: sql<number>`count(*) filter (where ${friends.state} in ('asked', 'declined')
        and ${friends.askedBy} = ${playerId} and not (${older(1)}))::int`,
    })
    .from(friends)
    .where(has(playerId));
  return counts ?? { friends: 0, out: 0, today: 0 };
}

/**
 * Whether an ask from one player may reach another: no block either way, their
 * settings let it, and not too many wait for them already. The one who asks is
 * never told.
 */
export async function takesAsk(
  db: Database,
  { from, to, here }: { from: string; to: string; here: boolean },
  { waiting, lapseDays }: FriendRules,
): Promise<boolean> {
  const [them] = await db
    .select({
      privacy: players.privacy,
      waiting: sql<number>`(select count(*)::int from ${friends}
        where ${has(to)} and ${friends.state} = 'asked' and ${friends.askedBy} <> ${to}
          and not (${older(lapseDays)}))`,
    })
    .from(players)
    .where(eq(players.id, to));
  if (!them || them.waiting >= waiting || (await areBlocked(db, from, to))) return false;
  const { asks } = readPrivacy(them.privacy);
  return asks === 'anyone' || (asks === 'here' && here);
}

/** Whether one of two players has blocked the other. */
export async function areBlocked(
  db: Database | Transaction,
  a: string,
  b: string,
): Promise<boolean> {
  const found = await db
    .select({ id: blocks.id })
    .from(blocks)
    .where(
      or(
        and(eq(blocks.blockerId, a), eq(blocks.blockedId, b)),
        and(eq(blocks.blockerId, b), eq(blocks.blockedId, a)),
      ),
    )
    .limit(1);
  return found.length > 0;
}

/** The player with a name, whatever the capitals. */
export async function playerNamed(db: Database, name: string): Promise<string | undefined> {
  const [found] = await db
    .select({ id: players.id })
    .from(players)
    .where(sql`lower(${players.name}) = lower(${name})`);
  return found?.id;
}

export async function setPrivacy(db: Database, who: Who, privacy: Privacy): Promise<void> {
  await moving(db, [who], async (tx) => {
    await tx
      .update(players)
      .set({ privacy })
      .where(eq(players.id, idOf(who)));
  });
}

/** Forgets every no and end that has rested, and every ask as old. */
export async function pruneFriends(db: Database, { restDays }: FriendRules): Promise<void> {
  await db.delete(friends).where(and(ne(friends.state, 'friends'), older(restDays)));
}
