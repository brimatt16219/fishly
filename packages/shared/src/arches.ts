import type { ArchesRules, CourseTimes, Weather } from '@fishly/content';
import { halfDay } from './weather.ts';

/**
 * The Whistling Arches: which of them hums, and the course through all three.
 * The room decides both by these; the page asks the same questions for what it
 * draws and says.
 */

/** Which arch hums, by its place in the list. */
export function hummingArch(rules: ArchesRules, weather: Weather, hour: number): number {
  return rules.hums[weather][halfDay(hour)];
}

/** The arch a spot on the water lies under, if any. */
export function archOver(rules: ArchesRules, x: number, z: number): number | undefined {
  const index = rules.arches.findIndex(
    (arch) => x >= arch.left && x <= arch.right && Math.abs(z - arch.z) <= rules.under,
  );
  return index < 0 ? undefined : index;
}

/** A boat's middle at a moment, in seconds on any clock that only goes forward. */
export interface Passed {
  x: number;
  z: number;
  at: number;
}

/** A run under way: the gate that comes next, by its place in the course, and when it began. */
export interface CourseRun {
  next: number;
  from: number;
}

export interface CourseStep {
  run?: CourseRun;
  /** The gate just gone through, by its place in the course. */
  gate?: number;
  /** The whole course is done, in so many seconds. */
  finished?: number;
}

/** When a boat went through an arch one way between two moments, or nothing if it did not. */
function through(
  rules: ArchesRules,
  { arch: index, way }: ArchesRules['course'][number],
  from: Passed,
  to: Passed,
): number | undefined {
  const arch = rules.arches[index];
  if (!arch) return undefined;
  const before = (from.z - arch.z) * way;
  const after = (to.z - arch.z) * way;
  if (before >= 0 || after < 0) return undefined;
  const share = before / (before - after);
  const x = from.x + (to.x - from.x) * share;
  if (x < arch.left || x > arch.right) return undefined;
  return from.at + (to.at - from.at) * share;
}

/**
 * Where a run stands after a boat has gone from one place to another. The
 * first gate begins one, and begins it again whenever it is gone through; any
 * other gate than the next is passed over, so that a wide turn costs only its
 * time.
 */
export function courseAfter(
  rules: ArchesRules,
  run: CourseRun | undefined,
  from: Passed,
  to: Passed,
): CourseStep {
  const [first] = rules.course;
  const begun = first && through(rules, first, from, to);
  if (begun !== undefined) return { run: { next: 1, from: begun }, gate: 0 };
  if (!run) return {};
  if (to.at - run.from > rules.most) return {};
  const gate = rules.course[run.next];
  const passed = gate && through(rules, gate, from, to);
  if (passed === undefined) return { run };
  if (run.next === rules.course.length - 1) {
    return { gate: run.next, finished: passed - run.from };
  }
  return { run: { ...run, next: run.next + 1 }, gate: run.next };
}

export const COURSE_MARKS = ['fair', 'swift'] as const;
export type CourseMark = (typeof COURSE_MARKS)[number];

/** How good a time is for the boat it was sailed in: swift, fair, or neither. */
export function courseMark(
  times: CourseTimes | undefined,
  seconds: number,
): CourseMark | undefined {
  if (!times) return undefined;
  if (seconds <= times.swift) return 'swift';
  return seconds <= times.fair ? 'fair' : undefined;
}

// ---------------------------------------------------------------- what is kept

/**
 * A player's best times are kept as one more quest without an end, as the
 * hidden places they have found are (`PLACES_RECORD`): its `found` are a
 * boat's id, a colon and the milliseconds of its best run.
 */
export const COURSE_RECORD = 'whistling-arches-times';

export function readBests(found: readonly string[]): Map<string, number> {
  const bests = new Map<string, number>();
  for (const word of found) {
    const [boat, time] = word.split(':');
    const milliseconds = Number(time);
    if (boat && Number.isInteger(milliseconds) && milliseconds > 0) bests.set(boat, milliseconds);
  }
  return bests;
}

export const writeBests = (bests: ReadonlyMap<string, number>): string[] =>
  [...bests].map(([boat, milliseconds]) => `${boat}:${milliseconds}`);

/** "27.4", as a time is written on the slate. Never better than it was. */
export const courseTime = (milliseconds: number): string =>
  (Math.ceil(milliseconds / 100) / 10).toFixed(1);

// ---------------------------------------------------------------- messages

/** From the room. The page only sails: every time is the room's. */
export type CourseMessage =
  /** The player's best times by boat, in milliseconds: on joining and after a better one. */
  | { type: 'bests'; bests: Record<string, number> }
  /** Through a gate, by its place in the course, so many milliseconds after the first. */
  | { type: 'gate'; gate: number; milliseconds: number }
  /** The run was given up: it took too long, or the player left the helm. */
  | { type: 'off' }
  | {
      type: 'finished';
      boat: string;
      milliseconds: number;
      mark?: CourseMark;
      /** The best before it in this boat, if there was one. */
      before?: number;
    };
