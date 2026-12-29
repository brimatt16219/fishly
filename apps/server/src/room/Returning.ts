import type { Boat } from '@fishly/content';
import { districtFrom, mistAt, mistsOf, placeAt } from '@fishly/shared';
import { readWhereabouts, type Whereabouts } from '../db/whereabouts.ts';
import type { Around } from './around.ts';
import type { Afloat } from './Fleet.ts';
import type { Dived } from './HalfPint.ts';
import type { Seat } from './IslandRoom.ts';
import type { Swallowed } from './Swallow.ts';

/** How long after they were last seen a player is put back where they were, in milliseconds. */
export const BACK_WITHIN_MS = 15 * 60_000;
/** Where somebody is gets written at most so often while they go about, and so often while they do not. */
export const WRITE_EVERY_MS = 60_000;
export const WRITE_STILL_MS = 5 * 60_000;
/** Somebody who has gone no farther than this, in metres, is still where they were. */
const STILL = 3;

interface Spot {
  x: number;
  z: number;
}

/** What is asked of the room besides what everything in it may ask. */
export interface ReturningRoom {
  /** Where the way in is to whatever a player is inside of, if they are. */
  outside(seat: Seat): Spot | undefined;
  /** In the Swallow, and with which boat. */
  swallowed(seat: Seat): Swallowed | undefined;
  /** Puts them back into her, with that boat if there is one. */
  swallow(seat: Seat, boat: Boat | undefined): void;
  /** Under water in the Half-Pint, and where. */
  dived(seat: Seat): Dived | undefined;
  /** Sits them down in her again, there. Says whether it could. */
  dive(seat: Seat, was: Dived): boolean;
  /** Whether a player can stand at a spot as things are: on ground that holds, in no room and in no lair. */
  holds(seat: Seat, spot: Spot): boolean;
  /** Where cold, storm or depth would have somebody wake who is not dressed for a spot. */
  wakesFrom(seat: Seat, spot: Spot, afloat: boolean): Spot | undefined;
  /** Whether the mist lets them by now. */
  isLit(seat: Seat): boolean;
  /** In the great boss's fight, or knocked out by it. */
  isFighting(seat: Seat): boolean;
  /** Their boat is on the water again: for everybody to see. */
  showBoat(seat: Seat, afloat: Afloat): void;
  /** Stands them on their feet, or on the deck in `seat.aboard`, and tells their page. */
  put(seat: Seat, at: Spot & { facing: number }): void;
}

/**
 * Puts players back where they were after a restart of the server or a short
 * break, in this sea or the next: on the ground they stood on, or at the helm
 * of their boat as it lay. Whatever they could not simply walk back to, they
 * are put beside: before the door of the room they were in, or at the nearest
 * landing they know if they were on something that moves, in a fight or in a
 * trade. Only who was in the Swallow is back in her, for a few minutes.
 *
 * Going and coming back must win nobody anything. So the mist is as shut to
 * them as to a boat that comes to it now, whoever stood in the cold without a
 * coat wakes at the shrine as if they had stayed, a landing they have never
 * been to is no landing for them, and nobody comes back into a room or a lair.
 */
export class Returning {
  private readonly room: Around;
  private readonly host: ReturningRoom;
  /** What was last written of each player here. */
  private readonly written = new Map<string, Whereabouts>();
  /** Players whose connection went in the middle of a trade or a fight. */
  private readonly torn = new Set<string>();

  constructor(room: Around, host: ReturningRoom) {
    this.room = room;
    this.host = host;
  }

  /** The connection is gone, and with it whatever they were in the middle of. Call it before that is over. */
  dropped(seat: Seat): void {
    if (this.isBusy(seat)) this.torn.add(seat.id);
  }

  returned(seat: Seat): void {
    this.torn.delete(seat.id);
  }

  /** Where a player is, for their last write. Call it while their boat is still on the water. */
  left(seat: Seat): Whereabouts {
    const now = this.whereabouts(seat, Date.now());
    this.written.delete(seat.id);
    this.torn.delete(seat.id);
    return now;
  }

  /** Once a second: writes where people are, now and then, in case the server falls over. */
  tick(now = Date.now()): void {
    for (const seat of this.room.seats()) {
      if (seat.playerId === undefined) continue;
      const last = this.written.get(seat.id);
      const passed = now - (last?.at ?? 0);
      if (last && passed < WRITE_EVERY_MS) continue;
      const here = this.whereabouts(seat, now);
      const isStill =
        last?.on === here.on &&
        last.boat?.id === here.boat?.id &&
        Math.hypot(last.x - here.x, last.z - here.z) <= STILL;
      if (isStill && passed < WRITE_STILL_MS) continue;
      this.written.set(seat.id, here);
      // Somebody who has just come in is written of after their first minute.
      if (last) this.room.write(seat, (store, who) => store.keepWhereabouts(who, here));
    }
  }

