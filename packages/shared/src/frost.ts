import type { AreaId, FrostRules } from '@fishly/content';
import type { ShadowsMessage } from './shadows.ts';
import { inside } from './walk.ts';

/**
 * Frostspire Reach: its slide and its blizzards, which follow from the hour of
 * the day alone, and the ice of its lake, in squares that are snowed over or
 * rubbed clear. The room keeps which are clear and where the holes are; what is
 * here is what the page has to work out in the same way.
 */

const DAY = 24;
const since = (hour: number, from: number): number => (((hour - from) % DAY) + DAY) % DAY;

// ---------------------------------------------------------------- by the hour

export type SlideState =
  | { state: 'still'; left: number }
  /** It is about to go: `left` until it does. */
  | { state: 'wakes'; left: number }
  /** Snow is coming down. `share` of it is over. */
  | { state: 'goes'; share: number };

/** What the snow on the Arm does at an hour. */
export function slideAt({ slide }: FrostRules, hour: number): SlideState {
  const { hours, warns, lasts } = slide;
  for (const from of hours) {
    const gone = since(hour, from);
    if (gone < lasts) return { state: 'goes', share: gone / lasts };
  }
  const left = Math.min(...hours.map((from) => since(from, hour)));
  return left <= warns ? { state: 'wakes', left } : { state: 'still', left: left - warns };
}

/** Which slide what lies at its foot is from: how many hours ago it ended, or nothing if all has been swept away. */
export function broughtBy({ slide }: FrostRules, hour: number): number | undefined {
  const { hours, lasts, lies } = slide;
  const gone = Math.min(...hours.map((from) => since(hour, from + lasts)));
  return gone < lies ? gone : undefined;
}

/** How thick the blizzard is at an hour, from 0 to 1: it comes and goes over a sixth of an hour. */
export function whiteAt({ whiteouts }: FrostRules, hour: number): number {
  const TURNS = 1 / 6;
  let most = 0;
  for (const { from, to } of whiteouts) {
    const gone = since(hour, from);
    const long = since(to, from);
    if (gone < long) most = Math.max(most, Math.min(1, gone / TURNS, (long - gone) / TURNS));
  }
  return most;
}

/** Hours until the next blizzard begins, for whoever is asked about it. */
export const nextWhite = ({ whiteouts }: FrostRules, hour: number): number =>
  Math.min(...whiteouts.map(({ from }) => since(from, hour)));

// ---------------------------------------------------------------- the ice

/** The squares of the lake: counted along x, row after row, from its lowest corner. */
export class IceGrid {
  readonly minX: number;
  readonly minZ: number;
  readonly columns: number;
  readonly rows: number;
  readonly cell: number;
  private readonly rules: FrostRules;

  constructor(rules: FrostRules) {
    this.rules = rules;
    const { outline, cell } = rules.lake;
    const xs = outline.map(([x]) => x);
    const zs = outline.map(([, z]) => z);
    this.cell = cell;
    this.minX = Math.floor(Math.min(...xs) / cell) * cell;
    this.minZ = Math.floor(Math.min(...zs) / cell) * cell;
    this.columns = Math.ceil((Math.max(...xs) - this.minX) / cell);
    this.rows = Math.ceil((Math.max(...zs) - this.minZ) / cell);
  }

  /** Whether a spot is on the ice. */
  covers(x: number, z: number): boolean {
    return inside(this.rules.lake.outline, x, z);
  }

  /** The square a spot lies in, or nothing off the lake. */
  at(x: number, z: number): number | undefined {
    const column = Math.floor((x - this.minX) / this.cell);
    const row = Math.floor((z - this.minZ) / this.cell);
    if (column < 0 || row < 0 || column >= this.columns || row >= this.rows) return undefined;
    return row * this.columns + column;
  }

  /** The middle of a square. */
  middle(square: number): { x: number; z: number } {
    const column = square % this.columns;
    const row = Math.floor(square / this.columns);
    return {
      x: this.minX + (column + 0.5) * this.cell,
      z: this.minZ + (row + 0.5) * this.cell,
    };
  }

  /** Every square whose middle lies within so many metres of a spot, on the ice and clear of what one may not rub. */
  round(x: number, z: number, within: number): number[] {
    const out: number[] = [];
    const reach = Math.ceil(within / this.cell);
    const column = Math.floor((x - this.minX) / this.cell);
    const row = Math.floor((z - this.minZ) / this.cell);
    for (let i = row - reach; i <= row + reach; i++) {
      for (let k = column - reach; k <= column + reach; k++) {
        if (i < 0 || k < 0 || i >= this.rows || k >= this.columns) continue;
        const square = i * this.columns + k;
        const at = this.middle(square);
        if (Math.hypot(at.x - x, at.z - z) > within) continue;
        if (this.covers(at.x, at.z) && !this.isKept(at.x, at.z)) out.push(square);
      }
    }
    return out;
  }

