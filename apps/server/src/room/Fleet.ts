import type { Boat, BoatDock } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  ashoreFrom,
  BOARD_REACH,
  type BoatProblem,
  chooseMooring,
  deckDistance,
  freeHitch,
  HULL_SLACK,
  hitchCode,
  hitchedAt,
  keepsToLane,
  type Mist,
  mistAt,
  mistsOf,
  moored,
  nudgedOff,
  oneTurn,
  type Pose,
  SeaMap,
  toBoat,
  toSea,
  type WalkMap,
} from '@fishly/shared';
import type { Carrier } from './Carrier.ts';
import { Dawdler } from './Dawdler.ts';
import { LanternDrift } from './LanternDrift.ts';
import { Raftmarket } from './Raftmarket.ts';
import { SwallowCarrier } from './SwallowCarrier.ts';

/**
 * The boats out on the water, at most one for each player, under the
 * owner's id in the room. The owner's browser sails and says where the boat
 * is; this checks that a boat could have got there, as `acceptMove` does for
 * walking. Who may own, call or board one is the room's to ask.
 */

/** A boat may run this much over its speed, for reports that arrive in bunches. */
const SPEED_SLACK = 1.2;
/** Seconds of sailing a boat may save up between reports, for a late one. */
const MOST_SAVED_SECONDS = 1.3;
/** For this long after it last moved a boat counts as under way, and nobody aboard may cast. */
export const UNDER_WAY_MS = 400;
/** Moves smaller than this are the swell, in metres and radians. */
const STILL = 0.02;
/** How much farther than the page the room lets a player board from, in metres. */
const BOARD_SLACK = 0.5;

const STILL_WATER: Drawn = { x: 0, z: 0, more: 0 };

/** A boat this near a dock's spot lies at it, in metres. */
const AT_DOCK = 18;

/** Where a boat that comes up out of the sea is put: so far apart are the spots tried, so far out, in so many ways. */
const OUT_STEP = 6;
const OUT_MOST = 120;
const OUT_WAYS = 12;

export interface Afloat {
  boat: Boat;
  at: Pose;
  /** Metres it may sail now, saved up since its last report. */
  saved: number;
  /** Milliseconds, on the room's clock, of its last report and its last real movement. */
  heardAt: number;
  movedAt: number;
  /** Whether the mist has let it in: it does so for a light, and until the boat is out again. */
  letIn: boolean;
  /** Milliseconds, on the room's clock, since when nobody has been aboard. */
  emptySince: number;
  /** Tied up beside the Dawdler or Raftmarket, by which of its spots. It goes where that goes. */
  hitch?: { to: Carrier; spot: number };
  /** In the Swallow, by which of her berths, or -1 in her cheek: nobody boards or sails it there. */
  berth?: number;
}

/** Water that goes along, or something that draws a boat: metres a second, and how much faster than itself it may go. */
export interface Drawn {
  x: number;
  z: number;
  more: number;
}

export class Fleet {
  private readonly boats = new Map<string, Afloat>();
  private readonly docks: readonly BoatDock[];
  private readonly sea: SeaMap;
  private readonly mists: readonly Mist[];
  private readonly walk: WalkMap;
  /** The place that walks, and the rafts that lie somewhere else every day. */
  readonly dawdler: Dawdler;
  readonly raftmarket: Raftmarket;
  /** The whale with the inn in her, while she is up. */
  readonly swallow: SwallowCarrier;
  /** The raft that goes with the lights, by night. */
  readonly drift: LanternDrift;
  /** All of them, in the order that pages know them by. They carry players as a boat does. */
  readonly carriers: readonly Carrier[];
  /** What carries players and no boats, and moves none aside: the beasts of Old Daylight. The room sets it. */
  backs: readonly Carrier[] = [];

  constructor(
    content: Content,
    walk: WalkMap,
    dawdler = new Dawdler(content.dawdler),
    raftmarket = new Raftmarket(content.raftmarket),
    swallow = new SwallowCarrier(content.swallow),
    drift = new LanternDrift(content.drift, content.world.dayLengthSeconds),
  ) {
    this.walk = walk;
    this.dawdler = dawdler;
    this.raftmarket = raftmarket;
    this.swallow = swallow;
    this.drift = drift;
    this.carriers = [dawdler, raftmarket, swallow, drift];
    this.sea = new SeaMap(walk.map, walk);
    this.mists = mistsOf(content.sea);
    this.docks = content.boatDocks.filter((dock) => dock.area === walk.map.area);
  }

