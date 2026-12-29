import { and, asc, eq, inArray, lt, ne, type SQL, sql } from 'drizzle-orm';
import type { Sign, Standing, WatchNumbers } from '../watching/signs.ts';
import { FIGHT_DAYS, type KeptFight, type WatchRecord } from '../watching/Watch.ts';
import { accountOf } from './characters.ts';
import type { Database, Transaction } from './database.ts';
import { idOf, moving, type Who } from './moving.ts';
import { keepsBoards } from './sanctions.ts';
import { players, watch } from './schema.ts';

type Row = typeof watch.$inferSelect;

const numbersOf = (value: unknown): WatchNumbers | undefined =>
  typeof value === 'object' && value !== null && 'strikes' in value
    ? (value as WatchNumbers)
    : undefined;

/**
 * True of a row whose player the boards may count: not limited for how they
 * play, or limited while the owner has the watch's limits switched off, when a
 * flag has no effect at all. Nor may they count somebody the owner has put off
 * them, whatever the switch says. `player` is the column with the player's id.
 */
export const countsOnBoards = (player: SQL): SQL =>
  sql`(${notLimited(player)} and ${keepsBoards(player)})`;

/** Only the first half of that: whether the watch lets them trade. A limit is on all characters of an account. */
export const notLimited = (player: SQL): SQL => sql`
  (exists (select 1 from switches where name = 'limits' and off)
  or not exists (select 1 from watch w join players p on p.id = w.player_id
    where p.account_id = ${accountOf(player)} and w.state = 'limited' and (w.until is null or w.until > now())))`;

const standingOf = ({ state, since, until }: Pick<Row, 'state' | 'since' | 'until'>): Standing => ({
  state: state as Standing['state'],
  since: since.getTime(),
  ...(until && { until: until.getTime() }),
});

const recordOf = (row: Row): WatchRecord => ({
  numbers: numbersOf(row.numbers),
  standing: standingOf(row),
  signs: row.signs as Sign[],
  found: numbersOf(row.found),
  fights: (row.fights as KeptFight[] | null) ?? [],
});

/** What the watch knows of a player, if it has looked at them before. */
export async function loadWatch(db: Database, playerId: string): Promise<WatchRecord | undefined> {
  const [row] = await db.select().from(watch).where(eq(watch.playerId, playerId));
  return row && recordOf(row);
}

/**
 * Keeps what a room noticed. If a person has decided about the player since
 * the room read `was`, that decision stands and is given back.
 */
export async function saveWatch(
  db: Database,
  who: Who,
  was: Standing,
  { numbers, standing, signs, found, fights }: WatchRecord,
): Promise<Standing | undefined> {
  return moving(db, [who], async (tx) => {
    const playerId = idOf(who);
    const [row] = await tx.select().from(watch).where(eq(watch.playerId, playerId));
    const now = row && standingOf(row);
    const decided = now && (now.state !== was.state || now.since !== was.since) ? now : undefined;
    const oldest = fights[0]?.at;
    const set = decided
      ? { numbers: {}, updatedAt: sql`now()` }
      : {
          numbers: numbers ?? {},
          state: standing.state,
          since: new Date(standing.since),
          until: standing.until === undefined ? null : new Date(standing.until),
          signs,
          found: found ?? null,
          fights: fights.length > 0 ? fights : null,
          fightsFrom: oldest === undefined ? null : new Date(oldest),
          updatedAt: sql`now()`,
        };
    await tx
      .insert(watch)
      .values({ playerId, ...set })
      .onConflictDoUpdate({ target: watch.playerId, set });
    return decided;
  });
}

/** Where these players stand now, those left out with whom there is nothing. */
export async function standings(
  db: Database,
  playerIds: readonly string[],
): Promise<Map<string, Standing>> {
  if (playerIds.length === 0) return new Map();
  const rows = await db
    .select()
    .from(watch)
    .where(and(inArray(watch.playerId, [...playerIds]), ne(watch.state, 'none')));
  return new Map(rows.map((row) => [row.playerId, standingOf(row)]));
}

/** Which of these players have a limit on another of their characters. It holds for this one too. */
export async function limitedBeside(
  db: Database,
  playerIds: readonly string[],
): Promise<ReadonlySet<string>> {
  if (playerIds.length === 0) return new Set();
  const rows = await db
    .select({ id: players.id })
    .from(players)
    .where(
      and(
        inArray(players.id, [...playerIds]),
        sql`exists (select 1 from watch w join players p on p.id = w.player_id
          where p.account_id = ${players.accountId} and p.id <> ${players.id}
            and w.state = 'limited' and (w.until is null or w.until > now()))`,
      ),
    );
  return new Set(rows.map(({ id }) => id));
}

/** Everyone who is watched, limited or cleared, longest first. For `pnpm watch`. */
export async function listWatched(
  db: Database,
): Promise<({ playerId: string; name: string | null } & WatchRecord)[]> {
  const rows = await db
    .select({ row: watch, name: players.name })
    .from(watch)
    .innerJoin(players, eq(players.id, watch.playerId))
    .where(ne(watch.state, 'none'))
    .orderBy(asc(watch.since));
  return rows.map(({ row, name }) => ({ playerId: row.playerId, name, ...recordOf(row) }));
}

/** A person's word on a player: nothing for `days`, or a limit that does not end by itself. */
export async function decide(
  db: Database | Transaction,
  playerId: string,
  state: 'cleared' | 'limited',
  days?: number,
): Promise<void> {
  const until = days === undefined ? null : sql`now() + make_interval(days => ${days})`;
  // Either way the fights have been looked at, and go.
  const set = { state, since: sql`now()`, until, numbers: {}, fights: null, fightsFrom: null };
  await db
    .insert(watch)
    .values({ playerId, ...set })
    .onConflictDoUpdate({ target: watch.playerId, set });
}

const DAY_MS = 24 * 60 * 60_000;

/**
 * Forgets what need not be kept: the fights once the oldest of them is 30
 * days old, the numbers of whoever has not played for 7 days, and what was
 * found of those with whom there is nothing any more.
 */
export async function pruneWatch(db: Database, now = new Date()): Promise<void> {
  const ago = (days: number): Date => new Date(now.getTime() - days * DAY_MS);
  await db
    .update(watch)
    .set({ fights: null, fightsFrom: null })
    .where(lt(watch.fightsFrom, ago(FIGHT_DAYS)));
  await db
    .update(watch)
    .set({ numbers: {} })
    .where(lt(watch.updatedAt, ago(7)));
  // A flag that led nowhere, a limit that ran out and a person's word that no longer stands.
  await db
    .update(watch)
    .set({ state: 'none', until: null })
    .where(
      sql`(${watch.state} = 'watched' and ${watch.since} < ${ago(14).toISOString()}::timestamptz)
        or (${watch.state} in ('limited', 'cleared') and ${watch.until} < ${now.toISOString()}::timestamptz)`,
    );
  await db
    .update(watch)
    .set({ signs: [], found: null, fights: null, fightsFrom: null })
    .where(eq(watch.state, 'none'));
}