  /** Whether a spot is one of those where nobody rubs or saws. */
  isKept(x: number, z: number): boolean {
    return this.rules.lake.avoid.some((one) => Math.hypot(one.x - x, one.z - z) < one.radius);
  }
}

/** A hole in the ice, as everybody near sees it. */
export interface IceHole {
  id: number;
  x: number;
  z: number;
  /** How many fish still come out of it. */
  left: number;
}

/** Where a hole sawn now would be: a little before the player. */
export function sawnAt({ hole }: FrostRules, x: number, z: number, facing: number) {
  return { x: x + Math.sin(facing) * hole.ahead, z: z + Math.cos(facing) * hole.ahead };
}

export type SawProblem = 'near' | 'edge' | 'kept';
/** Why no hole can be sawn at a spot, or nothing. */
export function sawProblem(
  rules: FrostRules,
  grid: IceGrid,
  holes: Iterable<{ x: number; z: number }>,
  x: number,
  z: number,
): SawProblem | undefined {
  const { apart, radius } = rules.hole;
  for (const way of [0, 1, 2, 3, 4, 5, 6, 7]) {
    const angle = (way * Math.PI) / 4;
    const out = radius + 0.3;
    if (!grid.covers(x + Math.sin(angle) * out, z + Math.cos(angle) * out)) return 'edge';
  }
  if (grid.isKept(x, z)) return 'kept';
  for (const hole of holes) if (Math.hypot(hole.x - x, hole.z - z) < apart) return 'near';
  return undefined;
}

/**
 * The hole that a line goes into: the one most nearly before its caster, within
 * reach. How hard they throw does not matter, for one lets a line down here.
 */
export function holeFor<H extends { x: number; z: number }>(
  { hole }: FrostRules,
  holes: Iterable<H>,
  x: number,
  z: number,
  facing: number,
): H | undefined {
  let best: H | undefined;
  let score = Number.POSITIVE_INFINITY;
  for (const one of holes) {
    const away = Math.hypot(one.x - x, one.z - z);
    if (away > hole.reach) continue;
    const off = Math.atan2(one.x - x, one.z - z) - facing;
    const aside = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
    // One at a player's feet is there whichever way they look.
    if (away > 1.2 && aside > (hole.half * Math.PI) / 180) continue;
    const now = aside * 2 + away * 0.3;
    if (now < score) [best, score] = [one, now];
  }
  return best;
}

/** The water of the Reach at a moment: the pool in the hand is another one while the lantern burns. */
export function litWater<W extends { area: AreaId; habitat: string }>(
  { area, lantern }: FrostRules,
  water: W,
  burns: boolean,
): W {
  if (!burns || water.area !== area || water.habitat !== lantern.pool) return water;
  return { ...water, habitat: lantern.becomes };
}

/** Drops of oil that fill the lantern with so many players on the Reach. */
export const oilNeeded = ({ lantern: { fills } }: FrostRules, players: number): number =>
  Math.min(fills.most, fills.least + fills.each * Math.max(0, players - 1));

// ---------------------------------------------------------------- what is asked and told

export type FrostRequest =
  /** Begins to rub the snow off wherever they walk, or leaves off. */
  | { type: 'rub'; on: boolean }
  | { type: 'saw'; facing: number }
  /** Lights the lantern. */
  | { type: 'light' }
  /** Looks through what the slide has brought. */
  | { type: 'look' }
  /** Buys what is sold out of the hatch. */
  | { type: 'hatch' };

export type FrostProblem =
  SawProblem | 'trading' | 'away' | 'oil' | 'taken' | 'none' | 'shut' | 'coins' | 'owned';

export type FrostMessage =
  | { type: 'shadows'; shadows: ShadowsMessage }
  /** Squares rubbed clear, and squares snowed over again. `all`: every other square is snow. */
  | { type: 'ice'; all?: true; clear: number[]; snow: number[] }
  | { type: 'holes'; holes: IceHole[] }
  /** Somebody has begun to saw, whose hole will be here. */
  | { type: 'saws'; by: string; x: number; z: number }
  /** What lay in the snow. */
  | {
      type: 'found';
      words: string;
      coins: number;
      bait?: { id: string; count: number };
      part?: string;
    }
  | { type: 'lit'; by: string }
  | { type: 'refused'; problem: FrostProblem };

export function readFrostRequest(value: unknown): FrostRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, on, facing } = value as Record<string, unknown>;
  if (type === 'light' || type === 'look' || type === 'hatch') return { type };
  if (type === 'rub' && typeof on === 'boolean') return { type, on };
  if (type === 'saw' && typeof facing === 'number' && Number.isFinite(facing))
    return { type, facing };
  return undefined;
}
