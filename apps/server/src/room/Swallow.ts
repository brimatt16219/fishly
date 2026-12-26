import type { Boat, SwallowRules, SwallowSpot } from '@fishly/content';
import {
  atMouth,
  atSpot,
  type ClockChange,
  type Pose,
  ROOM,
  readSwallowRequest,
  type SwallowMessage,
  type SwallowProblem,
  type SwallowRequest,
  seaPassed,
  toSea,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Afloat } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';
import type { SwallowCarrier } from './SwallowCarrier.ts';

/** How much farther than its page thinks a player may be from a spot, in metres. */
const REACH_SLACK = 0.6;
/** Somebody within so many metres of her hears that she is about to shut. */
const HEARS = 45;
/** How far to each side of her mouth boats are put out, one beside the other. */
const ABREAST = [0, 5, -5, 10, -10, 15, -15] as const;
/** For the moment between a boat being put back in her and its berth being found. */
const NO_POSE: Pose = { x: 0, z: 99_999, facing: 0 };

interface Spot {
  x: number;
  z: number;
}

export interface SwallowWorld {
  /** Milliseconds, on the room's clock. */
  now(): number;
  /** The room somebody is in, by its id. */
  roomOf(seat: Seat): string | undefined;
  /** Something has hold of their boat: a boss that tows it. */
  isTowed(seat: Seat): boolean;
  /** Stands somebody on their feet at a spot, off whatever deck they were on. */
  stand(seat: Seat, at: Pose, why: string): void;
  /** Stands somebody on the deck of a boat, or on her back, by its owner's id. */
  board(seat: Seat, ownerId: string, on: Pose): void;
  /** Shows a boat where it lies now, or that it is out of sight. */
  show(ownerId: string, afloat: Afloat, isSeen: boolean): void;
  /** The nearest landing to a spot that they know, and can stand at. */
  landing(seat: Seat, near: Spot): Spot;
  /** They have been on her: on their chart. */
  sight(seat: Seat): void;
  /** Where she is, or what is in the pool, changed. */
  changed(): void;
}

/** What somebody who went away in her has to be given back: `Returning.ts`. */
export interface Swallowed {
  /** Their boat, if it was in there with them. */
  boat?: string;
}

/**
 * The Swallow, as the room keeps her (`packages/shared/src/swallow.ts`): who is let in
 * and out, by which way and with which boat, the sneeze, and the one rope over the pool.
 *
 * Nobody is ever left behind in her. Whoever has a boat in there goes out with it, and
 * whoever has none is put down at a landing they know. A boat in her is nowhere on the
 * sea: it lies in the porch, or out of sight in her cheek, until its owner takes it out,
 * calls it to a dock, or leaves.
 */
export class Swallow {
  private readonly room: Around;
  private readonly world: SwallowWorld;
  private readonly inHer: ReadonlySet<string>;
  /** Whose boat each came in on, by their own ids. */
  private readonly came = new Map<string, string>();
  /** When each who took the pepper is sneezed out, and whether they know that it waits for them. */
  private readonly sneezes = new Map<string, { at: number; waits: boolean }>();
  /** The place at which the warning was given. */
  private warned: number | undefined;
  private mouthful: { sea: number; until: number; rested: number } | undefined;

  constructor(room: Around, world: SwallowWorld) {
    this.room = room;
    this.world = world;
    this.inHer = new Set(Object.values(this.rules.rooms));
  }

  /** The room makes its boats anew as it opens, so she is asked for each time. */
  private get carrier(): SwallowCarrier {
    return this.room.fleet.swallow;
  }

  private get rules(): SwallowRules {
    return this.room.content.swallow;
  }

  // ------------------------------------------------------------ what the room asks

  isIn(seat: Seat): boolean {
    const room = this.world.roomOf(seat);
    return room !== undefined && this.inHer.has(room);
  }

