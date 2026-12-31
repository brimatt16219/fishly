import type { ListenerRules, MazeRules, Placement } from '@fishly/content';
import { createRandom, type Random, streamSeed } from './random.ts';

/**
 * The Turnabout: a maze of hedges that is laid anew each game day, from the number of that day
 * and nothing else. The room and every page work it out by the same few whole numbers, so there
 * is nothing to send but the day. And the Listeners, who go from plinth to plinth unseen.
 */

/** A cell of the maze: how many from the west, and from the north. */
type Cell = readonly [i: number, j: number];

/** The hedges of one day: between a cell and the one east of it, and between a cell and the one south of it. */
export interface MazePlan {
  day: number;
  east: readonly boolean[];
  south: readonly boolean[];
}

const STEPS: readonly Cell[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
/** A plan that leaves a gate too near the middle is drawn again, but not for ever. */
const DRAWS = 40;

const isIn = ({ count }: MazeRules, [i, j]: Cell): boolean =>
  i >= 0 && j >= 0 && i < count && j < count;

/** Whether a cell belongs to the open place in the middle. */
export function inMiddle({ count, middle }: MazeRules, [i, j]: Cell): boolean {
  const from = (count - middle) / 2;
  return i >= from && j >= from && i < count - from && j < count - from;
}

/** The hedge between two cells beside each other: in which list, and where in it. */
const between = ({ count }: MazeRules, [ai, aj]: Cell, [bi, bj]: Cell) => ({
  isEast: aj === bj,
  at: Math.min(aj, bj) * count + Math.min(ai, bi),
});

const isShut = (rules: MazeRules, { east, south }: MazePlan, a: Cell, b: Cell): boolean => {
  const { isEast, at } = between(rules, a, b);
  return (isEast ? east : south)[at] === true;
};

/** The cells just inside the gates. */
export const gateCells = ({ count, gates }: MazeRules): Cell[] =>
  gates.map(({ side, cell }): Cell => {
    if (side === 'west') return [0, cell];
    if (side === 'east') return [count - 1, cell];
    return side === 'north' ? [cell, 0] : [cell, count - 1];
  });

function draw(rules: MazeRules, day: number, random: Random): MazePlan {
  const { count, gaps } = rules;
  const east = Array.from({ length: count * count }, (_, at) => at % count < count - 1);
  const south = Array.from({ length: count * count }, (_, at) => at < count * (count - 1));
  const open = (a: Cell, b: Cell): void => {
    const { isEast, at } = between(rules, a, b);
    (isEast ? east : south)[at] = false;
  };
  const pick = (among: number): number => Math.min(among - 1, Math.floor(random() * among));
  const seen = new Set<number>();
  const key = ([i, j]: Cell): number => j * count + i;
  // The middle is one open place, and counts as somewhere one has been.
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      if (!inMiddle(rules, [i, j])) continue;
      seen.add(key([i, j]));
      for (const [di, dj] of [STEPS[0], STEPS[1]] as [Cell, Cell]) {
        if (inMiddle(rules, [i + di, j + dj])) open([i, j], [i + di, j + dj]);
      }
    }
  }
  // From the middle of one of its sides outwards, always on to somewhere new, and back when there is nowhere.
  const mid = (count - 1) / 2;
  const [di, dj] = STEPS[pick(4)] as Cell;
  const out = (rules.middle + 1) / 2;
  const door: Cell = [mid + di * (out - 1), mid + dj * (out - 1)];
  const first: Cell = [mid + di * out, mid + dj * out];
  open(door, first);
  seen.add(key(first));
  const trail: Cell[] = [first];
  while (trail.length > 0) {
    const here = trail[trail.length - 1] as Cell;
    const next = STEPS.map(([si, sj]): Cell => [here[0] + si, here[1] + sj]).filter(
      (cell) => isIn(rules, cell) && !seen.has(key(cell)),
    );
    if (next.length === 0) {
      trail.pop();
      continue;
    }
    const to = next[pick(next.length)] as Cell;
    open(here, to);
    seen.add(key(to));
    trail.push(to);
  }
  // A few more gaps, so that whoever follows one hedge does not go round for ever. None into the middle.
  for (let left = gaps, tries = 0; left > 0 && tries < 200; tries++) {
    const a: Cell = [pick(count), pick(count)];
    const [si, sj] = STEPS[pick(2)] as Cell;
    const b: Cell = [a[0] + si, a[1] + sj];
    if (!isIn(rules, b) || inMiddle(rules, a) || inMiddle(rules, b)) continue;
    if (!isShut(rules, { day, east, south }, a, b)) continue;
    open(a, b);
    left--;
  }
  return { day, east, south };
}

