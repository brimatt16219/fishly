import type { WhyReason, Word, WordKind } from '@fishly/shared';
import { and, eq, inArray, isNull, or, type SQL, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { players, sanctions } from './schema.ts';

/**
 * What the owner has said of players, as the rooms need it. What holds is
 * worked out from the rows each time: undone, or past its end, a word is over
 * by itself, on every server alike.
 */

export type SanctionRow = typeof sanctions.$inferSelect;

/** What was taken from a player, kept so that undoing it gives back the very same. */
export interface Taken {
  coins?: number;
  /** Rows of `items`, whole. */
  fish?: Record<string, unknown>[];
  /** The name before, the plain one that was given, and when they had last changed it themselves. */
  was?: string;
  now?: string;
  changedAt?: string | null;
}

export const takenOf = (row: Pick<SanctionRow, 'taken'>): Taken => (row.taken as Taken) ?? {};

/** Neither undone nor over. */
const standing = and(
  isNull(sanctions.liftedAt),
  or(isNull(sanctions.until), sql`${sanctions.until} > now()`),
);

export function wordOf(row: SanctionRow): Word {
  const { coins, fish } = takenOf(row);
  return {
    id: row.id,
    kind: row.kind as WordKind,
    why: row.why as WhyReason,
    said: row.said,
    at: row.givenAt.getTime(),
    ...(row.until && { until: row.until.getTime() }),
    ...(coins !== undefined && { coins }),
    ...(fish && { fish: fish.length }),
  };
}

/** What a room knows of one player: their name now, and each word that holds, with whether they have read it. */
export interface Standing {
  name: string | null;
  /** They have asked for their account to be deleted, and are signed out until they take it back. */
  leaving?: true;
  words: { word: Word; read: boolean }[];
}

/** How these players stand now. */
export async function standingOf(
  db: Database,
  playerIds: readonly string[],
): Promise<Map<string, Standing>> {
  if (playerIds.length === 0) return new Map();
  const rows = await db
    .select({ id: players.id, name: players.name, leavesAt: players.leavesAt, row: sanctions })
    .from(players)
    .leftJoin(sanctions, and(eq(sanctions.playerId, players.id), standing))
    .where(inArray(players.id, [...playerIds]))
    .orderBy(sanctions.givenAt);
  const found = new Map<string, Standing>();
  for (const { id, name, leavesAt, row } of rows) {
    const one = found.get(id) ?? { name, ...(leavesAt && { leaving: true as const }), words: [] };
    if (row) one.words.push({ word: wordOf(row), read: row.readAt !== null });
    found.set(id, one);
  }
  return found;
}

/** The word that keeps a player out, the one that lasts longest, if there is any. */
export function heldBy(words: readonly { word: Word }[]): Word | undefined {
  const end = ({ until }: Word): number => until ?? Number.POSITIVE_INFINITY;
  return words
    .map(({ word }) => word)
    .filter(({ kind }) => kind === 'suspension' || kind === 'ban')
    .sort((a, b) => end(b) - end(a))[0];
}

/** Notes that a player has read a word. Only their own, and only once. */
export async function readWord(db: Database, playerId: string, id: string): Promise<void> {
  await db
    .update(sanctions)
    .set({ readAt: sql`now()` })
    .where(and(eq(sanctions.id, id), eq(sanctions.playerId, playerId), isNull(sanctions.readAt)));
}

/** True of a row whose player has not been put off the boards by the owner. `player` is the column with their id. */
export const keepsBoards = (player: SQL): SQL => sql`not exists (
  select 1 from sanctions w where w.player_id = ${player}
    and w.kind in ('boards', 'ban') and w.lifted_at is null)`;