  /** Where on the sea somebody in her is. */
  outside(seat: Seat): Spot | undefined {
    if (!this.isIn(seat)) return undefined;
    const { x, z } = this.carrier.swims;
    return { x, z };
  }

  /** What is in the pool now, by its place among `seas` and one more, or 0 for her own water. */
  get sea(): number {
    return this.mouthful && this.world.now() < this.mouthful.until ? this.mouthful.sea + 1 : 0;
  }

  /** A water, with the sea she has swallowed in place of her own. */
  water<W extends { area: string; habitat: string }>(found: W): W {
    if (found.habitat !== this.rules.pool) return found;
    const sea = this.rules.seas[this.sea - 1];
    return sea ? { ...found, area: sea.area, habitat: sea.habitat } : found;
  }

  /** Why nobody casts from her back just now: a fish takes a while, and she does not wait for it. */
  holdsLine({ aboard }: Seat): string | undefined {
    if (aboard?.ownerId !== this.carrier.id) return undefined;
    const { phase, left } = this.carrier.swims;
    const stays = phase === 'up' && left > this.rules.warns * 2;
    return phase === 'rising' || stays ? undefined : 'She goes down in a moment. Come in, or go.';
  }

  /** What to give back to somebody who goes away in her. */
  swallowed(seat: Seat): Swallowed | undefined {
    if (!this.isIn(seat)) return undefined;
    const boat = this.boatIn(seat.id);
    return boat ? { boat: boat.boat.id } : {};
  }

  /** Somebody who lost the connection in her is back soon enough: in the parlour, with their boat. */
  back(seat: Seat, boat: Boat | undefined): void {
    if (boat) this.berth(seat.id, this.room.fleet.float(seat.id, boat, NO_POSE, this.world.now()));
    this.enter(seat, seat.id, 'parlour', 'dive');
  }

  /** They climbed onto her back, off somebody's boat. */
  climbed({ id }: Seat, from: string | undefined): void {
    if (from !== undefined) this.came.set(id, from);
  }

  left({ id }: Seat): void {
    this.came.delete(id);
    this.sneezes.delete(id);
  }

  /** Tells a page what it cannot work out for itself, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    if (this.sea > 0 && this.mouthful) {
      const left = this.secondsTo(this.mouthful.until);
      this.tell(seat, { type: 'mouthful', sea: this.mouthful.sea, left });
    }
    const due = this.sneezes.get(seat.id);
    if (due) this.tell(seat, { type: 'pepper', left: this.secondsTo(due.at) });
  }

  // ------------------------------------------------------------ what players ask

  receive(seat: Seat, raw: unknown): void {
    const request = readSwallowRequest(raw);
    if (!request) return;
    const problem = this.isBusy(seat) ? 'busy' : this.handle(seat, request.type);
    if (!problem) return;
    const left = problem === 'rests' ? this.secondsTo(this.mouthful?.rested ?? 0) : 0;
    this.tell(seat, { type: 'refused', problem, ...(left > 0 && { left }) });
  }

  private handle(seat: Seat, type: SwallowRequest['type']): SwallowProblem | undefined {
    switch (type) {
      case 'in':
        return this.goIn(seat);
      case 'out':
        return this.goOut(seat);
      case 'down':
        return this.goDown(seat);
      case 'up':
        return this.goUp(seat);
      case 'pepper':
        return this.pepper(seat);
      case 'ring':
        return this.ring(seat);
    }
  }

  private isBusy(seat: Seat): boolean {
    return (
      seat.host.busy ||
      this.room.isTrading(seat) ||
      this.room.isHeld(seat) ||
      this.world.isTowed(seat)
    );
  }

  private stands(seat: Seat, spot: SwallowSpot): boolean {
    if (this.world.roomOf(seat) !== spot.room) return false;
    return atSpot({ ...spot, reach: spot.reach + REACH_SLACK }, seat.placed);
  }

  /** In by the mouth. Whoever steers brings the boat, and everybody on it. */
  private goIn(seat: Seat): SwallowProblem | undefined {
    const { fleet } = this.room;
    const ownerId = seat.aboard?.ownerId;
    const afloat = ownerId === undefined ? undefined : fleet.of(ownerId);
    if (!ownerId || !afloat || fleet.carrier(ownerId)) return 'away';
    if (!this.carrier.isOpen) return 'shut';
    if (!atMouth(this.rules, this.carrier.at, afloat.boat, afloat.at)) return 'away';
    if (ownerId !== seat.id) {
      this.enter(seat, ownerId, 'porch', 'mouth');
      return undefined;
    }
    const crew = this.aboard(ownerId);
    if (crew.some((one) => this.isBusy(one))) return 'crew';
    this.berth(ownerId, afloat);
    for (const one of crew) this.enter(one, ownerId, 'porch', 'mouth');
    return undefined;
  }

