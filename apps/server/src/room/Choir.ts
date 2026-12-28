import { type Boat, type ChoirRules, INSIDE_ROOMS, type SongPool } from '@fishly/content';
import {
  type ChoirMessage,
  type HeldWater,
  heldWays,
  insideAt,
  isFullIn,
  isLowIn,
  liftOf,
  loudest,
  type PoolEvent,
  type Pose,
  ROOM,
  readChoirRequest,
  type SongNow,
  type SongWay,
  songAt,
  songPoolAt,
  songWays,
  Whirlpool,
} from '@fishly/shared';
import type { Water } from '../fishing/FishingHost.ts';
import type { Around } from './around.ts';
import type { Drawn } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';

/** Share of the water's way that a page may be ahead of the room or behind it, with its walk and its line. */
const SLACK = 0.1;
/** Hours after a song began in which its change is still news: a clock that is set far on changes nothing for anybody. */
const JUST_NOW = 0.12;
/** How much faster than itself a boat may go that the water carries, in metres a second: what its page may be late. */
const MORE = 1.5;
/** Seconds that the whirlpools go on by themselves once nobody is near. */
const LINGERS = 30;
/** Two who come down together do not stand in one another, in metres. */
const APART = 1;
/** Times a second that it is called. */
export const CHOIR_TICK_MS = 250;

export interface ChoirWorld {
  /** The hour of the sea, and the room's clock in seconds. */
  hour(): number;
  now(): number;
  seed(): number;
  /** Whether they own what one breathes in, for depth of this grade. */
  hasSuit(seat: Seat, grade: number): boolean;
  putAshore(seat: Seat, spot: { x: number; z: number }): void;
  /** Takes a player's boat off the water. It is still theirs, at any dock. */
  putAway(ownerId: string): void;
  /** Something that has the water of a room in its hand now. */
  held(): HeldWater | undefined;
  /** The song has changed while they stood in a room. */
  heardSong(seat: Seat, room: string): void;
}

interface Whirl {
  id: string;
  water: Whirlpool;
}

/**
 * The Sunken Choir in one room (`packages/shared/src/choir.ts`): the two whirlpools by the
 * Spire, and what the song does to whoever is below. Which song it is follows from the
 * hour, so nobody is told of it. The room decides whom a whirlpool has, who comes down
 * and who wakes at the Spire, and it loses nobody anything: a boat goes back to its dock.
 */
export class Choir {
  private readonly room: Around;
  private readonly world: ChoirWorld;
  private whirls: Whirl[] = [];
  /** When somebody was last near, for the whirlpools to be kept. */
  private nearAt = Number.NEGATIVE_INFINITY;
  /** Whose pages know of the whirlpools, and whose boats these know of. */
  private readonly told = new Set<string>();
  private readonly joined = new Map<string, Boat>();
  /** Boats on their way down, with when they are under. */
  private readonly sinking = new Map<string, number>();
  /** Lines that lie in water that a song brought, by whose they are. */
  private readonly lines = new Map<string, SongPool>();
  /** The kinds of the boats that came down last, the latest first. */
  private readonly cradled: string[] = [];
  private verse: number | undefined;

  constructor(room: Around, world: ChoirWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): ChoirRules {
    return this.room.content.choir;
  }

  private get song(): SongNow {
    return songAt(this.rules, this.world.hour());
  }

  // ------------------------------------------------------------ the song

  /** What holds of the song, for doors and ways, with what a page may be early or late. */
  get ways(): SongWay[] {
    return songWays(this.rules, this.world.hour(), SLACK);
  }

  /** The open ways of the map, with those over the floor of a room whose water is held put right. */
  walks(open: string[]): string[] {
    return heldWays(this.rules, open, this.song, this.world.held(), SLACK);
  }

  /** The water at a spot: shut while the song has it on the other side. */
  water<Of extends object>(water: Of, x: number, z: number): Of & Pick<Water, 'shut'> {
    const pool = songPoolAt(this.rules, x, z);
    if (!pool || isFullIn(this.song, pool, this.world.held(), SLACK)) return water;
    return { ...water, shut: this.rules.song.words.dry };
  }

  /** What the loudest voice makes of the wait in its own pool. */
  wait(x: number, z: number): number | undefined {
    const voice = songPoolAt(this.rules, x, z)?.voice;
    const { loud } = this.rules.song;
    return voice && voice === loudest(this.rules, this.song) ? loud.wait : undefined;
  }

