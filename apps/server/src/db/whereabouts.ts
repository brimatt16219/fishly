import { and, eq } from 'drizzle-orm';
import type { Database } from './database.ts';
import { idOf, LostSeat, moving, type SeatKey, type Who } from './moving.ts';
import { players } from './schema.ts';

/**
 * Where a player was in the sea, so that they are back there after a new
 * version of the server or a short break (`room/Returning.ts`). It is written
 * now and then and as they go, with nothing about when or where they were before.
 */
export interface Whereabouts {
  /** When it was so, in milliseconds since 1970. */
  at: number;
  x: number;
  z: number;
  facing: number;
  /**
   * - `foot`: on ground they may come back to.
   * - `boat`: aboard their own boat, which `boat` tells of.
   * - `none`: on something that moves, or in the middle of a fight or a trade.
   */
  on: 'foot' | 'boat' | 'none';
  /** On their own feet and no deck, though it may be in the middle of something. */
  ashore?: true;
  /** Their own boat, if it lay on the water by itself. */
  boat?: { id: string; x: number; z: number; facing: number };
  /** In the Swallow, with their boat in there by its kind, if it was (`room/Swallow.ts`). */
  swallowed?: { boat?: string };
  /** Under water in the Half-Pint: the layer, round its middle, where she went down, and whose she is if not theirs. */
  dived?: { layer: string; x: number; z: number; entry: string; host?: string; miles?: number };
}

const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** What the database has of it, if it still makes sense. */
export function readWhereabouts(value: unknown): Whereabouts | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { at, x, z, facing, on, ashore, boat, swallowed, dived } = value as Record<string, unknown>;
  if (!isNumber(at) || !isNumber(x) || !isNumber(z) || !isNumber(facing)) return undefined;
  if (on !== 'foot' && on !== 'boat' && on !== 'none') return undefined;
  const lay = (boat ?? {}) as Record<string, unknown>;
  const isBoat =
    typeof lay.id === 'string' && isNumber(lay.x) && isNumber(lay.z) && isNumber(lay.facing);
  if (on === 'boat' && !isBoat) return undefined;
  const isSwallowed = typeof swallowed === 'object' && swallowed !== null;
  const { boat: inHer } = (isSwallowed ? swallowed : {}) as Record<string, unknown>;
  return {
    ...{ at, x, z, facing, on },
    ...(ashore === true && { ashore }),
    ...(isBoat && { boat: lay as NonNullable<Whereabouts['boat']> }),
    ...(isSwallowed && { swallowed: typeof inHer === 'string' ? { boat: inHer } : {} }),
    ...readDived(dived),
  };
}

function readDived(value: unknown): Pick<Whereabouts, 'dived'> {
  const { layer, x, z, entry, host, miles } = (value ?? {}) as Record<string, unknown>;
  if (typeof layer !== 'string' || typeof entry !== 'string' || !isNumber(x) || !isNumber(z)) {
    return {};
  }
  return {
    dived: {
      ...{ layer, x, z, entry },
      ...(typeof host === 'string' && { host }),
      ...(isNumber(miles) && { miles }),
    },
  };
}

/** Keeps it, for the page that has the player: one small statement. */
export async function keepWhereabouts(
  db: Database,
  { playerId, key }: SeatKey,
  whereabouts: Whereabouts,
): Promise<void> {
  const kept = await db
    .update(players)
    .set({ whereabouts })
    .where(and(eq(players.id, playerId), eq(players.seatKey, key)))
    .returning({ id: players.id });
  if (kept.length !== 1) throw new LostSeat(playerId);
}

/** Keeps the town that has the player's bed, where a visit begins after a longer break. */
export async function keepBed(db: Database, who: Who, town: string): Promise<void> {
  const playerId = idOf(who);
  await moving(db, [who], async (tx) => {
    await tx.update(players).set({ inn: town }).where(eq(players.id, playerId));
  });
}