  /** Out by the curtain, with the boat, and with those who came on it and stand by. */
  private goOut(seat: Seat): SwallowProblem | undefined {
    if (!this.stands(seat, this.rules.curtain)) return 'away';
    if (!this.carrier.isOpen) return 'shut';
    const afloat = this.boatIn(seat.id);
    if (!afloat) return (this.came.get(seat.id) ?? seat.id) === seat.id ? 'boat' : 'helm';
    this.putOut(seat, afloat, this.beforeMouth(seat.id, afloat.boat), 'mouth');
    return undefined;
  }

  private goDown(seat: Seat): SwallowProblem | undefined {
    const { hatch } = this.rules;
    if (seat.aboard?.ownerId !== this.carrier.id) return 'away';
    const { x, z } = seat.aboard.on;
    if (Math.hypot(x - hatch.x, z - hatch.z) > hatch.reach + REACH_SLACK) return 'away';
    if (!this.carrier.isOpen) return 'shut';
    this.enter(seat, this.came.get(seat.id) ?? seat.id, 'hatch', 'hatch');
    return undefined;
  }

  private goUp(seat: Seat): SwallowProblem | undefined {
    const { ladder, atHatch } = this.rules;
    if (!this.stands(seat, ladder)) return 'away';
    if (!this.carrier.isOpen) return 'shut';
    this.sneezes.delete(seat.id);
    this.world.board(seat, this.carrier.id, turned(atHatch));
    this.tell(seat, { type: 'out', by: 'hatch', boat: false });
    return undefined;
  }

  private pepper(seat: Seat): SwallowProblem | undefined {
    if (!this.stands(seat, this.rules.pepper)) return 'away';
    if (this.sneezes.has(seat.id)) return undefined;
    const left = this.rules.sneezes;
    this.sneezes.set(seat.id, { at: this.world.now() + left * 1000, waits: false });
    this.tell(seat, { type: 'pepper', left });
    return undefined;
  }

  /** One rope for everybody: she takes a mouthful of whatever sea she is in. */
  private ring(seat: Seat): SwallowProblem | undefined {
    const { rope, mouthful } = this.rules;
    if (!this.stands(seat, rope)) return 'away';
    const now = this.world.now();
    if (this.mouthful && now < this.mouthful.rested) return 'rests';
    const sea = seaPassed(this.rules, this.carrier.swims);
    this.mouthful = {
      sea,
      until: now + mouthful.lasts * 1000,
      rested: now + mouthful.rests * 1000,
    };
    this.world.changed();
    for (const one of this.room.seats()) {
      if (this.isIn(one)) this.tell(one, { type: 'mouthful', sea, left: mouthful.lasts });
    }
    return undefined;
  }

  // ------------------------------------------------------------ in and out

  private aboard(ownerId: string): Seat[] {
    return [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === ownerId);
  }

  /** The boat of somebody in or on her, if she has it: in the porch, in her cheek, or tied up to her. */
  private boatIn(ownerId: string): Afloat | undefined {
    const afloat = this.room.fleet.of(ownerId);
    const has = afloat && (afloat.berth !== undefined || afloat.hitch?.to === this.carrier);
    return has ? afloat : undefined;
  }