  /** A player's boat, or the Dawdler or Raftmarket by its own id. */
  of(ownerId: string): Afloat | undefined {
    const carrier = this.carrier(ownerId);
    if (carrier) return carrier.afloat;
    const afloat = this.boats.get(ownerId);
    if (afloat?.hitch !== undefined) {
      const { to, spot } = afloat.hitch;
      afloat.at = hitchedAt(to.rules, to.at, afloat.boat, spot);
    }
    return afloat;
  }

  // ------------------------------------------------------------ what carries boats along

  /** The Dawdler or Raftmarket, by its own id. */
  carrier(id: string | undefined): Carrier | undefined {
    return [...this.carriers, ...this.backs].find((one) => one.id === id);
  }

  /** What carries whoever is aboard along: they are on it, or on a boat tied up to it. */
  carrierOf(ownerId: string | undefined): Carrier | undefined {
    if (ownerId === undefined) return undefined;
    return this.carrier(ownerId) ?? this.boats.get(ownerId)?.hitch?.to;
  }

  isCarried(ownerId: string): boolean {
    return this.carrierOf(ownerId) !== undefined;
  }

  /** Ties a player's boat up beside a carrier. */
  hitch(ownerId: string, to: Carrier): void {
    const afloat = this.boats.get(ownerId);
    if (!afloat || afloat.hitch !== undefined) return;
    afloat.hitch = { to, spot: freeHitch(to.rules, this.hitches(to)) };
  }

  /** As a boat's place in the shared state says what it is tied up to. */
  hitchCode({ hitch }: Afloat): number {
    return hitch ? hitchCode(this.carriers.indexOf(hitch.to), hitch.spot) : 0;
  }

  /** Brings a player's boat up beside a carrier, wherever that is, putting away the one they had out. */
  callBeside(ownerId: string, boat: Boat, now: number, to: Carrier): Afloat {
    this.boats.delete(ownerId);
    const spot = freeHitch(to.rules, this.hitches(to));
    const afloat: Afloat = {
      boat,
      at: hitchedAt(to.rules, to.at, boat, spot),
      saved: 0,
      heardAt: now,
      movedAt: Number.NEGATIVE_INFINITY,
      letIn: false,
      emptySince: now,
      hitch: { to, spot },
    };
    this.boats.set(ownerId, afloat);
    return afloat;
  }

  /** The carriers go on, and move whatever boats lie in their way aside. Gives their owners. */
  makeWay(): string[] {
    const moved: string[] = [];
    for (const [ownerId, afloat] of this.boats) {
      if (afloat.hitch !== undefined || afloat.berth !== undefined) continue;
      const there = this.keptOff(afloat.boat, afloat.at);
      if (!there) continue;
      afloat.at = there;
      moved.push(ownerId);
    }
    return moved;
  }

  /** What else boats are moved off: a great fish that lies at the surface. */
  alsoOff: ((boat: Boat, at: Pose) => Pose | undefined) | undefined;

  /** Where a boat lies once it is clear of every carrier's side, or nothing if it is already. */
  private keptOff(boat: Boat, at: Pose): Pose | undefined {
    let there: Pose | undefined;
    for (const one of this.carriers) {
      there = nudgedOff(one.rules, one.at, boat, there ?? at) ?? there;
    }
    return this.alsoOff?.(boat, there ?? at) ?? there;
  }

  /** Whose boats are tied up to a carrier. */
  hitchedTo(to: Carrier): string[] {
    return [...this.boats].flatMap(([ownerId, { hitch }]) => (hitch?.to === to ? [ownerId] : []));
  }

  /** The berths of the Swallow that others than one player's boat lie in. */
  berths(but: string): number[] {
    return [...this.boats].flatMap(([ownerId, { berth }]) =>
      ownerId !== but && berth !== undefined ? [berth] : [],
    );
  }

