import type { PintFind, PintLayer } from '@fishly/content';
import {
  isPintBumped,
  type PintBump,
  type PintMessage,
  pintBumpBy,
  pintBumpLasts,
  pintCorkAt,
  sincePintBump,
} from '@fishly/shared';
import type { Hull } from './HalfPint.ts';
import type { Seat } from './IslandRoom.ts';

/** What this asks of the boats that it belongs to. */
interface Boats {
  now(): number;
  /** Metres a second below which she lies still. */
  still: number;
  aboard(hull: Hull): Seat[];
  hullsIn(layer: PintLayer): Hull[];
  foundBy(seat: Seat): readonly string[];
  give(seat: Seat, find: Pick<PintFind, 'id' | 'xp'>, hull: Hull): void;
  tell(seat: Seat, message: PintMessage): void;
  did(seat: Seat, act: 'corks'): void;
}

/** How far one bump has carried one of them. */
interface Ride {
  bump: PintBump;
  metres: number;
}

/** How far a page may be from the room in where the ring is, in metres: a third of a second of it. */
const RING_SLACK = 3;

/**
 * The bump that goes through the Corks (`packages/content/src/halfPintCorks.ts`): when one
 * begins, for everybody in the layer, and how far it has carried whom. A boat that lies still
 * is never moved by it, so nobody's nudge takes a line from anybody.
 */
export class PintNudges {
  private readonly bumps = new Map<PintLayer, PintBump>();
  private readonly rides = new WeakMap<Hull, Ride>();
  private readonly boats: Boats;

  constructor(boats: Boats) {
    this.boats = boats;
  }

  settle(): void {
    for (const layer of this.bumps.keys())
      if (this.boats.hullsIn(layer).length === 0) this.bumps.delete(layer);
  }

  greet(seat: Seat, layer: PintLayer): void {
    const bump = this.bumps.get(layer);
    if (bump) this.boats.tell(seat, this.words(layer, bump));
  }

  /** The wait for a bite where the ring has just passed, as a share of what it was. */
  wait(layer: PintLayer, at: { x: number; z: number }): number {
    const { corks } = layer;
    const since = corks && sincePintBump(corks, this.bumps.get(layer), this.boats.now(), at);
    return corks && since !== undefined && since <= corks.stirs ? corks.wait : 1;
  }

  /** How many metres a second more she may go just now, from where she was to where she says she is. */
  carries(layer: PintLayer, ...spots: { x: number; z: number }[]): number {
    const { corks } = layer;
    const bump = this.bumps.get(layer);
    if (!corks || !bump) return 0;
    const now = this.boats.now();
    return spots.some((at) => isPintBumped(corks, bump, now, at, RING_SLACK)) ? corks.runs : 0;
  }

  /** She has come so far with the ring round her. */
  rode(hull: Hull, layer: PintLayer, metres: number): void {
    const { corks } = layer;
    const bump = this.bumps.get(layer);
    if (!corks || !bump) return;
    let ride = this.rides.get(hull);
    if (ride?.bump !== bump) {
      ride = { bump, metres: 0 };
      this.rides.set(hull, ride);
    }
    const before = ride.metres;
    ride.metres += metres;
    if (before >= corks.ride || ride.metres < corks.ride) return;
    const { aboard, foundBy, give, did } = this.boats;
    const find = layer.finds.find(({ id }) => id === corks.find);
    for (const seat of aboard(hull)) {
      if (find && !foundBy(seat).includes(find.id)) give(seat, find, hull);
      did(seat, 'corks');
    }
  }

  /** Whoever is under way and touches a cork sets off the next, once the last has gone by. */
  tick(hull: Hull, layer: PintLayer): void {
    const { corks } = layer;
    if (!corks) return;
    const { now, still, aboard, hullsIn, tell } = this.boats;
    const last = this.bumps.get(layer);
    if (last && now() < last.at + pintBumpLasts(corks) + corks.rests) return;
    const { at } = hull;
    if (Math.hypot(at.vx, at.vz) <= still || pintCorkAt(corks, at) === undefined) return;
    const bump = pintBumpBy(at, now());
    this.bumps.set(layer, bump);
    for (const one of hullsIn(layer))
      for (const seat of aboard(one)) tell(seat, this.words(layer, bump));
  }

  private words(layer: PintLayer, { x, z, at }: PintBump): PintMessage {
    return { type: 'bump', layer: layer.id, now: this.boats.now(), x, z, at };
  }
}
