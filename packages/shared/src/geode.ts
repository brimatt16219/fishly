import type { AreaId, GemRules, GeodeColour, GeodeRules } from '@fishly/content';

/**
 * The light inside Dullstone, and the gems in its walls and in other caves. Where a light
 * goes follows from how the crystals look when one is tapped, so the page can show all of
 * the way as soon as the room has said where it began.
 */

/** Which of its two ways each crystal looks, in the order of the rules: 0 or 1. */
export type GeodeWays = readonly number[];

/** A light that was sent on its way: the crystals it passes, by their places in the rules, and where it ends. */
export interface GeodeRun {
  path: readonly number[];
  end: GeodeColour;
}

/** Taps a crystal: where its light goes, and how every one of them looks afterwards. */
export function runLight(
  { crystals, points }: Pick<GeodeRules, 'crystals' | 'points'>,
  ways: GeodeWays,
  from: number,
): GeodeRun & { ways: number[] } {
  const after = crystals.map((_, i) => (ways[i] === 1 ? 1 : 0));
  const path: number[] = [];
  let at = from;
  // It never comes by one twice: the ways lead from the door to the back.
  while (path.length <= crystals.length) {
    const crystal = crystals[at];
    if (!crystal) break;
    path.push(at);
    const to = crystal.ways[after[at] === 1 ? 1 : 0];
    after[at] = after[at] === 1 ? 0 : 1;
    const point = points.find(({ id }) => id === to);
    if (point) return { path, end: point.id, ways: after };
    at = crystals.findIndex(({ id }) => id === to);
  }
  throw new Error('A light in Dullstone went nowhere');
}

type Timing = Pick<GeodeRules, 'step' | 'lasts'>;

/** Seconds until a light that was just sent comes to rest, and those that it then lasts. */
export const arrivesAfter = ({ step }: Timing, { path }: Pick<GeodeRun, 'path'>): number =>
  path.length * step;
export const lightLasts = ({ lasts }: Timing, { path }: Pick<GeodeRun, 'path'>): number =>
  path.length * lasts;

/** What there is of a light so many seconds after the tap: on its way, over the pool, or gone. */
export function geodeStage(
  rules: Timing,
  run: Pick<GeodeRun, 'path'>,
  ago: number,
): 'runs' | 'lies' | 'gone' {
  const there = arrivesAfter(rules, run);
  if (ago < there) return 'runs';
  return ago < there + lightLasts(rules, run) ? 'lies' : 'gone';
}

/** What the pool is while a light of this colour lies on it, or none. Any other water stays as it is. */
export function geodeWater<W extends { area: AreaId; habitat: string }>(
  { area, habitat, points }: Pick<GeodeRules, 'area' | 'habitat' | 'points'>,
  water: W,
  colour: GeodeColour | undefined,
): W {
  if (water.area !== area || water.habitat !== habitat) return water;
  const point = points.find(({ id }) => id === colour);
  return point ? { ...water, habitat: point.habitat } : water;
}

/** The crystal within reach of a spot, the nearest first, by its place in the rules. */
export function crystalAt(
  { crystals, reach }: Pick<GeodeRules, 'crystals' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): number | undefined {
  const [nearest] = crystals
    .map((one, i) => ({ i, away: Math.hypot(one.x - x, one.z - z) }))
    .filter(({ away }) => away <= reach + slack)
    .sort((a, b) => a.away - b.away);
  return nearest?.i;
}

// ------------------------------------------------------------------ gems

/** What a player has chipped, kept as a quest without an end: how many ever, and which seams on the last day. */
export const GEMS_RECORD = 'gem-seams';

export interface Chipped {
  count: number;
  day: string;
  /** The seams that have given theirs on that day, by id. */
  seams: readonly string[];
}

export const readChipped = (count: number, [day = '', ...seams]: readonly string[]): Chipped => ({
  count,
  day,
  seams,
});
export const chippedFound = ({ day, seams }: Chipped): string[] => [day, ...seams];

/** The seams that have nothing more on a day. */
export const bareSeams = ({ day, seams }: Chipped, today: string): readonly string[] =>
  day === today ? seams : [];

/** What a player has after one gem more, or nothing if the seam has given its own today. */
export function chip(had: Chipped, seam: string, today: string): Chipped | undefined {
  // A clock set back must not fill the seams again.
  const day = had.day > today ? had.day : today;
  const bare = bareSeams(had, day);
  if (bare.includes(seam)) return undefined;
  return { count: had.count + 1, day, seams: [...bare, seam] };
}

/** The seam within reach of a spot. */
export const seamAt = (
  { seams, reach }: Pick<GemRules, 'seams' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): GemRules['seams'][number] | undefined =>
  seams.find((seam) => Math.hypot(seam.x - x, seam.z - z) <= reach + slack);