  private isBusy(seat: Seat): boolean {
    return this.room.isTrading(seat) || this.host.isFighting(seat);
  }

  private whereabouts(seat: Seat, at: number): Whereabouts {
    const { aboard, placed } = seat;
    const own = this.room.fleet.of(seat.id);
    const boat =
      own && !own.hitch && own.berth === undefined
        ? { id: own.boat.id, x: own.at.x, z: own.at.z, facing: own.at.facing }
        : undefined;
    // The streets of the past will be gone: the last firm ground is where they came from.
    const spot = this.host.outside(seat) ?? (seat.onPast ? seat.firm : placed) ?? placed;
    const isBusy = this.torn.has(seat.id) || this.isBusy(seat);
    const swallowed = this.host.swallowed(seat);
    const dived = isBusy ? undefined : this.host.dived(seat);
    const isSailor = boat !== undefined && aboard?.ownerId === seat.id;
    return {
      at,
      x: spot.x,
      z: spot.z,
      facing: placed.facing,
      on: isBusy || swallowed ? 'none' : !aboard ? 'foot' : isSailor ? 'boat' : 'none',
      ...(!aboard && !swallowed && { ashore: true }),
      ...(boat && { boat }),
      ...(swallowed && { swallowed }),
      ...(dived && { dived }),
    };
  }

  /**
   * Puts a player who has just come in back where they were, if that was a short
   * while ago. Says whether it did: if not, they begin their visit elsewhere (`Inns.ts`).
   */
  back(seat: Seat, saved: unknown, now = Date.now()): boolean {
    const was = readWhereabouts(saved);
    if (!was || now - was.at > BACK_WITHIN_MS || was.at > now + WRITE_EVERY_MS) return false;
    if (was.swallowed) {
      // Later than that they wake in their own bed: she is long somewhere else.
      if (now - was.at > this.room.content.swallow.keeps * 1000) return false;
      const { boat } = was.swallowed;
      this.host.swallow(seat, boat === undefined ? undefined : seat.bag.boat(boat));
      return true;
    }
    const afloat = was.boat && this.floatAgain(seat, was.boat);
    const isSoon = now - was.at <= this.room.content.halfPint.keeps * 1000;
    if (was.dived && isSoon && this.host.dive(seat, was.dived)) return true;
    if (was.on === 'boat' && afloat) {
      const { helm } = afloat.boat;
      seat.aboard = { ownerId: seat.id, on: { ...helm, facing: 0, at: performance.now() } };
      // What was written of one who sailed in a hall is where its door is, and not the boat.
      const { x, z } = afloat.at;
      this.host.put(seat, { x, z, facing: was.facing });
      return true;
    }
    const wakes = this.host.wakesFrom(seat, was, was.ashore !== true);
    if (!wakes && was.on === 'foot' && this.host.holds(seat, was)) {
      this.host.put(seat, was);
      return true;
    }
    // The small place they stood on may be a district of a big island now.
    const spot = wakes ?? this.landing(seat, { ...was, ...(was.ashore && this.nowAt(was)) });
    if (spot) this.host.put(seat, { ...spot, facing: 0 });
    return spot !== undefined;
  }

  /** Their own boat, back on the water as it lay, if one can lie there now. */
  private floatAgain(
    seat: Seat,
    { id, ...at }: NonNullable<Whereabouts['boat']>,
  ): Afloat | undefined {
    const boat: Boat | undefined = seat.bag.boat(id);
    if (!boat || this.host.wakesFrom(seat, at, true)) return undefined;
    const lit = this.host.isLit(seat);
    const afloat = this.room.fleet.bringBack(seat.id, boat, at, performance.now(), lit);
    if (afloat) this.host.showBoat(seat, afloat);
    return afloat;
  }

  private nowAt(was: Whereabouts): Spot | undefined {
    const district = districtFrom(this.room.content.sea, was);
    return district && { x: district.x, z: district.z };
  }

  /**
   * The nearest landing that they know. One in the mist is for whoever the
   * mist lets by, or was on their own feet on that very island.
   */
  private landing(seat: Seat, was: Whereabouts): Spot | undefined {
    const stoodOn = was.ashore ? placeAt(this.room.content.sea, was.x, was.z)?.id : undefined;
    return this.landingFor(seat, was, stoodOn);
  }

  /** The nearest landing to a spot that a player knows and that will have them, wherever they come from. */
  landingFor(seat: Seat, was: Spot, stoodOn?: string): Spot | undefined {
    const { sea } = this.room.content;
    const mists = mistsOf(sea);
    return this.room.fleet.landingNear(was.x, was.z, (dock) => {
      const place = placeAt(sea, dock.x, dock.z)?.id;
      if (place === undefined || !seat.visited.includes(place)) return false;
      if (this.host.wakesFrom(seat, dock, false)) return false;
      return !mistAt(mists, dock) || place === stoodOn || this.host.isLit(seat);
    });
  }
}