/** How many cells one walks from each cell to the middle, row by row. */
export function stepsToMiddle(rules: MazeRules, plan: MazePlan): number[] {
  const { count } = rules;
  const steps = new Array<number>(count * count).fill(-1);
  const queue: Cell[] = [];
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      if (!inMiddle(rules, [i, j])) continue;
      steps[j * count + i] = 0;
      queue.push([i, j]);
    }
  }
  for (let at = 0; at < queue.length; at++) {
    const here = queue[at] as Cell;
    for (const [di, dj] of STEPS) {
      const to: Cell = [here[0] + di, here[1] + dj];
      if (!isIn(rules, to) || steps[to[1] * count + to[0]] !== -1) continue;
      if (isShut(rules, plan, here, to)) continue;
      steps[to[1] * count + to[0]] = (steps[here[1] * count + here[0]] ?? 0) + 1;
      queue.push(to);
    }
  }
  return steps;
}

/** The maze of a day. */
export function mazeOf(rules: MazeRules, day: number): MazePlan {
  const seed = streamSeed(day, 'turnabout');
  let best: { plan: MazePlan; near: number } | undefined;
  for (let i = 0; i < DRAWS; i++) {
    const plan = draw(rules, day, createRandom(streamSeed(seed, `draw ${i}`)));
    const steps = stepsToMiddle(rules, plan);
    const near = Math.min(...gateCells(rules).map(([a, b]) => steps[b * rules.count + a] ?? 0));
    if (near >= rules.least) return plan;
    if (!best || near > best.near) best = { plan, near };
  }
  return (best as { plan: MazePlan }).plan;
}

/** Its hedges as they stand in the sea, each one cell long. */
export function hedgesOf(rules: MazeRules, { east, south }: MazePlan): Placement[] {
  const { count, cell, x, y, z, hedge: model, kinds } = rules;
  const [west, north] = [x - (count * cell) / 2, z - (count * cell) / 2];
  const hedges: Placement[] = [];
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      const variant = (i * 2 + j) % kinds;
      if (east[j * count + i]) {
        const [hx, hz] = [west + (i + 1) * cell, north + (j + 0.5) * cell];
        hedges.push({ model, x: hx, y, z: hz, turn: Math.PI / 2, variant });
      }
      if (south[j * count + i]) {
        const [hx, hz] = [west + (i + 0.5) * cell, north + (j + 1) * cell];
        hedges.push({ model, x: hx, y, z: hz, turn: 0, variant });
      }
    }
  }
  return hedges;
}

/** How far a spot is from the hedge round the maze: 0 within it. */
export function awayFromMaze({ count, cell, x, z }: MazeRules, px: number, pz: number): number {
  const half = (count * cell) / 2;
  const out = (at: number): number => Math.max(0, Math.abs(at) - half);
  return Math.hypot(out(px - x), out(pz - z));
}

/**
 * Which day's maze somebody walks in: that of today, but for whoever is in it or right before it.
 * They keep the one they have, so that no hedge ever grows where somebody stands.
 */
export const mazeDay = (
  rules: MazeRules,
  at: { x: number; z: number },
  has: number | undefined,
  today: number,
): number => (has !== undefined && awayFromMaze(rules, at.x, at.z) <= rules.keeps ? has : today);

// ------------------------------------------------------------ the Listeners

/** Where the Listeners stand: for each its plinth, by number. */
export type Stands = readonly number[];

export const newStands = ({ statues, plinths }: ListenerRules, random: Random): number[] => {
  const free = plinths.map((_, i) => i);
  return Array.from({ length: statues }, () => {
    const [one = 0] = free.splice(Math.min(free.length - 1, Math.floor(random() * free.length)), 1);
    return one;
  });
};

/** Whether a plinth is empty, so that one can read what is cut there. */
export const isBare = ({ plinths }: ListenerRules, stands: Stands, id: string): boolean =>
  !stands.some((at) => plinths[at]?.id === id);

/**
 * Where one of them goes now: to an empty plinth that nobody is near, from one that nobody is
 * near. Nothing if somebody could see it set out, or arrive.
 */
export function goesTo(
  { plinths, unseen }: ListenerRules,
  stands: Stands,
  statue: number,
  people: readonly { x: number; z: number }[],
  random: Random,
): number | undefined {
  const isUnseen = (at: number): boolean => {
    const plinth = plinths[at];
    return (
      plinth !== undefined &&
      people.every(({ x, z }) => Math.hypot(x - plinth.x, z - plinth.z) > unseen)
    );
  };
  const from = stands[statue];
  if (from === undefined || !isUnseen(from)) return undefined;
  const free = plinths.map((_, i) => i).filter((i) => !stands.includes(i) && isUnseen(i));
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))];
}