  thrown(id: string, x: number, z: number): void {
    const pool = songPoolAt(this.rules, x, z);
    if (pool) this.lines.set(id, pool);
    else this.lines.delete(id);
  }

  done(id: string): void {
    this.lines.delete(id);
  }

  private sing(): void {
    const now = this.song;
    const { words } = this.rules.song;
    if (this.verse !== undefined && this.verse !== now.verse && now.since < JUST_NOW) {
      for (const seat of [...this.room.seats()]) {
        const room = this.below(seat);
        if (room) this.world.heardSong(seat, room);
      }
    }
    this.verse = now.verse;
    const held = this.world.held();
    for (const [id, pool] of [...this.lines]) {
      if (isFullIn(now, pool, held, SLACK)) continue;
      this.lines.delete(id);
      this.room.seat(id)?.host.pullIn(words.drained);
    }
    for (const seat of this.room.seats()) {
      if (seat.aboard || seat.inside) continue;
      const pool = songPoolAt(this.rules, seat.placed.x, seat.placed.z);
      if (!pool || isLowIn(this.rules, now, pool, held)) continue;
      // Whoever has the water in hand sets them down by itself.
      if (held?.weight === 1 && pool.room === held.room && pool.song !== held.full) continue;
      this.world.putAshore(seat, liftOf(pool, seat.placed.x, seat.placed.z));
      this.say(seat, { type: 'lifted' });
    }
  }

  /** The room of the city that somebody stands in. */
  private below(seat: Seat): string | undefined {
    if (seat.aboard || seat.inside) return undefined;
    const at = insideAt(INSIDE_ROOMS, seat.placed.x, seat.placed.z);
    return at?.inside.of === this.rules.place ? at.room.id : undefined;
  }

  // ------------------------------------------------------------ the whirlpools

  private get spire(): { x: number; z: number } {
    const { places } = this.room.content.sea;
    return places.find(({ id }) => id === this.rules.place) ?? { x: 0, z: 0 };
  }

  private isNear(seat: Seat): boolean {
    const { x, z } = this.spire;
    const at = seat.aboard
      ? (this.room.fleet.of(seat.aboard.ownerId)?.at ?? seat.placed)
      : seat.placed;
    return !seat.inside && Math.hypot(at.x - x, at.z - z) < this.rules.whirl.near;
  }

  /** Makes the two, once somebody is near. */
  private wake(now: number): void {
    if (this.whirls.length > 0) return;
    const { rules, pool, homes, landings } = this.rules.whirl;
    this.whirls = homes.map(({ id, x, z }) => ({
      id,
      water: new Whirlpool(rules, pool, { x, z }, landings, this.world.seed(), now),
    }));
  }

  private rest(): void {
    this.whirls = [];
    this.told.clear();
    this.joined.clear();
    this.sinking.clear();
  }

  /** Who has come near and who has gone, and whose boats the water knows. */
  private look(now: number): void {
    const near = new Set<string>();
    for (const seat of this.room.seats()) {
      if (!this.isNear(seat)) continue;
      near.add(seat.id);
      this.nearAt = now;
      this.wake(now);
      if (!this.told.has(seat.id)) this.tellAll(seat, now);
      const isOwn = seat.aboard?.ownerId === seat.id;
      const afloat = isOwn ? this.room.fleet.of(seat.id) : undefined;
      if (afloat && this.joined.get(seat.id) !== afloat.boat && !this.sinking.has(seat.id)) {
        this.joined.set(seat.id, afloat.boat);
        for (const { water } of this.whirls) water.join(seat.id, afloat.boat, afloat.at, now);
      }
    }
    for (const id of [...this.told]) if (!near.has(id)) this.told.delete(id);
    for (const id of [...this.joined.keys()]) {
      const seat = this.room.seat(id);
      if (!near.has(id) || seat?.aboard?.ownerId !== id) this.forget(id);
    }
  }

  private forget(ownerId: string): void {
    this.joined.delete(ownerId);
    for (const { water } of this.whirls) water.leave(ownerId);
  }

  /**
   * How the water carries a player's boat now, for the room to allow it. `false`: it is on
   * its way down, and whatever its page says of it no longer counts.
   */
  drawn(ownerId: string, now: number): Drawn | false | undefined {
    if (this.sinking.has(ownerId)) return false;
    const at = this.room.fleet.of(ownerId)?.at;
    if (!at || !this.joined.has(ownerId)) return undefined;
    for (const { water } of this.whirls) {
      const { x, z } = water.carries(ownerId, at, now);
      if (x !== 0 || z !== 0) return { x, z, more: MORE };
    }
    return undefined;
  }

