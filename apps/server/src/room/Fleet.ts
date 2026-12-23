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
import { Dawdler } from './Dawdler.ts';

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

/** A boat this near a dock's spot lies at it, in metres. */
const AT_DOCK = 18;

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
  /** Tied up beside the Dawdler, by which of its spots. It goes where that goes. */
  hitch?: number;
}

export class Fleet {
  private readonly boats = new Map<string, Afloat>();
  private readonly docks: readonly BoatDock[];
  private readonly sea: SeaMap;
  private readonly mists: readonly Mist[];
  private readonly walk: WalkMap;
  /** The place that walks, which carries players as a boat does. */
  readonly dawdler: Dawdler;

  constructor(content: Content, walk: WalkMap, dawdler = new Dawdler(content.dawdler)) {
    this.walk = walk;
    this.dawdler = dawdler;
    this.sea = new SeaMap(walk.map, walk);
    this.mists = mistsOf(content.sea);
    this.docks = content.boatDocks.filter((dock) => dock.area === walk.map.area);
  }

  /** A player's boat, or the Dawdler by its own id. */
  of(ownerId: string): Afloat | undefined {
    if (ownerId === this.dawdler.id) return this.dawdler.afloat;
    const afloat = this.boats.get(ownerId);
    if (afloat?.hitch !== undefined) {
      const { boat, hitch } = afloat;
      afloat.at = hitchedAt(this.dawdler.rules, this.dawdler.at, boat, hitch);
    }
    return afloat;
  }

  // ------------------------------------------------------------ the Dawdler

  /** Whether whoever is aboard is carried along by the Dawdler: on it, or on a boat tied up to it. */
  isCarried(ownerId: string): boolean {
    return ownerId === this.dawdler.id || this.boats.get(ownerId)?.hitch !== undefined;
  }

  /** Ties a player's boat up beside the Dawdler. */
  hitch(ownerId: string): void {
    const afloat = this.boats.get(ownerId);
    if (!afloat || afloat.hitch !== undefined) return;
    afloat.hitch = freeHitch(this.dawdler.rules, this.hitches());
  }

  /** Brings a player's boat up beside the Dawdler, wherever that is, putting away the one they had out. */
  callBeside(ownerId: string, boat: Boat, now: number): Afloat {
    this.boats.delete(ownerId);
    const hitch = freeHitch(this.dawdler.rules, this.hitches());
    const afloat: Afloat = {
      boat,
      at: hitchedAt(this.dawdler.rules, this.dawdler.at, boat, hitch),
      saved: 0,
      heardAt: now,
      movedAt: Number.NEGATIVE_INFINITY,
      letIn: false,
      emptySince: now,
      hitch,
    };
    this.boats.set(ownerId, afloat);
    return afloat;
  }

  /** The Dawdler goes on, and moves whatever boats lie in its way aside. Gives their owners. */
  makeWay(): string[] {
    const moved: string[] = [];
    const { rules, at } = this.dawdler;
    for (const [ownerId, afloat] of this.boats) {
      if (afloat.hitch !== undefined) continue;
      const there = nudgedOff(rules, at, afloat.boat, afloat.at);
      if (!there) continue;
      afloat.at = there;
      moved.push(ownerId);
    }
    return moved;
  }

  private hitches(): number[] {
    return [...this.boats.values()].flatMap(({ hitch }) => hitch ?? []);
  }

  /** The dock whose spot a player stands at, if any: the nearer of two. */
  dockAt(x: number, z: number): BoatDock | undefined {
    const away = (dock: BoatDock): number => Math.hypot(dock.x - x, dock.z - z);
    return this.docks
      .filter((dock) => away(dock) <= dock.reach)
      .sort((a, b) => away(a) - away(b))[0];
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
    const afloat = this.boats.get(ownerId);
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
   * `lit`: somebody aboard has a light that the mist knows.
   */
  sail(ownerId: string, to: Pose, now: number, lit = false): { corrected: boolean } {
    const afloat = this.of(ownerId);
    if (!afloat || ownerId === this.dawdler.id) return { corrected: false };
    const { boat, at } = afloat;
    const speed = boat.speed * SPEED_SLACK;
    const passed = Math.max(0, now - afloat.heardAt) / 1000;
    afloat.saved = Math.min(speed * MOST_SAVED_SECONDS, afloat.saved + speed * passed);
    afloat.heardAt = now;
    const far = Math.hypot(to.x - at.x, to.z - at.z);
    const share = far > afloat.saved ? afloat.saved / far : 1;
    const there: Pose = {
      x: at.x + (to.x - at.x) * share,
      z: at.z + (to.z - at.z) * share,
      facing: oneTurn(to.facing),
    };
    afloat.letIn = lit || (afloat.letIn && mistAt(this.mists, at) !== undefined);
    if (!this.mayGo(afloat, there)) return { corrected: true };
    // Under way again, it is nobody's but its owner's.
    delete afloat.hitch;
    if (this.moves(ownerId, there)) afloat.movedAt = now;
    afloat.saved -= far * share;
    // The page has kept it off the Dawdler's side as well, by the same rule.
    afloat.at = nudgedOff(this.dawdler.rules, this.dawdler.at, boat, there) ?? there;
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
    const out = Math.hypot(to.x, to.z);
    if (out > this.sea.reach + HULL_SLACK && out > Math.hypot(from.x, from.z)) return false;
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
    const away = deckDistance(afloat.boat, afloat.at, x, z);
    return away <= BOARD_REACH + BOARD_SLACK ? undefined : 'away';
  }

  /** Where a player on a deck steps ashore, if there is anywhere near. */
  ashore(ownerId: string, deck: { x: number; z: number }): { x: number; z: number } | undefined {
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
    if (ownerId === this.dawdler.id) return this.dawdler.covers(x, z);
    const afloat = this.of(ownerId);
    if (!afloat) return false;
    const spot = toBoat(afloat.at, x, z);
    const { beam, length } = afloat.boat;
    return Math.abs(spot.x) < beam / 2 && Math.abs(spot.z) < length / 2;
  }

  /** How far a spot on the sea is from a boat's side, in metres: 0 under it. */
  fromHull(ownerId: string, x: number, z: number): number {
    if (ownerId === this.dawdler.id) return this.dawdler.fromSide(x, z);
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
