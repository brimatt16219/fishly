import type { LampRules, OldLamp, Weather } from '@fishly/content';

/**
 * The lamplighter's round of Lanternquay: a flame on a pole, carried from one
 * old lamp to the next before it goes out. The room runs it by the rules here,
 * on its own clock, and the page only shows what it is told.
 */

/** Rain, snow and storm are hard on a flame. */
const WET: ReadonlySet<Weather> = new Set<Weather>(['rain', 'storm']);

/** Seconds a flame lasts from one lamp to the next. */
export const flameSeconds = (rules: LampRules, weather: Weather): number =>
  WET.has(weather) ? rules.wetFlame : rules.flame;

/** One player's round. Times are seconds on the room's clock. */
export interface LampRun {
  from: number;
  /** When the flame goes out, unless a lamp gives it its breath back. */
  until: number;
  /** The lamps it has been to, by their place in the list. The tenth comes after the last. */
  lit: readonly number[];
}

/** Every lamp there is, the one that nobody counts at the end. */
export const lampsOf = (rules: LampRules): readonly OldLamp[] => [...rules.lamps, rules.tenth];

export const startRound = (rules: LampRules, now: number, weather: Weather): LampRun => ({
  from: now,
  until: now + flameSeconds(rules, weather),
  lit: [],
});

/** Why a lamp is not lit. `out`: there is no flame. `lit`: this flame has been there. */
export type LampProblem = 'away' | 'out' | 'lit' | 'busy' | 'trading' | 'unknown';

/** The round after one more lamp, and whether that was the last of the nine. */
export function lampLit(
  rules: LampRules,
  run: LampRun | undefined,
  lamp: number,
  now: number,
  weather: Weather,
): { run: LampRun; whole: boolean } | { problem: LampProblem } {
  if (!run || now >= run.until) return { problem: 'out' };
  if (!lampsOf(rules)[lamp]) return { problem: 'unknown' };
  if (run.lit.includes(lamp)) return { problem: 'lit' };
  const next = { ...run, until: now + flameSeconds(rules, weather), lit: [...run.lit, lamp] };
  return { run: next, whole: isWhole(rules, next) };
}

/** Whether all nine have been lit. The tenth is over and above. */
export const isWhole = ({ lamps }: LampRules, { lit }: LampRun): boolean =>
  lamps.every((_, i) => lit.includes(i));

/** Which lamps burn, as the bits of a number, given until when each does. */
export const burning = (until: ReadonlyMap<number, number>, now: number): number =>
  [...until].reduce((bits, [lamp, end]) => (now < end ? bits | (1 << lamp) : bits), 0);

export const burns = (bits: number, lamp: number): boolean => ((bits >> lamp) & 1) === 1;

/** Whether the whole town is lit: all nine burn at once. */
export const townLit = ({ lamps }: LampRules, bits: number): boolean =>
  lamps.every((_, i) => burns(bits, i));

/** From the browser: take the pole, hold it to a lamp, or put it down. */
export type LampRequest = { type: 'take' } | { type: 'light'; lamp: number } | { type: 'leave' };

export function readLampRequest(value: unknown): LampRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, lamp } = value as { type?: unknown; lamp?: unknown };
  if (type === 'take' || type === 'leave') return { type };
  return type === 'light' &&
    Number.isInteger(lamp) &&
    (lamp as number) >= 0 &&
    (lamp as number) < 16
    ? { type, lamp: lamp as number }
    : undefined;
}

/** From the room, to one player. */
export type LampMessage =
  /** The round as it stands: how long the flame has left and how long it lasts, in seconds, and the lamps lit. */
  | { type: 'round'; left: number; whole: number; since: number; lit: readonly number[] }
  /** All nine. `coins` and `xp` are nothing where the last wage is too fresh. */
  | {
      type: 'done';
      seconds: number;
      coins: number;
      xp: number;
      quick: boolean;
      best?: number;
      /** Minutes until the next wage, where there was none. */
      rest?: number;
    }
  /** The flame is out, or was put down. */
  | { type: 'out'; lit: number; put?: true }
  /** The best round so far, in seconds, or nothing: on joining, and when it is better. */
  | { type: 'best'; best: number | undefined }
  | { type: 'refused'; problem: LampProblem };

/** The record that keeps a player's rounds among their quests: how many as its count, then the best and the last wage. */
export const LAMPS_RECORD = 'lamp-rounds';

export interface LampRecord {
  rounds: number;
  /** The quickest whole round, in milliseconds. */
  best?: number;
  /** When the last wage was paid, in milliseconds of the calendar. */
  paidAt?: number;
}

export function readLampRecord(
  record: { count: number; found: readonly string[] } | undefined,
): LampRecord {
  if (!record) return { rounds: 0 };
  const [best, paidAt] = record.found.map(Number);
  return {
    rounds: Math.max(0, record.count),
    ...(best !== undefined && Number.isFinite(best) && best > 0 && { best }),
    ...(paidAt !== undefined && Number.isFinite(paidAt) && paidAt > 0 && { paidAt }),
  };
}

export const writeLampRecord = ({ best = 0, paidAt = 0 }: LampRecord): string[] => [
  String(best),
  String(paidAt),
];

/** Whether a best time makes a quick round. */
export const isQuick = ({ swift }: LampRules, best: number | undefined): boolean =>
  best !== undefined && best <= swift * 1000;