  /** Whether a player's boat could lie at a spot on the open sea, clear of everything, other boats too. */
  isClear(ownerId: string, boat: Boat, at: Pose): boolean {
    if (this.sea.isPast(at.x, at.z) || mistAt(this.mists, at)) return false;
    if (this.keptOff(boat, at) || this.sea.clearance(boat, at) < 0) return false;
    return ![...this.boats].some(
      ([id, other]) =>
        id !== ownerId &&
        other.berth === undefined &&
        Math.hypot(other.at.x - at.x, other.at.z - at.z) < (other.boat.length + boat.length) / 2,
    );
  }

  /** The boats that are out on the water within reach of a spot. */
  near({ x, z }: { x: number; z: number }, reach: number): [ownerId: string, afloat: Afloat][] {
    return [...this.boats].filter(
      ([, { at, berth }]) => berth === undefined && Math.hypot(at.x - x, at.z - z) <= reach,
    );
  }

  /** A bridge is up, or down again, by its model: masts go through it or do not. */
  raise(model: string, isRaised: boolean): void {
    if (isRaised) this.sea.raised.add(model);
    else this.sea.raised.delete(model);
  }

  /** The first clear spot for a player's boat about a place, going outward from it. */
  clearNear(ownerId: string, boat: Boat, at: Pose): Pose | undefined {
    for (let away = 0; away <= OUT_MOST; away += OUT_STEP) {
      for (let way = 0; way < (away > 0 ? OUT_WAYS : 1); way++) {
        const turn = at.facing + (way / OUT_WAYS) * Math.PI * 2;
        const x = at.x + Math.sin(turn) * away;
        const z = at.z + Math.cos(turn) * away;
        const spot = { x, z, facing: at.facing };
        if (this.isClear(ownerId, boat, spot)) return spot;
      }
    }
    return undefined;
  }

  private hitches(to: Carrier): number[] {
    return [...this.boats.values()].flatMap(({ hitch }) => (hitch?.to === to ? hitch.spot : []));
  }

  /** The dock whose spot a player stands at, if any: the nearer of two. */
  dockAt(x: number, z: number): BoatDock | undefined {
    const away = (dock: BoatDock): number => Math.hypot(dock.x - x, dock.z - z);
    return this.docks
      .filter((dock) => away(dock) <= dock.reach)
      .sort((a, b) => away(a) - away(b))[0];
  }

  /**
   * Puts the boat of a player who has come back where it lay as they went, if a
   * boat may lie there now. In the mist that is only for one that is `lit`; where
   * another has come to lie at a dock meanwhile, it takes the next berth there.
   */
  bringBack(ownerId: string, boat: Boat, at: Pose, now: number, lit: boolean): Afloat | undefined {
    const misted = mistAt(this.mists, at) !== undefined;
    if (misted && !lit) return undefined;
    const there = this.keptOff(boat, at) ?? at;
    if (this.sea.isPast(there.x, there.z)) return undefined;
    if (this.sea.clearance(boat, there) < -HULL_SLACK) return undefined;
    const away = (spot: { x: number; z: number }): number =>
      Math.hypot(spot.x - there.x, spot.z - there.z);
    const isTaken = [...this.boats.values()].some(
      (other) => away(other.at) < (other.boat.length + boat.length) / 3,
    );
    const dock = isTaken ? this.docks.find((one) => away(one) < AT_DOCK) : undefined;
    if (dock) return this.call(ownerId, boat, dock, now);
    const afloat = this.float(ownerId, boat, there, now);
    afloat.letIn = misted;
    return afloat;
  }

  /** Puts a boat out on open water, in place of the one under that id. */
  float(ownerId: string, boat: Boat, at: Pose, now: number): Afloat {
    const afloat: Afloat = {
      boat,
      at,
      saved: 0,
      heardAt: now,
      movedAt: Number.NEGATIVE_INFINITY,
      letIn: false,
      emptySince: now,
    };
    this.boats.set(ownerId, afloat);
    return afloat;
  }

  /** Puts a boat that lay in the Swallow, or beside her, out on open water: the same boat, with whoever waits in it. */
  putOut(ownerId: string, at: Pose, now: number): void {
    const afloat = this.boats.get(ownerId);
    if (!afloat) return;
    delete afloat.hitch;
    delete afloat.berth;
    Object.assign(afloat, { at, saved: 0, heardAt: now, emptySince: now });
  }

  /** Has a boat somewhere else, which nobody's page sails: for the rough tests. */
  carry(ownerId: string, to: Pose, now: number): void {
    const afloat = this.boats.get(ownerId);
    if (!afloat) return;
    if (this.moves(ownerId, to)) afloat.movedAt = now;
    afloat.at = to;
  }

