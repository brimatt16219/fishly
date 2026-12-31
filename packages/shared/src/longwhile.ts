import type {
  LongwhileRules,
  QuarterRules,
  Season,
  SeasonTurnRules,
  ThirteenthRules,
  WorksPlatform,
  WorksRules,
} from '@fishly/content';
import { liftAt } from './harbour.ts';
import type { Pose } from './sail.ts';

/**
 * Longwhile, the island of hours (task 5.141). The room says when the lever was pulled and which
 * holes are open; everything else follows from the hour or the clock, so page and room agree on
 * it without a word. Times are in seconds on the room's clock.
 */

/** The last pull of the lever, and which it was since the room began, counted from 1. */
export interface Pull {
  at: number;
  count: number;
}

export type TurnPhase = 'still' | 'warns' | 'turned' | 'returns' | 'rests';

export interface SeasonsNow {
  phase: TurnPhase;
  /** By how many quarters the seasons have gone on: 0 while everything is where it belongs. */
  shift: number;
  /** Seconds until the next phase; 0 while it is still. */
  left: number;
}

/** How the seasons lie, and what comes next. They have gone round by one, two and three quarters in turn. */
export function seasonsAt(rules: SeasonTurnRules, pull: Pull | undefined, now: number): SeasonsNow {
  if (!pull) return { phase: 'still', shift: 0, left: 0 };
  const { warns, lasts, rests } = rules;
  const gone = Math.max(0, now - pull.at);
  const shift = 1 + ((pull.count - 1) % 3);
  if (gone < warns) return { phase: 'warns', shift: 0, left: warns - gone };
  const back = warns + lasts;
  if (gone < back - warns) return { phase: 'turned', shift, left: back - warns - gone };
  if (gone < back) return { phase: 'returns', shift, left: back - gone };
  if (gone < back + rests) return { phase: 'rests', shift: 0, left: back + rests - gone };
  return { phase: 'still', shift: 0, left: 0 };
}

/** Whether something bites now that does so only while the seasons are turned. */
export const isTurned = ({ shift }: Pick<SeasonsNow, 'shift'>): boolean => shift > 0;

/**
 * The water of a pond while the seasons are turned: that of the season that lies there now. Any
 * other water is as it was, and so is the basin in the middle.
 */
export function turnedWater<T extends { area: string; habitat: string }>(
  rules: QuarterRules,
  water: T,
  season: Season | undefined,
): T {
  if (!season || water.area !== rules.area) return water;
  if (!rules.order.some((one) => rules.ponds[one] === water.habitat)) return water;
  const habitat = rules.ponds[season];
  return habitat === water.habitat ? water : { ...water, habitat };
}

/** At noon: the tower strikes, and then the thirteenth door is there. */
export function thirteenthAt(
  { strikes, opens, shuts }: ThirteenthRules,
  hour: number,
): 'strikes' | 'open' | undefined {
  if (hour >= opens && hour < shuts) return 'open';
  return hour >= strikes && hour < opens ? 'strikes' : undefined;
}

/** The hole somebody stands by, by its number. */
export function holeAt(
  { holes, reach }: LongwhileRules['ice'],
  { x, z }: { x: number; z: number },
  slack = 0,
): number | undefined {
  const away = holes.map((hole) => Math.hypot(hole.x - x, hole.z - z));
  const least = Math.min(...away);
  return least <= reach + slack ? away.indexOf(least) : undefined;
}

/** The hole that a bobber came down in. */
export function holeUnder(
  { holes }: LongwhileRules['ice'],
  x: number,
  z: number,
): number | undefined {
  const at = holes.findIndex((hole) => Math.hypot(hole.x - x, hole.z - z) < 3);
  return at < 0 ? undefined : at;
}

/** Whether a hole is open, of those that are, as bits. */
export const isHoleOpen = (open: number, hole: number): boolean => ((open >> hole) & 1) === 1;

/** What carries players between two floors of the Works, as the room and the page call it. */
export const platformId = (id: string): string => `works ${id}`;

export interface PlatformNow extends Pose {
  y: number;
  /** The end it stands at, if it does. */
  at?: 'low' | 'high';
}

/** Where a platform of the Works is, round the middle of the room. */
export function platformAt(rules: WorksRules, one: WorksPlatform, clock: number): PlatformNow {
  const { up, at } = liftAt(rules, one, clock);
  const between = (a: number, b: number): number => a + (b - a) * up;
  return {
    x: between(one.low.x, one.high.x),
    y: between(one.low.y, one.high.y),
    z: between(one.low.z, one.high.z),
    facing: 0,
    ...(at && { at }),
  };
}

/** Seconds until a platform stands at one of its ends; 0 while it does. */
export function platformIn(
  rules: WorksRules,
  one: WorksPlatform,
  clock: number,
  end: 'low' | 'high',
): number {
  const now = liftAt(rules, one, clock);
  if (now.at === end) return 0;
  if (now.at) return now.seconds + rules.travels;
  return now.to === end ? now.seconds : now.seconds + rules.stands + rules.travels;
}

// ---------------------------------------------------------------- what is said of it

/** From the page: to pull the lever, to saw a hole, to step onto a platform or off it. */
export type LongwhileRequest =
  { type: 'pull' } | { type: 'saw' } | { type: 'step'; platform: string } | { type: 'off' };

/**
 * From the room. `now`: its clock, the last pull if that still counts, and the open holes as bits,
 * on joining and whenever one of them changes. `by`: who has just pulled it.
 */
export type LongwhileMessage =
  | { type: 'now'; clock: number; pull?: Pull; holes: number; by?: string }
  | { type: 'aboard'; id: string }
  | { type: 'off'; at: 'low' | 'high' }
  | { type: 'refused'; problem: LongwhileProblem };

export type LongwhileProblem = 'away' | 'fishing' | 'rests' | 'open' | 'gone' | 'full';

/** What a page may ask, or nothing if it makes no sense. */
export function readLongwhileRequest(value: unknown): LongwhileRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, platform } = value as Record<string, unknown>;
  if (type === 'pull' || type === 'saw' || type === 'off') return { type };
  if (type === 'step' && typeof platform === 'string' && /^[a-z]{1,12}$/.test(platform))
    return { type, platform };
  return undefined;
}
