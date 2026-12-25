import { and, eq, gt, lt, or, sql } from 'drizzle-orm';
import type { Database } from './database.ts';
import { seas } from './schema.ts';

/**
 * What the players of a sea have filled together outlives it for a while: the
 * meters that wake Ithmere and Orrowen, the lantern of Frostspire Reach and the lamps of
 * Lanternquay. A sea writes it now and then and as it closes, and the next one
 * to open takes it, once.
 */

/** How long it is kept for another sea, in milliseconds. */
export const SEA_KEEPS_MS = 15 * 60_000;
/** A sea that has not closed and written nothing for so long is gone: its server fell over. */
export const SEA_SILENT_MS = 90_000;

export interface Filled {
  /** The meter that wakes Ithmere, from 0 to 1, and how much of it was gifts. */
  stir: number;
  gifted: number;
  /** The one that wakes Orrowen, from 0 to 1. */
  hart: number;
  /** The one that wakes the Weatherback. */
  ray: number;
  /** And Clamorne. */
  crab: number;
  still: number;
  /** The oil in the lantern of Frostspire Reach, from 0 to 1. */
  oil: number;
  /** Seconds that lantern still burns, and each lamp of Lanternquay, by its place in the list. */
  lantern: number;
  lamps: Readonly<Record<number, number>>;
}

export const isEmpty = ({ stir, hart, ray, crab, still, oil, lantern, lamps }: Filled): boolean =>
  Math.max(stir, hart, ray, crab, still) <= 0 &&
  oil <= 0 &&
  lantern <= 0 &&
  Object.keys(lamps).length === 0;

/** Keeps what a sea has filled under that sea's own id, or forgets it once there is nothing. */
export async function keepFilled(
  db: Database,
  id: string,
  filled: Filled,
  closed: boolean,
  now = Date.now(),
): Promise<void> {
  if (isEmpty(filled)) {
    await db.delete(seas).where(eq(seas.id, id));
    return;
  }
  const { stir, gifted, hart, ray, crab, still, oil, lantern, lamps } = filled;
  const until = (seconds: number): number => Math.round(now + seconds * 1000);
  const set = {
    stir,
    gifted,
    hart,
    ray,
    crab,
    still,
    oil,
    lanternUntil: lantern > 0 ? new Date(until(lantern)) : null,
    lamps: Object.fromEntries(Object.entries(lamps).map(([lamp, left]) => [lamp, until(left)])),
    closed,
    at: new Date(now),
  };
  await db
    .insert(seas)
    .values({ id, ...set })
    .onConflictDoUpdate({ target: seas.id, set });
}

/** Takes what the sea that closed last had filled. No two seas get the same. */
export async function takeFilled(db: Database, now = Date.now()): Promise<Filled | undefined> {
  const kept = gt(seas.at, new Date(now - SEA_KEEPS_MS));
  const isGone = or(eq(seas.closed, true), lt(seas.at, new Date(now - SEA_SILENT_MS)));
  const [row] = await db
    .delete(seas)
    .where(
      eq(
        seas.id,
        sql`(select ${seas.id} from ${seas} where ${and(kept, isGone)}
          order by ${seas.at} desc limit 1 for update skip locked)`,
      ),
    )
    .returning();
  await db.delete(seas).where(lt(seas.at, new Date(now - SEA_KEEPS_MS)));
  if (!row) return undefined;
  const left = (at: number): number => Math.max(0, (at - now) / 1000);
  const lamps = Object.entries(row.lamps as Record<string, number>)
    .map(([lamp, at]) => [Number(lamp), left(at)] as const)
    .filter(([, seconds]) => seconds > 0);
  return {
    stir: row.stir,
    gifted: row.gifted,
    hart: row.hart,
    ray: row.ray,
    crab: row.crab,
    still: row.still,
    oil: row.oil,
    lantern: left(row.lanternUntil?.getTime() ?? 0),
    lamps: Object.fromEntries(lamps),
  };
}