  /** Brings a player's boat to a dock, putting away the one they had out. */
  call(ownerId: string, boat: Boat, dock: BoatDock, now: number): Afloat | undefined {
    const others = [...this.boats].filter(([id]) => id !== ownerId).map(([, other]) => other);
    const mooring = chooseMooring(boat, dock, others);
    if (!mooring) return undefined;
    const afloat: Afloat = {
      boat,
      at: moored(mooring),
      saved: 0,
      heardAt: now,
      movedAt: Number.NEGATIVE_INFINITY,
      // A boat called to a dock in the mist may leave it.
      letIn: mistAt(this.mists, mooring) !== undefined,
      emptySince: now,
    };
    this.boats.set(ownerId, afloat);
    return afloat;
  }

  remove(ownerId: string): void {
    this.boats.delete(ownerId);
  }

  /**
   * Boats left empty at a busy dock for longer than it lets them lie. `crewed`
   * says whether anybody is aboard one.
   */
  overstayed(now: number, crewed: (ownerId: string) => boolean): string[] {
    const out: string[] = [];
    for (const [ownerId, afloat] of this.boats) {
      if (crewed(ownerId)) afloat.emptySince = now;
      const { at, emptySince } = afloat;
      const dock = this.docks.find(({ x, z }) => Math.hypot(x - at.x, z - at.z) < AT_DOCK);
      const least = dock?.clears;
      if (least !== undefined && now - emptySince > least * 1000) out.push(ownerId);
    }
    return out;
  }

  underWay(ownerId: string, now: number): boolean {
    const afloat = this.of(ownerId);
    return afloat !== undefined && now - afloat.movedAt < UNDER_WAY_MS;
  }

  /** Whether a report would move the boat, rather than leave it lying. */
  moves(ownerId: string, to: Pose): boolean {
    const at = this.of(ownerId)?.at;
    if (!at) return false;
    return (
      Math.hypot(to.x - at.x, to.z - at.z) > STILL ||
      Math.abs(oneTurn(to.facing - at.facing)) > STILL
    );
  }

  /**
   * Where a reported place puts a boat. Farther than it could have sailed, it
   * stops where it would have got to; onto land or through a dock, it stays.
   * `lit`: somebody aboard has a light that the mist knows. `drawn`: what
   * draws it along besides its own sails, which it is measured against.
   */
  sail(
    ownerId: string,
    to: Pose,
    now: number,
    lit = false,
    drawn: Drawn = STILL_WATER,
  ): { corrected: boolean } {
    const afloat = this.of(ownerId);
    if (!afloat || this.carrier(ownerId) || afloat.berth !== undefined) return { corrected: false };
    const { boat, at } = afloat;
    const speed = boat.speed * SPEED_SLACK + drawn.more;
    const passed = Math.max(0, now - afloat.heardAt) / 1000;
    const carried = Math.min(MOST_SAVED_SECONDS, passed);
    const from = { x: at.x + drawn.x * carried, z: at.z + drawn.z * carried };
    afloat.saved = Math.min(speed * MOST_SAVED_SECONDS, afloat.saved + speed * passed);
    afloat.heardAt = now;
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    const share = far > afloat.saved ? afloat.saved / far : 1;
    const there: Pose = {
      x: from.x + (to.x - from.x) * share,
      z: from.z + (to.z - from.z) * share,
      facing: oneTurn(to.facing),
    };
    afloat.letIn = lit || (afloat.letIn && mistAt(this.mists, at) !== undefined);
    if (!this.mayGo(afloat, there)) return { corrected: true };
    // Under way again, it is nobody's but its owner's.
    delete afloat.hitch;
    if (this.moves(ownerId, there)) afloat.movedAt = now;
    afloat.saved -= far * share;
    // The page has kept it off the sides of the carriers as well, by the same rule.
    afloat.at = this.keptOff(boat, there) ?? there;
    return { corrected: share < 1 };
  }

  /** The mist turns back a boat it does not know, which slips past whatever stands in it. */
  private mayGo({ boat, at, letIn }: Afloat, there: Pose): boolean {
    const found = letIn ? undefined : (mistAt(this.mists, there) ?? mistAt(this.mists, at));
    if (!found) return this.clear(boat, at, there);
    const far = Math.hypot(there.x - found.mist.x, there.z - found.mist.z);
    return far >= found.mist.nearest;
  }