  private enter(
    seat: Seat,
    boatOf: string,
    where: keyof SwallowRules['stands'],
    by: Extract<SwallowMessage, { type: 'in' }>['by'],
  ): void {
    this.came.set(seat.id, boatOf);
    const why = by === 'dive' ? 'She has gone under, and you with her.' : 'In you go.';
    this.world.stand(seat, turned(this.rules.stands[where]), why);
    this.world.sight(seat);
    this.tell(seat, { type: 'in', by });
  }

  /** Lays a boat in the first free berth, its bow at the quay, or in her cheek once they are full. */
  private berth(ownerId: string, afloat: Afloat): void {
    const { berths, stands } = this.rules;
    const taken = new Set(this.room.fleet.berths(ownerId));
    const free = berths.findIndex((_, i) => !taken.has(i));
    delete afloat.hitch;
    afloat.berth = free;
    afloat.letIn = false;
    const { x, z } = berths[free] ?? stands.porch;
    afloat.at = { x, z, facing: 0 };
    this.world.show(ownerId, afloat, free >= 0);
  }

  /** Before her mouth, looking the way she does, beside whoever is there already. */
  private beforeMouth(ownerId: string, boat: Boat): Pose {
    const { mouth } = this.rules;
    const her = this.carrier.at;
    const spots = ABREAST.map((aside) => ({
      ...toSea(her, mouth.x + aside, mouth.z + boat.length / 2),
      facing: her.facing,
    }));
    const [first = her] = spots;
    return spots.find((spot) => this.room.fleet.isClear(ownerId, boat, spot)) ?? first;
  }

  /**
   * A boat goes back on the sea with its owner at the helm, and with everybody who came on
   * it, is in the same room and has their hands free. The others have the pepper.
   */
  private putOut(owner: Seat, afloat: Afloat, at: Pose, by: 'sneeze' | 'mouth'): void {
    const { boat } = afloat;
    const room = this.world.roomOf(owner);
    const crew = [...this.room.seats()]
      .filter((one) => one !== owner && this.came.get(one.id) === owner.id)
      .filter((one) => this.world.roomOf(one) === room && !this.isBusy(one))
      .slice(0, boat.places - 1);
    this.room.fleet.putOut(owner.id, at, this.world.now());
    this.world.show(owner.id, afloat, true);
    for (const one of [owner, ...crew]) {
      this.sneezes.delete(one.id);
      const { x, z } = one === owner ? boat.helm : { x: 0, z: 0 };
      this.world.board(one, owner.id, { x, z, facing: 0 });
      this.tell(one, { type: 'out', by, boat: true });
    }
  }

  /** Out where she is, at the surface or far under it. */
  private sneeze(seat: Seat): void {
    this.sneezes.delete(seat.id);
    const { x, z, facing } = this.carrier.swims;
    const afloat = this.boatIn(seat.id);
    const at = afloat && this.room.fleet.clearNear(seat.id, afloat.boat, { x, z, facing });
    if (afloat && at) {
      this.putOut(seat, afloat, at, 'sneeze');
      return;
    }
    const landing = this.world.landing(seat, { x, z });
    this.world.stand(seat, { x: landing.x, z: landing.z, facing: 0 }, 'She sneezed.');
    this.tell(seat, { type: 'out', by: 'sneeze', boat: false });
  }

  // ------------------------------------------------------------ as time goes on