  /** A player's boat is where its page says. Past the black ring it goes down. */
  sailed(ownerId: string, at: Pose, now: number): void {
    if (!this.joined.has(ownerId) || this.sinking.has(ownerId)) return;
    for (const { id, water } of this.whirls) {
      const event = water.sailed(ownerId, at, now, now);
      if (event?.type !== 'taken') continue;
      this.sinking.set(ownerId, now + this.rules.whirl.rules.sinks);
      const { from } = event;
      this.sayAll({ type: 'taken', now, id, boat: ownerId, at: event.at, from });
      return;
    }
  }

  isSinking(ownerId: string): boolean {
    return this.sinking.has(ownerId);
  }

  /** Under: whoever has a suit comes down in the Dry Dock, and whoever has none wakes at the Spire. */
  private under(ownerId: string): void {
    this.sinking.delete(ownerId);
    this.forget(ownerId);
    const kind = this.room.fleet.of(ownerId)?.boat.id;
    const aboard = [...this.room.seats()].filter((seat) => seat.aboard?.ownerId === ownerId);
    const { whirl } = this.rules;
    const { wakes } = this.room.content.hazards;
    const from = (spot: { x: number; z: number }): number =>
      Math.hypot(spot.x - this.spire.x, spot.z - this.spire.z);
    // The spots by the niche of the Spire, which is the nearest shrine there is.
    const least = Math.min(...wakes.map(from));
    const niche = wakes.filter((spot) => from(spot) < least + 6);
    for (const seat of aboard) {
      const suit = this.world.hasSuit(seat, whirl.grade);
      const spot = this.freest(seat, suit ? whirl.lands : niche);
      if (spot) this.world.putAshore(seat, spot);
      this.say(seat, { type: 'landed', suit });
    }
    this.world.putAway(ownerId);
    if (!kind) return;
    this.cradled.unshift(kind);
    this.cradled.length = Math.min(this.cradled.length, this.rules.cradles.length);
    for (const seat of this.room.seats()) this.greet(seat);
  }

  private freest(
    seat: Seat,
    spots: readonly { x: number; z: number }[],
  ): { x: number; z: number } | undefined {
    const crowd = ({ x, z }: { x: number; z: number }): number =>
      [...this.room.seats()].filter(
        (one) => one !== seat && Math.hypot(one.placed.x - x, one.placed.z - z) < APART,
      ).length;
    return [...spots].sort((a, b) => crowd(a) - crowd(b))[0];
  }

  // ------------------------------------------------------------ what the room calls

  receive(seat: Seat, raw: unknown, now: number): void {
    const request = readChoirRequest(raw);
    if (request?.type !== 'here') return;
    for (const { water } of this.whirls) water.heard(seat.id, request.idle, now);
  }

  tick(): void {
    this.sing();
    const now = this.world.now();
    this.look(now);
    for (const [id, at] of [...this.sinking]) if (now >= at) this.under(id);
    for (const { id, water } of this.whirls) {
      for (const event of water.tick(now)) this.pass(id, event, now);
    }
    if (this.whirls.length > 0 && this.sinking.size === 0 && now - this.nearAt > LINGERS) {
      this.rest();
    }
  }

  private pass(id: string, event: PoolEvent, now: number): void {
    if (event.type === 'drifts') {
      this.sayAll({ type: 'drifts', now, id, stretches: event.stretches });
    } else if (event.type === 'free') {
      this.sayAll({ type: 'free', now, id, boats: event.boats });
    }
  }

  greet(seat: Seat): void {
    if (this.cradled.length > 0) this.say(seat, { type: 'cradles', boats: this.cradled });
  }

  /** Gone for good. A boat that was going down has gone with them, and their guests come to no harm. */
  left(id: string): void {
    this.lines.delete(id);
    this.told.delete(id);
    this.sinking.delete(id);
    this.forget(id);
  }

  // ------------------------------------------------------------ telling

  private tellAll(seat: Seat, now: number): void {
    this.told.add(seat.id);
    const whirls = this.whirls.map(({ id, water }) => ({
      id,
      stretches: water.course.all,
      free: water.freed,
    }));
    this.say(seat, { type: 'whirls', now, whirls });
  }

  private sayAll(message: ChoirMessage): void {
    for (const id of this.told) {
      const seat = this.room.seat(id);
      if (seat) this.say(seat, message);
    }
  }

  private say(seat: Seat, message: ChoirMessage): void {
    this.room.send(seat, ROOM.choir, message);
  }
}