  /** Whether the whole way is water, looked at often enough that no dock is jumped. */
  private clear(boat: Boat, from: Pose, to: Pose): boolean {
    const farther = Math.hypot(to.x, to.z) > Math.hypot(from.x, from.z);
    if (farther && this.sea.isPast(to.x, to.z, HULL_SLACK)) return false;
    const start = this.sea.clearance(boat, from);
    const turn = oneTurn(to.facing - from.facing);
    const count = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.5));
    for (let i = 1; i <= count; i++) {
      const t = i / count;
      const x = from.x + (to.x - from.x) * t;
      const z = from.z + (to.z - from.z) * t;
      if (!keepsToLane(this.mists, from, { x, z })) return false;
      const there = this.sea.clearance(boat, { x, z, facing: from.facing + turn * t });
      if (there < -HULL_SLACK && there < start - 0.001) return false;
    }
    return true;
  }

  /** Whether a player standing ashore is near enough to step onto a boat. */
  canReach(ownerId: string, x: number, z: number): BoatProblem | undefined {
    const afloat = this.of(ownerId);
    if (!afloat) return 'gone';
    if (afloat.berth !== undefined) return 'away';
    const away = deckDistance(afloat.boat, afloat.at, x, z);
    return away <= BOARD_REACH + BOARD_SLACK ? undefined : 'away';
  }

  /** Where a player on a deck steps ashore, if there is anywhere near. */
  ashore(ownerId: string, deck: { x: number; z: number }): { x: number; z: number } | undefined {
    // Off a back one is put down, and does not jump.
    if (this.backs.some(({ id }) => id === ownerId)) return undefined;
    const afloat = this.of(ownerId);
    return afloat && ashoreFrom(afloat.at, deck, this.walk);
  }

  /** Where a player without a boat is taken home to: the boatyard. */
  get home(): BoatDock | undefined {
    return this.docks.find((dock) => dock.sells);
  }

  /** The spot at the dock nearest to a place, for a player whose boat has gone from under them. */
  nearestDock(x: number, z: number): { x: number; z: number } | undefined {
    const away = (dock: BoatDock): number => Math.hypot(dock.x - x, dock.z - z);
    return [...this.docks].sort((a, b) => away(a) - away(b))[0];
  }

  /** The landing nearest to a place among those a player has been to. */
  /** Every dock of the sea. */
  get landings(): readonly BoatDock[] {
    return this.docks;
  }

  landingNear(
    x: number,
    z: number,
    known: (dock: BoatDock) => boolean,
  ): { x: number; z: number } | undefined {
    const away = (dock: BoatDock): number => Math.hypot(dock.x - x, dock.z - z);
    return this.docks.filter(known).sort((a, b) => away(a) - away(b))[0];
  }

  /** Whether a spot on the sea is under a boat's hull, where no bobber can lie. */
  covers(ownerId: string, x: number, z: number): boolean {
    const carrier = this.carrier(ownerId);
    if (carrier) return carrier.covers(x, z);
    const afloat = this.of(ownerId);
    if (!afloat) return false;
    const spot = toBoat(afloat.at, x, z);
    const { beam, length } = afloat.boat;
    return Math.abs(spot.x) < beam / 2 && Math.abs(spot.z) < length / 2;
  }

  /** How far a spot on the sea is from a boat's side, in metres: 0 under it. */
  fromHull(ownerId: string, x: number, z: number): number {
    const carrier = this.carrier(ownerId);
    if (carrier) return carrier.fromSide(x, z);
    const afloat = this.of(ownerId);
    if (!afloat) return Number.POSITIVE_INFINITY;
    const spot = toBoat(afloat.at, x, z);
    const { beam, length } = afloat.boat;
    return Math.hypot(
      Math.max(0, Math.abs(spot.x) - beam / 2),
      Math.max(0, Math.abs(spot.z) - length / 2),
    );
  }

  /** A place on a boat as a place on the island. */
  toIsland(ownerId: string, on: Pose): Pose | undefined {
    const at = this.of(ownerId)?.at;
    return at && { ...toSea(at, on.x, on.z), facing: oneTurn(on.facing + at.facing) };
  }
}