  /**
   * She comes up, warns, shuts and goes. Called between two moves of the room, so that it is
   * all of one piece: everybody on her back is in before she is no longer there.
   *
   * That her nieces lie beside her (`Pod.ts`) nobody within can tell yet. If they are to look in
   * at the porch it belongs here, told to everybody for whom `isIn` holds, and so do the clocks
   * that the Hum Below starts.
   */
  tick(): void {
    const { phase, left, breath } = this.carrier.swims;
    const shows = phase === 'rising' || phase === 'up';
    if (this.carrier.isOut && !shows) this.shut();
    if (shows !== this.carrier.isOut) {
      this.carrier.isOut = shows;
      this.world.changed();
    }
    if (!shows) this.warned = undefined;
    else if (phase === 'up' && left <= this.rules.warns && this.warned !== breath) {
      this.warned = breath;
      this.warn(left);
    }
    const now = this.world.now();
    if (this.mouthful && now >= this.mouthful.rested) this.mouthful = undefined;
    for (const [id, due] of [...this.sneezes]) {
      if (now < due.at) continue;
      const seat = this.room.seat(id);
      if (!seat || !this.isIn(seat)) this.sneezes.delete(id);
      else if (!this.isBusy(seat)) this.sneeze(seat);
      else if (!due.waits) {
        due.waits = true;
        this.tell(seat, { type: 'waits' });
      }
    }
  }

  private warn(left: number): void {
    const { x, z } = this.carrier.at;
    for (const seat of this.room.seats()) {
      const { placed } = seat;
      const hears = this.isIn(seat) || Math.hypot(placed.x - x, placed.z - z) <= HEARS;
      if (hears) this.tell(seat, { type: 'warns', left: Math.ceil(left) });
    }
  }

  /**
   * She goes down. Whoever is on her back goes in, and with them the boats they tied up to
   * her, and who sat in those. The boat of somebody who is not here is cast off instead, and
   * so is one with its owner in it.
   */
  private shut(): void {
    const { fleet } = this.room;
    const riders = this.aboard(this.carrier.id);
    for (const ownerId of fleet.hitchedTo(this.carrier)) {
      const owner = this.room.seat(ownerId);
      const afloat = fleet.of(ownerId);
      if (!afloat) continue;
      if (!owner || !(riders.includes(owner) || this.isIn(owner))) {
        delete afloat.hitch;
        this.world.show(ownerId, afloat, true);
        continue;
      }
      const crew = this.aboard(ownerId);
      this.berth(ownerId, afloat);
      for (const one of crew) this.enter(one, ownerId, 'parlour', 'dive');
    }
    for (const seat of riders) {
      this.enter(seat, this.came.get(seat.id) ?? seat.id, 'parlour', 'dive');
    }
  }

  // ------------------------------------------------------------ development

  /** Development tools: another time of her round, a player put into her, a rope that has rested, a sneeze. */
  choose(
    seat: Seat | undefined,
    { breath, left, go, rested, sneeze }: NonNullable<ClockChange['swallow']>,
  ): void {
    const { carrier, rules } = this;
    if (typeof breath === 'number' && rules.breaths[breath]) {
      carrier.goTo(carrier.road.opensAt(breath) + 0.1);
    }
    if (typeof left === 'number' && left >= 0 && left < rules.up - rules.sinks) {
      const shuts = carrier.swims.breath * carrier.road.each + rules.up - rules.sinks;
      carrier.goTo(shuts - left);
    }
    if (rested === true) this.mouthful = undefined;
    this.tick();
    this.world.changed();
    if (!seat) return;
    if (sneeze === true && this.isIn(seat)) this.sneeze(seat);
    if (go !== undefined && Object.hasOwn(rules.stands, go)) {
      const from = seat.aboard?.ownerId ?? seat.id;
      this.enter(seat, carrier.id === from ? seat.id : from, go, 'hatch');
    }
  }

  private secondsTo(at: number): number {
    return Math.max(0, Math.ceil((at - this.world.now()) / 1000));
  }

  private tell(seat: Seat, message: SwallowMessage): void {
    this.room.send(seat, ROOM.swallow, message);
  }
}

/** A spot with the way one looks there in degrees, as content has it, as a pose. */
function turned({ x, z, facing }: Pose): Pose {
  return { x, z, facing: (facing * Math.PI) / 180 };
}
