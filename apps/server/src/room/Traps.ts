import { type AreaId, EBB, FLEETING, INSIDE_ROOMS, type TrapKind, UNMOVED } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  carryTrap,
  type HauledFish,
  insideAt,
  isFleetingWater,
  isKeptWater,
  seasonAt,
  type TrapProblem,
  type TrapSet,
  type TrapView,
  trapAfter,
  trapFish,
  trapHolds,
  type WalkMap,
} from '@fishly/shared';

/** Water that is there at some hours only: over Ebb Street and in its tubs, in the court of the Unmoved, and what the rain and the fog bring. */
const isPassing = ({ area, habitat }: { area: AreaId; habitat: string }): boolean =>
  (area === EBB.area && [EBB.high, EBB.turning, EBB.gate, EBB.tub].includes(habitat)) ||
  (area === UNMOVED.area && habitat === UNMOVED.habitat) ||
  isFleetingWater(FLEETING, habitat);

/** A trap in the water, as it is saved. */
export interface SavedTrap extends TrapSet {
  place: number;
  area: AreaId;
  habitat: string;
  x: number;
  z: number;
  /** What its fish are decided from. It never leaves the server. */
  seed: number;
  baitId: string | null;
  baitLeft: number;
}

/** Fish taken out of one trap: the trap as it was and as it is now, with what came out. */
export interface Emptied {
  before: SavedTrap;
  after: SavedTrap;
  fish: HauledFish[];
}

type Set = { ok: true; trap: SavedTrap } | { ok: false; problem: TrapProblem };

/**
 * One player's traps in the water, as the room keeps them while they play. It decides
 * where one may lie, what is in it and what each fish is, by the real clock; where the
 * player stands and what they own is the room's to ask, and the room writes each
 * change it makes.
 */
export class Traps {
  private readonly content: Content;
  private readonly walk: WalkMap;
  private readonly seed: () => number;
  private readonly traps = new Map<number, SavedTrap>();

  constructor(
    content: Content,
    walk: WalkMap,
    seed: () => number,
    saved: readonly SavedTrap[] = [],
  ) {
    this.content = content;
    this.walk = walk;
    this.seed = seed;
    const waterAt = (x: number, z: number) => walk.waterAt(x, z);
    for (const trap of saved) this.traps.set(trap.place, carryTrap(content.sea, waterAt, trap));
  }

  get all(): SavedTrap[] {
    return [...this.traps.values()].sort((a, b) => a.place - b.place);
  }

  at(place: number): SavedTrap | undefined {
    return this.traps.get(place);
  }

  private kindOf(trap: Pick<TrapSet, 'kindId'>): TrapKind | undefined {
    return this.content.traps.kinds.find(({ id }) => id === trap.kindId);
  }

  /** How many fish are in it now. One of a kind no longer in the game holds what it can. */
  count(trap: SavedTrap, now: number): number {
    const kind = this.kindOf(trap);
    return kind ? trapHolds(trap, kind, now).inside.length : 0;
  }

  /** The water a trap would lie in at a spot. Lava is none, for it would burn, nor any indoors. */
  private waterFor({ x, z }: { x: number; z: number }): ReturnType<WalkMap['waterAt']> {
    const water = this.walk.waterAt(x, z);
    // Nor in the street that falls dry, or the pool that is there on some nights only.
    if (water && isPassing(water)) return undefined;
    // Nor one that is there for one player and not for the next.
    if (isKeptWater(this.content.late, { x, z })) return undefined;
    return water?.liquid === 'lava' || insideAt(INSIDE_ROOMS, x, z) ? undefined : water;
  }

  /** There is no water there any more, by the map of today. */
  isLost(trap: SavedTrap): boolean {
    return this.kindOf(trap) === undefined || this.waterFor(trap) === undefined;
  }

  /** The first place that this level opens with nothing in it. */
  private freePlace(level: number): number | undefined {
    const { places } = this.content.traps;
    const index = places.findIndex((from, i) => level >= from && !this.traps.has(i + 1));
    return index < 0 ? undefined : index + 1;
  }

