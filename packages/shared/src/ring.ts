import type { RingRules } from '@fishly/content';
import type { CourseRun, CourseStep, Passed } from './arches.ts';

/**
 * One round of the crown of Stormcrown, or of the bells of the Sunken Choir (`RingRules`), as the room times it and the page
 * draws it: gates that lie like the spokes of a wheel, gone through one after another.
 */

const DEGREE = Math.PI / 180;

/** The two buoys of a gate, by its place in the course, and the middle between them. */
export function gateAt(
  { x, z, inner, outer, gates }: RingRules,
  gate: number,
): { x: number; z: number; ux: number; uz: number; inner: Spot; outer: Spot } {
  const angle = (gates[gate % gates.length] ?? 0) * DEGREE;
  const [ux, uz] = [Math.sin(angle), Math.cos(angle)];
  const at = (far: number): Spot => ({ x: x + ux * far, z: z + uz * far });
  return { ...at((inner + outer) / 2), ux, uz, inner: at(inner), outer: at(outer) };
}
interface Spot {
  x: number;
  z: number;
}

/** When a boat went through a gate with the storm between two moments, or nothing if it did not. */
function through(rules: RingRules, gate: number, from: Passed, to: Passed): number | undefined {
  const { ux, uz } = gateAt(rules, gate);
  const beyond = (p: Passed): number => (p.z - rules.z) * ux - (p.x - rules.x) * uz;
  const [before, after] = [beyond(from), beyond(to)];
  if (before >= 0 || after < 0) return undefined;
  const share = before / (before - after);
  const x = from.x + (to.x - from.x) * share - rules.x;
  const z = from.z + (to.z - from.z) * share - rules.z;
  const far = x * ux + z * uz;
  if (far < rules.inner || far > rules.outer) return undefined;
  return from.at + (to.at - from.at) * share;
}

/**
 * Where a run stands after a boat has gone from one place to another. The first gate begins
 * one, and ends it once all the others have been gone through; before that it begins again.
 * Any other gate than the next is passed over.
 */
export function ringAfter(
  rules: RingRules,
  run: CourseRun | undefined,
  from: Passed,
  to: Passed,
): CourseStep {
  const { gates, most } = rules;
  const line = through(rules, 0, from, to);
  if (line !== undefined) {
    if (run && run.next === gates.length && line - run.from <= most) {
      return { gate: 0, finished: line - run.from };
    }
    return { run: { next: 1, from: line }, gate: 0 };
  }
  if (!run || to.at - run.from > most) return {};
  if (run.next >= gates.length || through(rules, run.next, from, to) === undefined) return { run };
  return { run: { ...run, next: run.next + 1 }, gate: run.next };
}

/** A player's best times round the ring are kept as those at the arches are (`COURSE_RECORD`). */
export const RING_RECORD = 'stormcrown-ring-times';
/** And those round the bells of the Sunken Choir. */
export const BELLS_RECORD = 'sunken-choir-bell-times';
/** And those round Soundings with a rope. */
export const ROPE_RECORD = 'soundings-rope-times';
