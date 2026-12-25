import type { StormRules, Weather } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * The seventh wave of the Stormcrown Isles and the lightning between two of
 * them (`StormRules`). Both follow from the hour and the weather of the sea,
 * which the room and every page know, so they are the same for everybody and
 * need no message.
 */
export interface StormNow {
  /** Which set of the day it is, from 0. It begins as a seventh wave comes in. */
  set: number;
  /** Hours since the last seventh, and until the next. */
  since: number;
  left: number;
  /** How many waves of the set have been: 0 just after the seventh, 6 before the next. */
  count: number;
  /** What it brought is still in the basins. */
  full: boolean;
  /** It came up two steps higher. */
  high: boolean;
  /** Hours since lightning last struck, which strike of the day it was, and whether the pool is awake. */
  struck: number;
  strike: number;
  awake: boolean;
}

const wrap = (value: number, by: number): number => ((value % by) + by) % by;
const setsOf = ({ clock }: StormRules): number => Math.round(24 / clock.every);

export function stormAt(rules: StormRules, hour: number, weather?: Weather): StormNow {
  const { every, count, holds, strikes, wakes } = rules.clock;
  const now = wrap(hour, 24);
  const sets = setsOf(rules);
  const whole = Math.min(sets - 1, Math.floor(now / every));
  const since = now - whole * every;
  // The strike of the set before still counts until this one's.
  const struck = wrap(since - strikes * every, every);
  return {
    set: whole,
    since,
    left: every - since,
    count: Math.min(count - 1, Math.floor((since / every) * count)),
    full: since < holds,
    high: weather === 'storm',
    struck,
    strike: since >= strikes * every ? whole : wrap(whole - 1, sets),
    awake: struck < wakes,
  };
}

/** Whether the last seventh came to a basin. */
const reaches = (basin: { high: boolean }, now: StormNow): boolean => !basin.high || now.high;

/** The lower basins in which this seventh has left something better, by their place in the list. */
export function brightBasins({ basins, brights }: StormRules, now: StormNow): number[] {
  const low = basins.flatMap(({ high }, i) => (high ? [] : [i]));
  // Every third of them, from another one each time, so that they lie apart.
  const picked = new Set<number>();
  for (let k = 0; k < low.length && picked.size < brights; k++) {
    const one = low[(now.set * 5 + k * 3 + Math.floor((k * 3) / low.length)) % low.length];
    if (one !== undefined) picked.add(one);
  }
  return [...picked];
}

/** What water it is at a spot now: a basin that the wave has filled, or the pool that lightning has woken. */
export function stormWater<W extends { area: string; habitat: string }>(
  rules: StormRules,
  water: W,
  spot: { x: number; z: number },
  hour: number,
  weather?: Weather,
): W {
  if (water.area !== rules.area) return water;
  const now = stormAt(rules, hour, weather);
  if (water.habitat === 'glass-pool') {
    return now.awake ? { ...water, habitat: 'woken-pool' } : water;
  }
  if (water.habitat !== 'slate-basin' || !now.full) return water;
  const at = rules.basins.findIndex(({ outline }) => inside(outline, spot.x, spot.z));
  const basin = rules.basins[at];
  if (!basin || !reaches(basin, now)) return water;
  if (basin.high) return { ...water, habitat: 'great-basin' };
  const isBright = brightBasins(rules, now).includes(at);
  return { ...water, habitat: isBright ? 'bright-basin' : 'seventh-basin' };
}

/** Whether the seventh wave comes over the ground at a spot. */
export function isWashed(
  rules: StormRules,
  { x, z }: { x: number; z: number },
  weather?: Weather,
): boolean {
  return rules.reaches.some(
    ({ outline, high }) => (!high || weather === 'storm') && inside(outline, x, z),
  );
}

/** The set whose seventh wave the bell is rung with at an hour, if it is. */
export function tolledSet(
  rules: StormRules,
  hour: number,
  hourSeconds: number,
): number | undefined {
  const { set, since, left } = stormAt(rules, hour);
  const within = rules.bell.within / hourSeconds;
  if (since <= within) return set;
  return left <= within ? (set + 1) % setsOf(rules) : undefined;
}

/** Whether the last seventh has just gone out from before the door under the breakwater, which it leaves dry for a moment. */
export const isDry = (
  rules: StormRules,
  hour: number,
  hourSeconds: number,
  /** Seconds that the room allows for a press to arrive. */
  late = 0,
): boolean => stormAt(rules, hour).since * hourSeconds <= rules.dry + late;

/** Where the splinter of the last strike lies, and the tree that was struck. */
export const splinterOf = ({ splinters }: StormRules, { strike }: StormNow) =>
  splinters[strike % splinters.length];
export const treeOf = ({ trees }: StormRules, { strike }: StormNow) => trees[strike % trees.length];

/** Browser to room. */
export type StormRequest = { type: 'toll' } | { type: 'glass' };
export type StormProblem = 'away' | 'none' | 'taken';
/** Room to browser. */
export type StormMessage =
  /** The bell was rung by somebody near, or by themselves, and whether it was with the seventh. */
  | { type: 'tolled'; by: string; right: boolean; own: boolean }
  /** A splinter of the last strike is theirs. */
  | { type: 'glass' }
  /** The wave has carried them down to the stairs of the harbour. */
  | { type: 'washed' }
  /** They stood through it, or under a tree as it was struck. */
  | { type: 'stood' }
  | { type: 'struck' }
  | { type: 'refused'; problem: StormProblem };

export function readStormRequest(value: unknown): StormRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type } = value as { type?: unknown };
  return type === 'toll' || type === 'glass' ? { type } : undefined;
}
