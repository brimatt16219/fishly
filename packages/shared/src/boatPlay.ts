import {
  type ArchesRules,
  BOAT_ACT_RULES,
  BOAT_ACTS,
  type BoatAct,
  RACES,
  SAIL_COATS,
  VARIANTS,
} from '@fishly/content';
import { type CourseRun, courseAfter, type Passed } from './arches.ts';
import { newQuest, type QuestRecord } from './quests.ts';

/**
 * Boats with character (task 5.50): the act that each boat alone has, a sail in the colours of
 * a fish's coat, and races side by side through the Whistling Arches. The room decides all of
 * it by these rules, and the pages draw it.
 */

export const actOf = (boat: string): BoatAct | undefined => BOAT_ACTS[boat];

/** Whether an act helps the fish to bite: one that would, and only so often for each player. */
export const doesHelp = (act: BoatAct, now: number, helpedAt: number | undefined): boolean =>
  act.helps !== undefined && (helpedAt === undefined || now - helpedAt >= BOAT_ACT_RULES.helpRests);

// ---------------------------------------------------------------- sails

export interface Sails {
  /** Every coat that has been held out to a sail of theirs. */
  known: string[];
  /** The one their boats wear, or empty. */
  worn: string;
}

const isCoat = (id: string): boolean => VARIANTS.coats.some((coat) => coat.id === id);

export function readSails(quests: readonly QuestRecord[] | undefined): Sails {
  const found = quests?.find(({ quest }) => quest === SAIL_COATS.record)?.found ?? [];
  const known = found.filter(isCoat);
  const worn = found.find((word) => word.startsWith('on:'))?.slice(3) ?? '';
  return { known, worn: known.includes(worn) ? worn : '' };
}

export const sailsRecord = ({ known, worn }: Sails): QuestRecord => ({
  ...newQuest(SAIL_COATS.record),
  count: known.length,
  found: [...known, ...(worn ? [`on:${worn}`] : [])],
});

// ---------------------------------------------------------------- races

export interface Racer {
  id: string;
  name: string;
  boat: string;
  /** Seconds after the call at which this boat may go under the first arch. */
  after: number;
}

/**
 * When each boat may start, in seconds after the call: the slowest at once, and every other
 * later by as much as its own swift time is better. Sailed equally well, all come home
 * together, so that a bathtub may race a cutter, and it is the hand that decides.
 */
export function startsOf(rules: Pick<ArchesRules, 'times'>, boats: readonly string[]): number[] {
  const swift = boats.map((boat) => rules.times[boat]?.swift ?? 30);
  const slowest = Math.max(...swift);
  return swift.map((time) => slowest - time);
}

/** One boat in a race: its run through the arches, or the place it came home in. */
export interface Racing extends Racer {
  run?: CourseRun;
  /** Seconds after the call at which it was home. */
  home?: number;
  out?: true;
  gusted?: number;
}

/**
 * A racing boat after it has gone from one place to another, on a clock whose nought is the
 * call. Whoever goes under the first arch before their time has not begun, and goes round again.
 */
export function racedOn(
  rules: ArchesRules,
  racer: Racing,
  from: Passed,
  to: Passed,
): { racer: Racing; gate?: number; early?: true } {
  if (racer.home !== undefined || racer.out) return { racer };
  const { run, gate, finished } = courseAfter(rules, racer.run, from, to);
  const { run: _, ...rest } = racer;
  if (finished !== undefined) {
    const began = racer.run?.from ?? 0;
    return { racer: { ...rest, home: began + finished }, gate: rules.course.length - 1 };
  }
  if (gate === 0 && run && run.from < racer.after) {
    // One already under way that passes the first arch again would otherwise lose its run.
    return { racer: rest, early: true };
  }
  if (!run) return { racer: rest };
  return { racer: { ...rest, run }, ...(gate !== undefined && { gate }) };
}

/** Whether nobody is out any more, or it has gone on for too long. */
export const isRaceOver = (racers: readonly Racing[], now: number): boolean =>
  racers.every((one) => one.home !== undefined || one.out) ||
  now > Math.max(...racers.map(({ after }) => after)) + RACES.lasts;

/** The order home, the first first. Those who are not home are left out. */
export const homeInOrder = (racers: readonly Racing[]): Racing[] =>
  racers
    .filter((one) => one.home !== undefined)
    .sort((a, b) => (a.home ?? 0) - (b.home ?? 0) || (a.id < b.id ? -1 : 1));

/** Every race a player has sailed to its end against others, and those they won. */
export const RACES_RECORD = 'races';
export const readRaces = (quests: readonly QuestRecord[] | undefined) => {
  const kept = quests?.find(({ quest }) => quest === RACES_RECORD);
  const won = Number(kept?.found.find((word) => word.startsWith('won:'))?.slice(4) ?? 0);
  return { sailed: kept?.count ?? 0, won: Number.isInteger(won) && won > 0 ? won : 0 };
};
export const racesRecord = ({ sailed, won }: { sailed: number; won: number }): QuestRecord => ({
  ...newQuest(RACES_RECORD),
  count: sailed,
  found: [`won:${won}`],
});

// ---------------------------------------------------------------- what is said

export type PlayRequest =
  | { type: 'act' }
  /** The coat the sails are to wear: one they know, one a fish in the bag has on, or none. */
  | { type: 'coat'; coat: string | null }
  | { type: 'race'; ready: boolean }
  | { type: 'gust' };

/** `coat`: no fish in the bag has it on, and no sail of theirs has seen it. */
export type PlayProblem =
  'helm' | 'rests' | 'coat' | 'away' | 'racing' | 'full' | 'trading' | 'fishing' | 'fight' | 'gust';

export interface RaceView {
  /** `gathers`: some are ready, and the others may join. `runs`: called, or under way. */
  state: 'gathers' | 'runs';
  racers: { id: string; name: string; boat: string; after: number; gate: number; home?: number }[];
  /** Milliseconds until the call, or since it if less than nought. Nothing while only one is ready. */
  call?: number;
}

export type PlayMessage =
  | ({ type: 'sails' } & Sails)
  /** The act was done, and may be again in so many seconds. `helps`: fish near by have noticed. */
  | { type: 'did'; rests: number; helps?: true }
  | { type: 'race'; race: RaceView | null }
  /** Under the first arch before one's time. */
  | { type: 'early'; left: number }
  | { type: 'gust'; seconds: number }
  /** Over: who came home, in order, and how the player stands. */
  | {
      type: 'raced';
      home: { id: string; name: string; boat: string; seconds: number }[];
      place: number | null;
      sailed: number;
      won: number;
    }
  | { type: 'races'; sailed: number; won: number }
  | { type: 'refused'; problem: PlayProblem };

export function readPlayRequest(value: unknown): PlayRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, coat, ready } = value as Record<string, unknown>;
  switch (type) {
    case 'act':
    case 'gust':
      return { type };
    case 'coat':
      if (coat === null) return { type, coat };
      return typeof coat === 'string' && isCoat(coat) ? { type, coat } : undefined;
    case 'race':
      return typeof ready === 'boolean' ? { type, ready } : undefined;
    default:
      return undefined;
  }
}
