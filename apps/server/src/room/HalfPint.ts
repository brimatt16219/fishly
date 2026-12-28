import {
  type HalfPintRules,
  inRoom,
  type OutlineId,
  type PintEntry,
  type PintHall,
  type PintLayer,
  type PintWay,
} from '@fishly/content';
import {
  type ClockChange,
  fromPintWhale,
  HALF_PINT_RECORD,
  isPintOpen,
  nearestPintSwim,
  newQuest,
  type PintCharm,
  type PintDrift,
  type PintHull,
  type PintMessage,
  type PintProblem,
  type PintRequest,
  type Pose,
  pintEntryAt,
  pintFindAt,
  pintFishAt,
  pintFoundOf,
  pintHall,
  pintLayer,
  pintLies,
  pintPieces,
  pintRound,
  pintTurns,
  pintWayAt,
  pintWhalesAt,
  pintWide,
  type QuestRecord,
  ROOM,
  readPintRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { Carrier } from './Carrier.ts';
import type { Afloat } from './Fleet.ts';
import { PintBelow } from './HalfPintBelow.ts';
import { PintNudges } from './HalfPintCorks.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 1.2;
/** Seconds between two tellings of where they are, to those who are down there with them. */
const TELLS_EVERY = 0.1;
/** Seconds without a word from the helm after which she lies still. */
const SILENT = 1;
/** A line that is in again so soon was never out: nothing was cast. */
const CAST_AT_ALL = 1;
/** A school stays by a line for as long as it is out, and never longer than this. */
const LINE_MOST = 180;
/** How far from the entry a boat may have drifted that one climbs back into, in metres. */
const BOAT_NEAR = 26;

interface Spot {
  x: number;
  z: number;
}

/** What is asked of the room besides what everything in it may ask. */
export interface PintWorld {
  /** Seconds, on the room's clock. */
  now(): number;
  roomOf(seat: Seat): string | undefined;
  /** Something has hold of their boat. */
  isTowed(seat: Seat): boolean;
  /** Stands somebody on their feet at a spot, off whatever deck they were on. */
  stand(seat: Seat, at: Pose, why: string): void;
  /** Sits somebody down on a boat or in one of these, by its id. Their own boat stays where it is. */
  board(seat: Seat, ownerId: string, on: Pose): void;
  /** She has just gone somewhere else with them. */
  carried(seat: Seat): void;
  /** What a player has found, to be kept with the XP that it brings. */
  kept(seat: Seat, record: QuestRecord, xp: number): void;
  /** The XP from their level to the next: a find brings nobody more than that. */
  /** Whether they have a suit for so deep. */
  hasSuit(seat: Seat, grade: number): boolean;
  nextLevel(seat: Seat): number;
  /** Something is done that an errand may ask for. */
  did(seat: Seat, act: 'corks'): void;
}

/** What somebody who went away in her has to be given back: `Returning.ts`. */
export interface Dived {
  layer: string;
  x: number;
  z: number;
  entry: string;
  /** The player whose she is, by their own id, if she is another's. */
  host?: string;
  /** How many milestones she had passed. */
  miles?: number;
}

/** One of them, out on the water or under it. */
export interface Hull {
  owner: string;
  /** Everybody aboard, and whoever is in the hall and comes back to her, as they sit. */
  crew: string[];
  has: Set<string>;
  entry: PintEntry;
  place: number;
  layer?: PintLayer;
  /** Round the middle of the layer. */
  at: PintDrift;
  heardAt: number;
  light: Spot;
  /** Seconds that her light has been on each school. */
  lit: number[];
}

/** One of the fixed number that there may be, as whoever sits in her has her. */
export class PintCarrier extends Carrier {
  private readonly pints: HalfPint;
  private readonly index: number;

  constructor(pints: HalfPint, index: number, rules: HalfPintRules) {
    super({
      id: `${rules.id}-${index}`,
      name: rules.name,
      note: rules.body.description,
      radius: 0,
      area: 'open-sea',
      body: rules.body,
      girths: [],
      climb: -1,
      ledge: -1,
      hitches: [],
      bell: { x: 0, z: 0, reach: -1 },
      people: [],
    });
    this.pints = pints;
    this.index = index;
  }

  override get at(): Pose {
    return this.pints.pose(this.index);
  }

  override waterAt(): undefined {
    return undefined;
  }

  override covers(): boolean {
    return false;
  }

  override get afloat(): Afloat {
    const isUnderWay = this.pints.isUnderWay(this.index);
    return { ...super.afloat, movedAt: isUnderWay ? performance.now() : Number.NEGATIVE_INFINITY };
  }

  /** Nobody gets into her over the side of a boat, and nothing hangs on her to ring. */
  override canClimb(): boolean {
    return false;
  }

  override atBell(): boolean {
    return false;
  }
}

/**
 * The Half-Pint, as the room keeps her (`packages/shared/src/halfPint.ts`): whose she
 * is, who sits in her and has the helm, where she is and in which layer, which fish
 * have stopped for a light, and what everybody aboard has found.
 */
export class HalfPint {
  readonly backs: readonly PintCarrier[];
  private readonly room: Around;
  private readonly rules: HalfPintRules;
  private readonly world: PintWorld;
  private readonly hulls: (Hull | undefined)[];
  /** What each has found, by their id in the room. */
  private readonly found = new Map<string, readonly string[]>();
  /** Development: lent her without the errand. */
  private readonly lentTo = new Set<string>();
  /** Whose boat each left at a buoy. */
  private readonly came = new Map<string, string>();
  /** In the hall, and out of which of them. */
  private readonly inHall = new Map<string, Hull>();
  private readonly heldSince = new Map<string, number>();
  private readonly charms = new Map<string, PintCharm[]>();
  private readonly lines = new Map<string, { layer: string; swim: number; since: number }>();
  private said = '[]';
  private last: number | undefined;
  private toldAt = 0;
  /** The five lights, the milestones and the window of the city. */
  private readonly below: PintBelow;
  private readonly nudges: PintNudges;
  /** Development: how far the whales' clock is put on, in seconds. */
  private skew = 0;

  constructor(room: Around, rules: HalfPintRules, world: PintWorld) {
    this.room = room;
    this.rules = rules;
    this.world = world;
    this.hulls = Array.from({ length: rules.most }, () => undefined);
    this.backs = this.hulls.map((_, index) => new PintCarrier(this, index, rules));
    const boats = {
      now: () => this.now,
      aboard: (hull) => this.aboard(hull),
      hullsIn: (layer) => this.hulls.flatMap((hull) => (hull?.layer === layer ? [hull] : [])),
      within: (id) => [...room.seats()].filter((seat) => world.roomOf(seat) === id),
      foundBy: (seat) => this.foundBy(seat),
      give: (seat, find, hull) => this.give(seat, find, hull),
      tell: (seat, message) => this.tell(seat, message),
    } satisfies ConstructorParameters<typeof PintBelow>[0];
    this.below = new PintBelow(boats);
    const { still } = rules;
    this.nudges = new PintNudges({ ...boats, still, did: (seat, act) => world.did(seat, act) });
  }

  private get now(): number {
    return this.world.now() + this.skew;
  }

  // ------------------------------------------------------------ what the room asks

  pose(index: number): Pose {
    const hull = this.hulls[index];
    if (!hull) return { ...this.rules.yard, facing: 0 };
    const { layer, at } = hull;
    if (!layer) return pintLies(hull.entry, hull.place);
    return { x: layer.x + at.x, z: layer.z + at.z, facing: 0 };
  }

  isUnderWay(index: number): boolean {
    const hull = this.hulls[index];
    return hull?.layer !== undefined && paceOf(hull) > this.rules.still;
  }

  /** Where on the sea somebody is who is in one of them, or in the hall under it. */
  outside(seat: Seat): Spot | undefined {
    const entry =
      this.of(seat)?.entry ??
      (this.isInHall(seat)
        ? (this.inHall.get(seat.id)?.entry ?? this.rules.entries[0])
        : undefined);
    return entry && { x: entry.x, z: entry.z };
  }

  /** Why nobody casts out of her just now. */
  holdsLine(seat: Seat): string | undefined {
    const hull = this.of(seat);
    if (!hull) return undefined;
    if (!hull.layer) return 'There is no fishing out of her up here. She has a lid.';
    return paceOf(hull) > this.rules.still ? 'Wait until she lies still.' : undefined;
  }

  /** A line out of her goes straight down. */
  lands(seat: Seat | undefined): Spot | undefined {
    const hull = seat && this.of(seat);
    const { layer } = hull ?? {};
    return hull && layer && { x: layer.x + hull.at.x, z: layer.z + hull.at.z };
  }

  /** What a line out of her comes down in, and beside. Nothing for whoever is in none of them. */
  water(
    seat: Seat | undefined,
  ): (Pick<PintLayer, 'area' | 'habitat'> & { seen?: OutlineId; wait?: number }) | undefined {
    const hull = seat && this.of(seat);
    const { layer } = hull ?? {};
    if (!seat || !hull || !layer) return undefined;
    const { area, habitat, whales } = layer;
    const { now } = this;
    let wait = 1;
    const near = pintWhalesAt(layer, now).some(
      (whale) => fromPintWhale(whale, hull.at) <= (whales?.wake ?? 0),
    );
    if (near && whales) wait = whales.wait;
    wait = Math.min(...[wait, this.below.wait(layer, hull.at), this.nudges.wait(layer, hull.at)]);
    const charms = this.charmsOf(layer);
    const beside = nearestPintSwim(layer, charms, now, hull.at);
    const swim = beside && beside.away <= this.rules.beside ? layer.swims[beside.index] : undefined;
    if (!beside || !swim) return { area, habitat, ...(wait < 1 && { wait }) };
    // It stays by the line until that is in again.
    const lost = now - pintRound(charms[beside.index], now);
    charms[beside.index] = { lost, since: now, until: now + LINE_MOST };
    this.lines.set(seat.id, { layer: layer.id, swim: beside.index, since: now });
    this.tellCharms(layer);
    return { area, habitat, seen: swim.kind, wait: Math.min(wait, this.rules.wait) };
  }

  // ------------------------------------------------------------ who comes and goes

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.found.set(seat.id, pintFoundOf(quests));
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.heldSince.delete(seat.id);
    this.tellFound(seat);
    this.tell(seat, { type: 'hulls', hulls: this.shown() });
    const layer = this.of(seat)?.layer;
    if (!layer) return;
    this.tellCharms(layer, seat);
    this.tell(seat, this.movesIn(layer));
    this.greetBelow(seat);
  }

  /** What of the lights and the milestones is so, for somebody who sits down in her. */
  private greetBelow(seat: Seat): void {
    const hull = this.of(seat);
    if (!hull?.layer) return;
    this.below.greet(seat, hull, hull.layer);
    this.nudges.greet(seat, hull.layer);
  }

  left({ id }: Seat): void {
    this.release(id);
    for (const map of [this.found, this.came, this.inHall, this.heldSince]) map.delete(id);
    this.lentTo.delete(id);
    for (const hull of this.hulls) if (hull) hull.crew = hull.crew.filter((one) => one !== id);
    this.settle();
  }

  /** What to give back to somebody who goes away under water. */
  dived(seat: Seat): Dived | undefined {
    const hull = this.of(seat);
    if (!hull?.layer) return undefined;
    const { x, z } = hull.at;
    const host = hull.owner === seat.id ? undefined : this.room.seat(hull.owner)?.playerId;
    return {
      ...{ layer: hull.layer.id, x, z, entry: hull.entry.id },
      ...(host !== undefined && { host }),
      ...this.below.kept(hull),
    };
  }

  /** Somebody who lost the connection under water is back soon enough: where they sat. */
  back(seat: Seat, { layer: id, x, z, entry: at, host, miles }: Dived): boolean {
    const theirs = this.hulls.find(
      (hull) => hull && host !== undefined && this.room.seat(hull.owner)?.playerId === host,
    );
    if (theirs && !this.whyNotIn(seat, theirs)) {
      this.sit(seat, theirs, 'back');
      return true;
    }
    const layer = pintLayer(this.rules, id);
    const entry = this.rules.entries.find((one) => one.id === at);
    const has = pintPieces(this.foundBy(seat));
    if (!layer || !entry || !this.isLent(seat) || !isPintOpen(layer, has)) return false;
    const hull = this.launch(seat, entry);
    if (!hull) return false;
    this.lower(hull, layer, { x, z });
    this.below.lowered(hull, layer, miles);
    this.sit(seat, hull, 'back');
    return true;
  }

  // ------------------------------------------------------------ what players ask

  receive(seat: Seat, raw: unknown): void {
    const request = readPintRequest(raw);
    if (!request) return;
    const problem = this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: PintRequest): PintProblem | undefined {
    if (request.type === 'helm') return this.steered(seat, request);
    if (request.type === 'lamp') return this.turned(seat, request);
    if (this.isBusy(seat)) return 'busy';
    switch (request.type) {
      case 'in':
        return this.goIn(seat, request.owner ?? seat.id);
      case 'out':
        return this.goOut(seat);
      case 'dive':
        return this.dive(seat, request.layer);
      case 'up':
        return this.comeUp(seat);
      case 'way':
        return this.goBy(seat, request.id);
      case 'take':
        return this.take(seat, request.id);
      case 'back':
        return this.outOfHall(seat);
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

  /** The entry that somebody is at, on foot at the yard or in a boat by a buoy. */
  private entryBy(seat: Seat): PintEntry | undefined {
    if (seat.inside || this.world.roomOf(seat) !== undefined) return undefined;
    const entry = pintEntryAt(this.rules, seat.placed, REACH_SLACK);
    const isYard = entry === this.rules.entries[0];
    return entry && isYard === (seat.aboard === undefined) ? entry : undefined;
  }

  private goIn(seat: Seat, owner: string): PintProblem | undefined {
    const entry = this.entryBy(seat);
    if (!entry || this.of(seat)) return 'away';
    const hull = this.hulls.find((one) => one?.owner === owner);
    const isThere = hull && !hull.layer && hull.entry === entry;
    if (owner !== seat.id) {
      if (!isThere) return 'gone';
      const why = this.whyNotIn(seat, hull);
      if (why) return why;
      this.comeAboard(seat, hull);
      return undefined;
    }
    if (!this.isLent(seat)) return 'errand';
    // Whoever has gone down in her without her owner keeps that one.
    const own = isThere ? hull : this.launch(seat, entry);
    if (!own) return 'many';
    this.comeAboard(seat, own);
    return undefined;
  }

  private comeAboard(seat: Seat, hull: Hull): void {
    if (seat.aboard) this.came.set(seat.id, seat.aboard.ownerId);
    else this.came.delete(seat.id);
    this.sit(seat, hull, 'in');
  }

  /** Why somebody has no place in somebody else's. One is always kept for whose she is. */
  private whyNotIn(seat: Seat, hull: Hull): PintProblem | undefined {
    const owner = this.room.seat(hull.owner);
    if (owner && this.room.apart(owner, seat)) return 'apart';
    const guests = hull.crew.filter((id) => id !== hull.owner && id !== seat.id).length;
    return guests >= this.rules.body.places - 1 ? 'full' : undefined;
  }

  private goOut(seat: Seat): PintProblem | undefined {
    const hull = this.of(seat);
    if (!hull) return 'away';
    if (hull.layer) return 'shut';
    this.release(seat.id);
    this.climbOut(seat, hull.entry);
    this.settle();
    return undefined;
  }

  /** Onto the yard; at a buoy back into the boat they came in, or their own, if one is still there. */
  private climbOut(seat: Seat, entry: PintEntry): void {
    const { fleet } = this.room;
    const boats = entry === this.rules.entries[0] ? [] : [this.came.get(seat.id), seat.id];
    this.came.delete(seat.id);
    for (const ownerId of boats) {
      const afloat = ownerId === undefined ? undefined : fleet.of(ownerId);
      if (!ownerId || !afloat || afloat.berth !== undefined) continue;
      if (Math.hypot(afloat.at.x - entry.x, afloat.at.z - entry.z) > BOAT_NEAR) continue;
      const guests = [...this.room.seats()].filter(
        (one) => one.aboard?.ownerId === ownerId && one.id !== ownerId,
      ).length;
      if (ownerId !== seat.id && guests >= afloat.boat.places - 1) continue;
      const { x, z } = ownerId === seat.id ? afloat.boat.helm : { x: 0, z: 0 };
      this.world.board(seat, ownerId, { x, z, facing: 0 });
      this.tell(seat, { type: 'went', to: 'out' });
      return;
    }
    this.toYard(seat, 'You climb out.');
  }

  private toYard(seat: Seat, why: string): void {
    const { x, z, facing } = this.rules.yard;
    this.world.stand(seat, { x, z, facing: (facing * Math.PI) / 180 }, why);
    this.tell(seat, { type: 'went', to: 'out' });
  }

  private dive(seat: Seat, id: string): PintProblem | undefined {
    const hull = this.of(seat);
    if (!hull || hull.layer) return 'away';
    if (this.helmOf(hull) !== seat.id) return 'helm';
    const layer = pintLayer(this.rules, id);
    if (!layer) return 'gone';
    if (!isPintOpen(layer, [...hull.has])) return 'shut';
    if (this.crewBusy(hull)) return 'crew';
    this.goDown(hull, layer);
    return undefined;
  }

  private comeUp(seat: Seat): PintProblem | undefined {
    const hull = this.of(seat);
    if (!hull?.layer) return 'away';
    if (this.helmOf(hull) !== seat.id) return 'helm';
    // Nobody is left behind in the hall: she waits for them.
    if (this.crewBusy(hull) || [...this.inHall.values()].includes(hull)) return 'crew';
    this.pullIn(hull, 'Up she goes.');
    hull.place = this.freePlace(hull.entry);
    delete hull.layer;
    this.lieStill(hull);
    for (const seat of this.aboard(hull)) this.world.carried(seat);
    this.tellCrew(hull, { type: 'went', to: 'up' });
    this.tellHulls();
    return undefined;
  }

  private goBy(seat: Seat, id: string): PintProblem | undefined {
    const hull = this.of(seat);
    if (!hull?.layer) return 'away';
    if (this.helmOf(hull) !== seat.id) return 'helm';
    const way = pintWayAt(hull.layer, hull.at, REACH_SLACK);
    if (way?.id !== id) return 'away';
    if (!isPintOpen(way, [...hull.has]) || !this.below.isOpen(hull, hull.layer, way.id))
      return 'shut';
    if (this.crewBusy(hull)) return 'crew';
    const { to, suit } = way;
    if (suit && !this.aboard(hull).every((one) => this.world.hasSuit(one, suit.grade)))
      return 'suit';
    if (!('layer' in to)) {
      this.intoRoom(hull, to, way.says);
      return undefined;
    }
    const layer = pintLayer(this.rules, to.layer);
    if (!layer) return 'gone';
    this.goDown(hull, layer);
    return undefined;
  }

  private intoRoom(hull: Hull, to: Exclude<PintWay['to'], { layer: string }>, says?: string): void {
    const crew = this.aboard(hull);
    crew.forEach((one, i) => {
      this.release(one.id);
      if (to.leaves) this.came.delete(one.id);
      else this.inHall.set(one.id, hull);
      const at = inRoom(to.room, to.x + (i - (crew.length - 1) / 2) * 0.8, to.z);
      const facing = (to.facing * Math.PI) / 180;
      this.world.stand(one, { ...at, facing }, 'In you go.');
      this.tell(one, {
        type: 'went',
        to: to.leaves ? 'pipe' : 'hall',
        room: to.room,
        ...(says && { says }),
      });
    });
    this.lieStill(hull);
    if (to.leaves) hull.crew = [];
    this.settle();
  }

  private hallOf(seat: Seat): PintHall | undefined {
    return pintHall(this.rules, this.world.roomOf(seat));
  }

  private isInHall(seat: Seat): boolean {
    return this.hallOf(seat) !== undefined;
  }

  private outOfHall(seat: Seat): PintProblem | undefined {
    const hall = this.hallOf(seat);
    if (!hall) return 'away';
    const { x, z } = seat.placed;
    if (Math.hypot(x - hall.x, z - hall.z) > hall.reach + REACH_SLACK) return 'away';
    const hull = this.inHall.get(seat.id);
    this.inHall.delete(seat.id);
    if (hull?.crew.includes(seat.id) && this.hulls.includes(hull)) this.sit(seat, hull, 'back');
    // Whose boat is gone from under them is sent up by whoever lives there.
    else this.toYard(seat, hall.sends);
    return undefined;
  }

  private take(seat: Seat, id: string): PintProblem | undefined {
    const hull = this.of(seat);
    const find = hull ? undefined : this.hallOf(seat)?.find;
    if (find && id === find.id) {
      if (this.foundBy(seat).includes(id)) return 'had';
      const { x, z } = seat.placed;
      if (Math.hypot(x - find.x, z - find.z) > this.rules.takes + REACH_SLACK) return 'away';
      if (!isPintOpen(find, pintPieces(this.foundBy(seat)), this.foundBy(seat))) return 'shut';
      this.give(seat, find, this.inHall.get(seat.id));
      return undefined;
    }
    if (!hull?.layer) return 'away';
    if (this.foundBy(seat).includes(id)) return 'had';
    const near = pintFindAt(hull.layer, this.rules, hull.at, this.foundBy(seat), REACH_SLACK);
    if (near?.id !== id) return 'away';
    if (!isPintOpen(near, [...hull.has])) return 'shut';
    for (const one of this.aboard(hull)) this.give(one, near, hull);
    return undefined;
  }

  /**
   * Something is found, once for each player: kept, and screwed onto her if she is theirs.
   * It brings one level at most, so that a guest far below the layer is not carried up ten.
   */
  private give(seat: Seat, find: { id: string; xp: number }, hull: Hull | undefined): void {
    const { id } = find;
    const had = this.foundBy(seat);
    if (had.includes(id)) return;
    const xp = Math.min(find.xp, this.world.nextLevel(seat));
    const found = [...had, id];
    this.found.set(seat.id, found);
    this.world.kept(seat, { ...newQuest(HALF_PINT_RECORD), found, count: found.length }, xp);
    if (hull?.owner === seat.id && pintPieces([id]).length > 0) hull.has.add(id);
    this.tellFound(seat);
    this.tell(seat, { type: 'got', id, xp });
    this.tellHulls();
  }

  // ------------------------------------------------------------ helm and lamp

  private steered(seat: Seat, { x, z, vx, vz }: PintDrift): PintProblem | undefined {
    const hull = this.of(seat);
    if (!hull?.layer || this.helmOf(hull) !== seat.id) return undefined;
    const { now } = this;
    const { still } = this.rules;
    const carries = this.nudges.carries(hull.layer, hull.at, { x, z });
    const speed = this.rules.speed + carries;
    const passed = Math.max(0.05, Math.min(1, now - hull.heardAt));
    const moved = Math.hypot(x - hull.at.x, z - hull.at.z);
    const isFar = moved > speed * 1.4 * passed + 0.8 || Math.hypot(vx, vz) > this.rules.speed * 1.4;
    const isOut = Math.hypot(x, z) > hull.layer.radius + 0.1;
    // Whoever has a fish on is not pulled away from it.
    const holds = moved > 0.05 && this.aboard(hull).some(({ host }) => host.busy);
    hull.heardAt = now;
    if (isFar || isOut || holds) {
      hull.at = { x: hull.at.x, z: hull.at.z, vx: 0, vz: 0 };
      this.tell(seat, { type: 'put', x: hull.at.x, z: hull.at.z });
      return undefined;
    }
    hull.at = { x, z, vx, vz };
    if (carries > 0) this.nudges.rode(hull, hull.layer, moved);
    if (paceOf(hull) > still * 2) this.pullIn(hull, 'She is under way.');
    return undefined;
  }

  private turned(seat: Seat, { x, z }: Spot): undefined {
    const hull = this.of(seat);
    if (!hull || this.lampOf(hull) !== seat.id) return undefined;
    const most = pintTurns(this.rules, [...hull.has]);
    const far = Math.max(1, Math.hypot(x, z) / most);
    hull.light = { x: x / far, z: z / far };
    return undefined;
  }

  /** Whoever's hand is on the helm: whose she is, or the next who sits in her while that one is away. */
  private helmOf(hull: Hull): string | undefined {
    return this.hands(hull)[0];
  }

  private lampOf(hull: Hull): string | undefined {
    return hull.has.has('lamp') ? this.hands(hull)[1] : undefined;
  }

  private hands(hull: Hull): string[] {
    const gone = (id: string): boolean =>
      this.now - (this.heldSince.get(id) ?? this.now) >= this.rules.helm;
    const here = this.aboard(hull)
      .map(({ id }) => id)
      .filter((id) => !gone(id));
    return here.includes(hull.owner)
      ? [hull.owner, ...here.filter((id) => id !== hull.owner)]
      : here;
  }

  // ------------------------------------------------------------ as time passes

  tick(): void {
    const { now } = this;
    const passed = Math.min(0.5, Math.max(0, now - (this.last ?? now)));
    this.last = now;
    for (const seat of this.room.seats()) {
      if (!seat.held) this.heldSince.delete(seat.id);
      else if (!this.heldSince.has(seat.id)) this.heldSince.set(seat.id, now);
    }
    this.settle();
    this.endLines(now);
    for (const hull of this.hulls) {
      if (!hull?.layer) continue;
      if (now - hull.heardAt > SILENT) hull.at = { ...hull.at, vx: 0, vz: 0 };
      if (this.lampOf(hull) === undefined) hull.light = { x: 0, z: 0 };
      this.shine(hull, hull.layer, now, passed);
      this.watch(hull, hull.layer, now);
      this.below.tick(hull, hull.layer);
      this.nudges.tick(hull, hull.layer);
    }
    if (now - this.toldAt >= TELLS_EVERY || now < this.toldAt) {
      this.toldAt = now;
      this.tellHulls();
      this.tellMoves();
    }
  }

  /** Who is in none of them any more, for whatever reason, is no crew; and one without any is put away. */
  private settle(): void {
    for (const [index, hull] of this.hulls.entries()) {
      if (!hull) continue;
      const id = this.backs[index]?.id;
      hull.crew = hull.crew.filter((one) => {
        const seat = this.room.seat(one);
        if (!seat) return false;
        return (
          seat.aboard?.ownerId === id || (this.inHall.get(one) === hull && this.isInHall(seat))
        );
      });
      const [next] = hull.crew;
      if (next === undefined) this.hulls[index] = undefined;
      else if (!hull.crew.includes(hull.owner)) hull.owner = next;
    }
    for (const [id, hull] of this.inHall) if (!hull.crew.includes(id)) this.inHall.delete(id);
    for (const id of this.charms.keys()) {
      if (!this.hulls.some((hull) => hull?.layer?.id === id)) this.charms.delete(id);
    }
    this.below.settle();
    this.nudges.settle();
  }

  /** What the light falls on for long enough stops for it, once, and then has seen enough. */
  private shine(hull: Hull, layer: PintLayer, now: number, passed: number): void {
    if (!hull.has.has('lamp')) return;
    const { lamp, charms: takes, stays, rests } = this.rules;
    const charms = this.charmsOf(layer);
    const [x, z] = [hull.at.x + hull.light.x, hull.at.z + hull.light.z];
    let changed = false;
    for (const [i, swim] of layer.swims.entries()) {
      const one = charms[i];
      if (one?.until !== undefined) {
        // It has gone on for a while before it stops again.
        if (now > one.until + rests) {
          charms[i] = { lost: now - pintRound(one, now) };
          changed = true;
        }
        hull.lit[i] = 0;
        continue;
      }
      let isLit = false;
      for (let k = 0; k < swim.count && !isLit; k++) {
        const at = pintFishAt(layer, i, k, one, now);
        isLit = at !== undefined && Math.hypot(at.x - x, at.z - z) < lamp.radius;
      }
      hull.lit[i] = isLit ? (hull.lit[i] ?? 0) + passed : 0;
      if ((hull.lit[i] ?? 0) < takes) continue;
      charms[i] = { lost: one?.lost ?? 0, since: now, until: now + stays };
      changed = true;
    }
    if (changed) this.tellCharms(layer);
  }

  /** The whales go under the window. */
  private watch(hull: Hull, layer: PintLayer, now: number): void {
    const { whales } = layer;
    const find = layer.finds.find(({ id }) => id === whales?.find);
    if (!find) return;
    const crew = this.aboard(hull).filter((seat) => !this.foundBy(seat).includes(find.id));
    if (crew.length === 0) return;
    // Whales are seen; a jelly is gone through.
    const sees = whales?.form === 'jelly' ? 0.01 : pintWide(this.rules, [...hull.has]) / 2 - 1;
    if (!pintWhalesAt(layer, now).some((whale) => fromPintWhale(whale, hull.at) < sees)) return;
    for (const seat of crew) this.give(seat, find, hull);
  }

  /** A line is in again: what it was let down beside has had enough of it for a while. */
  private endLines(now: number): void {
    for (const [id, { since }] of [...this.lines]) {
      const seat = this.room.seat(id);
      if (seat && !seat.host.idle) continue;
      this.release(id, now - since > CAST_AT_ALL);
    }
  }

  private release(id: string, isShy = true): void {
    const line = this.lines.get(id);
    if (!line) return;
    this.lines.delete(id);
    const layer = pintLayer(this.rules, line.layer);
    const charms = this.charms.get(line.layer);
    if (!layer || !charms) return;
    // Somebody else has theirs down by the same one.
    if ([...this.lines.values()].some((one) => one.layer === line.layer && one.swim === line.swim))
      return;
    const { now } = this;
    const lost = now - pintRound(charms[line.swim], now);
    charms[line.swim] = { lost, ...(isShy && { gone: now + this.rules.back }) };
    this.tellCharms(layer);
  }

  // ------------------------------------------------------------ the boats themselves

  private of(seat: Seat): Hull | undefined {
    const index = this.backs.findIndex(({ id }) => id === seat.aboard?.ownerId);
    return this.hulls[index];
  }

  private foundBy(seat: Seat): readonly string[] {
    return this.found.get(seat.id) ?? [];
  }

  private isLent(seat: Seat): boolean {
    return this.lentTo.has(seat.id) || seat.quests.done.includes(this.rules.errand);
  }

  private aboard(hull: Hull): Seat[] {
    const id = this.backs[this.hulls.indexOf(hull)]?.id;
    return hull.crew.flatMap((one) => {
      const seat = this.room.seat(one);
      return seat?.aboard && seat.aboard.ownerId === id ? [seat] : [];
    });
  }

  private crewBusy(hull: Hull): boolean {
    return this.aboard(hull).some((seat) => this.isBusy(seat));
  }

  private freePlace(entry: PintEntry): number {
    const taken = new Set(
      this.hulls.flatMap((hull) =>
        hull && !hull.layer && hull.entry === entry ? [hull.place] : [],
      ),
    );
    let place = 0;
    while (taken.has(place)) place++;
    return place;
  }

  /** One of them for a player, at the surface. Nothing if there are too many out. */
  private launch(seat: Seat, entry: PintEntry): Hull | undefined {
    const index = this.hulls.indexOf(undefined);
    if (index < 0) return undefined;
    for (const other of this.hulls) {
      if (other?.owner !== seat.id) continue;
      other.crew = other.crew.filter((id) => id !== seat.id);
      other.owner = other.crew[0] ?? '';
    }
    const hull: Hull = {
      ...{ owner: seat.id, crew: [], entry, place: this.freePlace(entry) },
      has: new Set(pintPieces(this.foundBy(seat))),
      at: { x: 0, z: 0, vx: 0, vz: 0 },
      ...{ heardAt: this.now, light: { x: 0, z: 0 }, lit: [] },
    };
    this.hulls[index] = hull;
    return hull;
  }

  private sit(seat: Seat, hull: Hull, to: 'in' | 'back'): void {
    if (!hull.crew.includes(seat.id)) hull.crew.push(seat.id);
    const place = hull.crew.indexOf(seat.id);
    const id = this.backs[this.hulls.indexOf(hull)]?.id;
    if (id === undefined) return;
    this.world.board(seat, id, {
      x: place % 2 === 0 ? 0 : 0.5,
      z: place < 2 ? 0.4 : -0.6,
      facing: 0,
    });
    this.settle();
    this.tellHulls();
    const { layer } = hull;
    this.tell(seat, { type: 'went', to, ...(layer && { layer: layer.id }) });
    if (!layer) return;
    this.tellCharms(layer, seat);
    this.tell(seat, this.movesIn(layer));
    this.greetBelow(seat);
  }

  private goDown(hull: Hull, layer: PintLayer): void {
    this.pullIn(hull, 'Down she goes.');
    this.lower(hull, layer, { x: 0, z: 0 });
    this.below.lowered(hull, layer);
    for (const seat of this.aboard(hull)) this.world.carried(seat);
    this.tellHulls();
    this.tellCrew(hull, { type: 'went', to: 'down', layer: layer.id });
    for (const seat of this.aboard(hull)) {
      this.tellCharms(layer, seat);
      this.greetBelow(seat);
    }
    this.tellMoves();
  }

  private lower(hull: Hull, layer: PintLayer, { x, z }: Spot): void {
    const far = Math.max(1, Math.hypot(x, z) / layer.radius);
    hull.layer = layer;
    hull.at = { x: x / far, z: z / far, vx: 0, vz: 0 };
    hull.heardAt = this.now;
    hull.light = { x: 0, z: 0 };
    hull.lit = [];
  }

  private lieStill(hull: Hull): void {
    hull.at = { ...hull.at, vx: 0, vz: 0 };
    hull.light = { x: 0, z: 0 };
  }

  private pullIn(hull: Hull, why: string): void {
    for (const seat of this.aboard(hull)) {
      seat.host.pullIn(why);
      this.release(seat.id);
    }
  }

  private charmsOf(layer: PintLayer): PintCharm[] {
    const known = this.charms.get(layer.id);
    if (known) return known;
    const fresh = layer.swims.map(() => ({ lost: 0 }));
    this.charms.set(layer.id, fresh);
    return fresh;
  }

  // ------------------------------------------------------------ what is said

  private shown(): PintHull[] {
    return this.hulls.flatMap((hull, index): PintHull[] => {
      if (!hull) return [];
      const { owner, crew, has, entry, place, layer } = hull;
      const [helm, lamp] = [this.helmOf(hull), this.lampOf(hull)];
      return [
        {
          ...{ index, owner, crew: [...crew], has: [...has], entry: entry.id },
          ...(helm !== undefined && { helm }),
          ...(lamp !== undefined && { lamp }),
          ...(layer ? { layer: layer.id } : { place }),
        },
      ];
    });
  }

  /** Every page hears of them all whenever one is out, goes down or changes hands. */
  private tellHulls(): void {
    const hulls = this.shown();
    const said = JSON.stringify(hulls);
    if (said === this.said) return;
    this.said = said;
    for (const seat of this.room.seats()) this.tell(seat, { type: 'hulls', hulls });
  }

  private movesIn(layer: PintLayer): PintMessage {
    const at = this.hulls.flatMap((hull, index) => {
      if (hull?.layer !== layer) return [];
      const { x, z, vx, vz } = hull.at;
      const [a, b, c, d, e, f] = [x, z, vx, vz, hull.light.x, hull.light.z].map(rounded);
      return [[index, a ?? 0, b ?? 0, c ?? 0, d ?? 0, e ?? 0, f ?? 0] as const];
    });
    return { type: 'moves', now: this.now, at };
  }

  /** Whoever is alone in a layer knows where they are. */
  private tellMoves(): void {
    for (const layer of this.rules.layers) {
      const there = this.hulls.flatMap((hull) => (hull?.layer === layer ? this.aboard(hull) : []));
      if (there.length < 2) continue;
      const message = this.movesIn(layer);
      for (const seat of there) this.tell(seat, message);
    }
  }

  private tellCharms(layer: PintLayer, only?: Seat): void {
    const { now } = this;
    const charms = this.charmsOf(layer).map((one) => (one.lost === 0 && !one.since ? null : one));
    const there = only
      ? [only]
      : this.hulls.flatMap((hull) => (hull?.layer === layer ? this.aboard(hull) : []));
    for (const seat of there) this.tell(seat, { type: 'charms', layer: layer.id, now, charms });
  }

  private tellFound(seat: Seat): void {
    this.tell(seat, { type: 'found', found: this.foundBy(seat), lent: this.isLent(seat) });
  }

  private tellCrew(hull: Hull, message: PintMessage): void {
    for (const seat of this.aboard(hull)) this.tell(seat, message);
  }

  private tell(seat: Seat, message: PintMessage): void {
    this.room.send(seat, ROOM.halfPint, message);
  }

  // ------------------------------------------------------------ development tools

  /** Lends her, gives parts, puts a player into a layer or the hall, or has the whales come. Gives where to stand. */
  choose(
    seat: Seat,
    { found, go, at, whales, miles }: NonNullable<ClockChange['halfPint']>,
  ): Pose | undefined {
    if (found) {
      this.found.set(seat.id, found);
      const hull = this.of(seat);
      if (hull?.owner === seat.id) hull.has = new Set(pintPieces(found));
      this.tellFound(seat);
    }
    if (whales !== undefined) {
      const here = this.of(seat)?.layer;
      const layer = here?.whales ? here : this.rules.layers.find((one) => one.whales);
      const every = layer?.whales?.every ?? 1;
      // The clock only ever goes forward: what has stopped for a light stays so.
      this.skew += (((every - whales - this.now) % every) + every) % every;
      for (const one of this.rules.layers) if (this.charms.has(one.id)) this.tellCharms(one);
    }
    const under = this.of(seat);
    if (miles !== undefined && under?.layer) {
      this.below.lowered(under, under.layer, miles);
      this.greetBelow(seat);
    }
    if (go === undefined) return undefined;
    this.lentTo.add(seat.id);
    this.tellFound(seat);
    const entry = this.rules.entries.find(({ id }) => id === go);
    if (entry) return { x: entry.x, z: entry.z, facing: 0 };
    const layer = pintLayer(this.rules, go);
    const first = this.rules.entries[0];
    if (!layer || !first) return undefined;
    const hull = this.of(seat) ?? this.launch(seat, first);
    if (!hull) return undefined;
    const [x = 0, z = 0] = at ?? [];
    this.lower(hull, layer, { x, z });
    this.below.lowered(hull, layer, miles);
    this.sit(seat, hull, 'in');
    return undefined;
  }
}

const paceOf = ({ at }: Hull): number => Math.hypot(at.vx, at.vz);
const rounded = (value: number): number => Math.round(value * 100) / 100;
