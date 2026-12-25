import { eq, inArray, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { blocks, guildMembers, guilds } from './schema.ts';
import { countsOnBoards } from './watch.ts';

/**
 * The boards: who has landed the heaviest of each species, and whose book is
 * the fullest. Both are read from what the server wrote down as fish were
 * landed, never from anything a page says.
 */

/** Which board: the heaviest of a species, the heaviest of a day, or the fullest books. */
export type PlayerBoard = { fishId: string } | { day: string } | 'books';

/** Both boards in one shape: the higher `a` first, then the higher `b`, then the earlier `at`. */
const standing = (board: PlayerBoard): SQL =>
  board === 'books'
    ? sql`(select player_id, species as a, tiers as b, reached_at as at from book_standings)`
    : 'day' in board
      ? sql`(select player_id, grams as a, 0 as b, at from day_catches where day = ${board.day})`
      : sql`(select player_id, line_grams as a, 0 as b, line_at as at
        from species_progress where fish_id = ${board.fishId} and line_grams > 0)`;

/** Not limited for how they play. Left out here, when a board is read: nothing of theirs is deleted. */
const fair = countsOnBoards(sql`s.player_id`);

/**
 * The first fifty. Only the first two hundred are looked up among the
 * players: a plain join would read every one of them.
 */
export const firstFifty = (board: PlayerBoard): SQL => sql`
  select s.player_id, p.name, p.privacy, s.a, s.b
  from (select * from ${standing(board)} r order by a desc, b desc, at limit 200) s
  join players p on p.id = s.player_id
  where ${fair} order by s.a desc, s.b desc, s.at limit 50`;

/** How many stand above a player, counted to ten thousand, or no row for one who is not on it. */
export const placeOf = (board: PlayerBoard, playerId: string): SQL => sql`
  select me.a, me.b, (select count(*)::int from (
    select 1 from ${standing(board)} s
    where (s.a > me.a or (s.a = me.a and (s.b > me.b or (s.b = me.b and s.at < me.at)))) and ${fair}
    limit 10000) better) as above
  from ${standing(board)} me where me.player_id = ${playerId}`;

/** The two next to a player, on one side. */
export const nextTo = (board: PlayerBoard, playerId: string, side: 'above' | 'below'): SQL => {
  const [than, a, at] =
    side === 'above' ? [sql`>`, sql`asc`, sql`desc`] : [sql`<`, sql`desc`, sql`asc`];
  return sql`
    with me as materialized (select a, b, at from ${standing(board)} m where player_id = ${playerId})
    select s.player_id, p.name, p.privacy, s.a, s.b
    from me cross join lateral (
      select * from ${standing(board)} r
      where r.player_id <> ${playerId} and (r.a ${than} me.a or (r.a = me.a and (r.b ${than} me.b
        or (r.b = me.b and me.at ${than} r.at))))
      order by a ${a}, b ${a}, at ${at} limit 6) s
    join players p on p.id = s.player_id
    where ${fair} order by s.a ${a}, s.b ${a}, s.at ${at} limit 2`;
};

/**
 * Writes down how full a player's book is, after a new species or a new tier.
 * Without a player it does so for everybody who has caught something and is not written down yet.
 */
export async function standBook(
  tx: Transaction,
  mastery: readonly number[],
  playerId?: string,
): Promise<void> {
  const tiers = sql.join(
    mastery.map((catches) => sql`(catches >= ${catches})::int`),
    sql` + `,
  );
  await tx.execute(sql`
    insert into book_standings as b (player_id, species, tiers, reached_at)
    select player_id, count(*), sum(${tiers}), now() from species_progress
    where catches > 0 and ${
      playerId
        ? sql`player_id = ${playerId}`
        : sql`not exists (select 1 from book_standings s where s.player_id = species_progress.player_id)`
    } group by player_id
    on conflict (player_id) do update set
      species = excluded.species, tiers = excluded.tiers, reached_at = excluded.reached_at
    where (b.species, b.tiers) <> (excluded.species, excluded.tiers)`);
}

/** One row of a board, as the server knows it. */
export interface Standing {
  playerId: string;
  name: string | null;
  privacy: unknown;
  a: number;
  b: number;
}

export async function rowsOf<T>(db: Database, query: SQL): Promise<T[]> {
  const answer = (await db.execute(query)) as unknown;
  // PGlite gives an object with the rows in it, and postgres.js the rows themselves.
  return (Array.isArray(answer) ? answer : (answer as { rows: T[] }).rows) as T[];
}

type Row = { player_id: string; name: string | null; privacy: unknown; a: number; b: number };
const standingOf = ({ player_id, name, privacy, a, b }: Row): Standing => ({
  playerId: player_id,
  name,
  privacy,
  a: Number(a),
  b: Number(b),
});

export async function readFirst(db: Database, board: PlayerBoard): Promise<Standing[]> {
  return (await rowsOf<Row>(db, firstFifty(board))).map(standingOf);
}

/** Past this many above them, a player's place is not worked out. */
export const FARTHEST = 10_000;

/** A player's own row and its place, with the two on either side, best first. Nothing for one who is not on the board. */
export async function readNear(
  db: Database,
  board: PlayerBoard,
  playerId: string,
): Promise<
  | { above: number; mine: { a: number; b: number }; before: Standing[]; after: Standing[] }
  | undefined
> {
  const [me] = await rowsOf<{ a: number; b: number; above: number }>(db, placeOf(board, playerId));
  if (!me) return undefined;
  const before = (await rowsOf<Row>(db, nextTo(board, playerId, 'above'))).map(standingOf);
  const after = (await rowsOf<Row>(db, nextTo(board, playerId, 'below'))).map(standingOf);
  return {
    above: Number(me.above),
    mine: { a: Number(me.a), b: Number(me.b) },
    before: before.reverse(),
    after,
  };
}

/**
 * Counts the books of players from before there were boards, as the server
 * starts. It looks for who is missing rather than for an empty table, so that
 * one fish landed too early, or one failed try, leaves nobody out for good.
 */
export async function standEverybody(db: Database, mastery: readonly number[]): Promise<void> {
  await db.transaction((tx) => standBook(tx, mastery));
}

/** The tag of each of these players who is in a guild. */
export async function tagsOf(
  db: Database,
  who: readonly { playerId: string }[],
): Promise<ReadonlyMap<string, string>> {
  if (who.length === 0) return new Map();
  const rows = await db
    .select({ playerId: guildMembers.playerId, tag: guilds.tag })
    .from(guildMembers)
    .innerJoin(guilds, eq(guilds.id, guildMembers.guildId))
    .where(
      inArray(
        guildMembers.playerId,
        who.map(({ playerId }) => playerId),
      ),
    );
  return new Map(rows.map(({ playerId, tag }) => [playerId, tag]));
}

/** Everybody a player has blocked, or who has blocked them. */
export async function blockedEitherWay(
  db: Database,
  playerId: string,
): Promise<ReadonlySet<string>> {
  const rows = await db
    .select({ blocker: blocks.blockerId, blocked: blocks.blockedId })
    .from(blocks)
    .where(or(eq(blocks.blockerId, playerId), eq(blocks.blockedId, playerId)));
  return new Set(rows.map(({ blocker, blocked }) => (blocker === playerId ? blocked : blocker)));
}
