import { ROOM, STUCK_WAIT_SECONDS, type StuckMessage, type StuckProblem } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

interface Spot {
  x: number;
  z: number;
}

/**
 * The landing for somebody who is stuck at `from`: the nearest one on the place they stand on,
 * and only where that has none, the nearest of all they know.
 */
export function stuckLanding<Landing extends Spot>(
  from: Spot,
  landings: readonly Landing[],
  placeOf: (spot: Spot) => string | undefined,
): Landing | undefined {
  const here = placeOf(from);
  const same = here === undefined ? [] : landings.filter((spot) => placeOf(spot) === here);
  const away = (spot: Spot): number => Math.hypot(spot.x - from.x, spot.z - from.z);
  return [...(same.length > 0 ? same : landings)].sort((a, b) => away(a) - away(b))[0];
}

export interface UnstuckHost {
  isTrading(seat: Seat): boolean;
  /** Knocked out, towed, or standing where a great beast is being fought. */
  isFighting(seat: Seat): boolean;
  /** Inside a whale or a diving boat, which take them where they are going. */
  isCarried(seat: Seat): boolean;
  /** Puts somebody who is in a hall back where one comes into it. False for nobody in a hall. */
  toHallDoor(seat: Seat): boolean;
  /** The room of a place that they are in, by its id. */
  roomOf(seat: Seat): string | undefined;
  /** Out of doors by doors that are open to them now. */
  wayOut(seat: Seat): Spot | undefined;
  /** The landing for somebody out of doors. */
  landing(seat: Seat): Spot;
  put(seat: Seat, spot: Spot): void;
}

/**
 * When each player last used it, for the whole server, so that going to another sea does not
 * begin the wait again. Not saved: a wait of minutes is nothing to keep.
 */
const usedAt = new Map<string, number>();

/** "I am stuck": a player is put somewhere safe, and it takes them nowhere they could not go. */
export class Unstuck {
  private readonly room: Around;
  private readonly host: UnstuckHost;
  private readonly now: () => number;

  constructor(room: Around, host: UnstuckHost, now: () => number = Date.now) {
    this.room = room;
    this.host = host;
    this.now = now;
  }

  receive(seat: Seat): void {
    const who = seat.playerId ?? seat.id;
    const until =
      (usedAt.get(who) ?? Number.NEGATIVE_INFINITY) + STUCK_WAIT_SECONDS * 1000 - this.now();
    const problem = until > 0 ? 'wait' : this.move(seat);
    if (!problem) usedAt.set(who, this.now());
    const message: StuckMessage = problem
      ? {
          type: 'refused',
          problem,
          ...(problem === 'wait' && { seconds: Math.ceil(until / 1000) }),
        }
      : { type: 'moved' };
    this.room.send(seat, ROOM.stuck, message);
  }

  private move(seat: Seat): StuckProblem | undefined {
    const { host } = this;
    if (seat.host.busy) return 'fishing';
    if (host.isTrading(seat)) return 'trading';
    if (host.isFighting(seat)) return 'fight';
    if (seat.aboard) return 'aboard';
    if (host.isCarried(seat)) return 'away';
    if (host.toHallDoor(seat)) return undefined;
    if (host.roomOf(seat) !== undefined) {
      const out = host.wayOut(seat);
      if (!out) return 'shut';
      host.put(seat, out);
      return undefined;
    }
    host.put(seat, host.landing(seat));
    return undefined;
  }
}
