import type { GearGives } from '@fishly/content';
import { type ParcelView, ROOM, stream, type WalkMap } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Taken } from './Finds.ts';
import type { Seat } from './IslandRoom.ts';

/** How far from its player a parcel comes down, and how near they have to walk to have it, in metres. */
const FALLS = { least: 4, most: 10 };
const TAKES = 1.3;
/** So many spots are tried before it waits for the next catch. */
const TRIES = 24;
/** Seconds that it is in the air, with its paper parachute. Nobody has it sooner. */
export const PARCEL_FALLS = 3;
/** One player has no more of them lying about. */
const MOST = 3;

interface Parcel {
  id: number;
  x: number;
  z: number;
  lands: number;
  until: number;
  held: Taken;
}

/**
 * The post of the rod Left With a Neighbour (task 5.141): after so many catches a parcel comes
 * down on the shore, where its player can walk to it in a straight line. What is in it is
 * settled as it falls, and nobody else sees it.
 */
export class Parcels {
  private readonly lying = new Map<string, Parcel[]>();
  private readonly room: Around;
  private readonly now: () => number;
  private ids = 0;

  constructor(room: Around, now: () => number) {
    this.room = room;
    this.now = now;
  }

  gone(seat: Seat): void {
    this.lying.delete(seat.id);
  }

  /** Whether one could come down now: the player stands on land, with room about them. */
  spotFor(seat: Seat, seed: number): { x: number; z: number } | undefined {
    if (seat.aboard || (this.lying.get(seat.id)?.length ?? 0) >= MOST) return undefined;
    return spotNear(this.room.walk, seat.placed, seed);
  }

  drop(seat: Seat, held: Taken, stays: number): void {
    const lands = this.now() + PARCEL_FALLS;
    const { x, z } = held;
    const all = this.lying.get(seat.id) ?? [];
    all.push({ id: ++this.ids, x, z, lands, until: lands + stays, held });
    this.lying.set(seat.id, all);
    this.tell(seat);
  }

  /** What the player has just walked up to, each of them once. */
  take(seat: Seat): Taken[] {
    const all = this.lying.get(seat.id);
    if (!all || seat.aboard) return [];
    const now = this.now();
    const { x, z } = seat.placed;
    const isHere = (one: Parcel): boolean =>
      now >= one.lands && now < one.until && Math.hypot(one.x - x, one.z - z) <= TAKES;
    const taken = all.filter(isHere);
    const left = all.filter((one) => !taken.includes(one) && now < one.until);
    if (left.length < all.length) {
      this.lying.set(seat.id, left);
      this.tell(seat);
    }
    return taken.map(({ held }) => held);
  }

  private tell(seat: Seat): void {
    const now = this.now();
    const all = (this.lying.get(seat.id) ?? []).map(
      ({ id, x, z, until }): ParcelView => ({ id, x, z, left: Math.round((until - now) * 1000) }),
    );
    this.room.send(seat, ROOM.rods, { type: 'parcels', all });
  }
}

export type ParcelRules = NonNullable<GearGives['parcels']>;

export function spotNear(
  walk: Pick<WalkMap, 'fits' | 'straight'>,
  from: { x: number; z: number },
  seed: number,
): { x: number; z: number } | undefined {
  const random = stream(seed, 'parcel');
  for (let i = 0; i < TRIES; i++) {
    const angle = random() * 2 * Math.PI;
    const away = FALLS.least + (FALLS.most - FALLS.least) * random();
    const x = Math.round((from.x + Math.sin(angle) * away) * 100) / 100;
    const z = Math.round((from.z + Math.cos(angle) * away) * 100) / 100;
    if (walk.fits(x, z) && walk.straight(from, { x, z })) return { x, z };
  }
  return undefined;
}