  private hasFish({ area, habitat }: { area: AreaId; habitat: string }): boolean {
    return this.content.fish.some(
      (fish) =>
        fish.area === area && this.content.secrets[fish.id]?.habitats.includes(habitat) === true,
    );
  }

  /** Lets one down at a spot the room has found, in water with fish. */
  set(
    kindId: string,
    spot: { x: number; z: number },
    bait: { id: string; count: number } | undefined,
    level: number,
    now: number,
    /** The water it hangs in, for one on the hook of a winch, where others hang on the same rope. */
    hung?: { area: AreaId; habitat: string },
  ): Set {
    if (!this.kindOf({ kindId })) return { ok: false, problem: 'unknown' };
    const place = this.freePlace(level);
    if (place === undefined) return { ok: false, problem: 'places' };
    const water = hung ?? this.waterFor(spot);
    if (!water || !this.hasFish(water)) return { ok: false, problem: 'water' };
    const { apart } = this.content.traps;
    const near = this.all.filter(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) < apart);
    if (hung) {
      if (near.some(({ habitat }) => habitat === hung.habitat))
        return { ok: false, problem: 'hook' };
    } else if (near.length > 0) return { ok: false, problem: 'apart' };
    const trap: SavedTrap = {
      place,
      kindId,
      area: water.area,
      habitat: water.habitat,
      x: spot.x,
      z: spot.z,
      seed: this.seed(),
      since: now,
      left: [],
      taken: 0,
      baitId: bait?.id ?? null,
      baitLeft: bait?.count ?? 0,
    };
    this.traps.set(place, trap);
    return { ok: true, trap };
  }

  /** Takes out the oldest fish, as many as asked, each what it was decided to be when it got in. */
  take(trap: SavedTrap, out: number, now: number): Emptied | undefined {
    const kind = this.kindOf(trap);
    if (!kind || out < 1) return undefined;
    const { inside } = trapHolds(trap, kind, now);
    const taken = inside.slice(0, out);
    const fish = taken.flatMap((gotIn, index) => {
      const { season } = seasonAt(gotIn, this.content.weather);
      const baited = trap.baitId !== null && index < trap.baitLeft;
      return (
        trapFish(this.content, this.content.traps, { ...trap, kind }, trap.taken + index, {
          season,
          ...(baited && trap.baitId && { bait: trap.baitId }),
        }) ?? []
      );
    });
    const baitLeft = Math.max(0, trap.baitLeft - taken.length);
    const after: SavedTrap = {
      ...trap,
      ...trapAfter(trap, kind, taken.length, now),
      baitLeft,
      baitId: baitLeft > 0 ? trap.baitId : null,
    };
    this.traps.set(trap.place, after);
    return { before: trap, after, fish };
  }

  /** Puts bait in an empty trap, and gives what was left of the last. The next fish is timed as before. */
  bait(trap: SavedTrap, bait: { id: string; count: number }): SavedTrap {
    const after = { ...trap, baitId: bait.id, baitLeft: bait.count };
    this.traps.set(trap.place, after);
    return after;
  }

  lift(place: number): void {
    this.traps.delete(place);
  }

  view(now: number): TrapView[] {
    return this.all.map((trap) => {
      const { place, kindId, area, habitat, x, z, baitId, baitLeft } = trap;
      const kind = this.kindOf(trap);
      const { inside, next } = kind ? trapHolds(trap, kind, now) : { inside: [], next: null };
      return {
        place,
        kindId,
        area,
        habitat,
        x,
        z,
        fish: inside.length,
        nextIn: next === null ? null : Math.max(0, next - now),
        baitId,
        baitLeft,
        ...(this.isLost(trap) && { lost: true }),
      };
    });
  }

  /** Development tools: lets so many hours go by. */
  wait(hours: number): SavedTrap[] {
    for (const trap of this.all) {
      this.traps.set(trap.place, { ...trap, since: trap.since - hours * 3_600_000 });
    }
    return this.all;
  }
}
