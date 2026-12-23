import type { CupCourse, CupLeg, CupRules } from '@fishly/content';

/**
 * Where a cup is on its way down Coral Steps. The room and every page work it
 * out from the moment it was set on the water, so one word is sent for each
 * cup, and nothing after it.
 */

/** Where a cup is at a moment: on which water of its course, or between two. */
export interface CupSpot {
  /** The water, by its place in the course, or the one it is leaving. */
  leg: number;
  x: number;
  y: number;
  z: number;
  /** On its water, and so to be fished beside. */
  floats: boolean;
  /** Under the stone, where nobody sees it. */
  hidden: boolean;
}

const lengthOf = ({ path }: CupLeg): number =>
  path.reduce((sum, [x, z], i) => {
    const before = path[i - 1];
    return before ? sum + Math.hypot(x - before[0], z - before[1]) : sum;
  }, 0);

/** Seconds a cup stays on one water. */
export const legSeconds = (rules: CupRules, leg: CupLeg): number => lengthOf(leg) / rules.speed;

/** Seconds from the spring to the end. */
export const courseSeconds = (rules: CupRules, { legs }: CupCourse): number =>
  legs.reduce((sum, leg) => sum + legSeconds(rules, leg) + leg.leaves, 0);

/** The spot so many metres along a path. */
function along({ path }: CupLeg, metres: number): { x: number; z: number } {
  let left = metres;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1] as readonly [number, number];
    const [bx, bz] = path[i] as readonly [number, number];
    const piece = Math.hypot(bx - ax, bz - az);
    if (left <= piece) {
      const share = piece === 0 ? 0 : left / piece;
      return { x: ax + (bx - ax) * share, z: az + (bz - az) * share };
    }
    left -= piece;
  }
  const [x = 0, z = 0] = path.at(-1) ?? [];
  return { x, z };
}

/** Where a cup is so many seconds after it was set on the water. Nothing once it has gone. */
export function cupAt(rules: CupRules, course: CupCourse, seconds: number): CupSpot | undefined {
  let left = seconds;
  if (left < 0) return undefined;
  for (const [index, leg] of course.legs.entries()) {
    const stays = legSeconds(rules, leg);
    if (left < stays) {
      const at = along(leg, left * rules.speed);
      return { leg: index, ...at, y: leg.y, floats: true, hidden: false };
    }
    left -= stays;
    if (left < leg.leaves) {
      const next = course.legs[index + 1];
      const from = along(leg, Number.POSITIVE_INFINITY);
      const to = next ? along(next, 0) : from;
      const share = left / leg.leaves;
      const hidden = leg.hidden === true;
      return {
        leg: index,
        // Under the stone it is nowhere to be found.
        x: hidden ? from.x : from.x + (to.x - from.x) * share,
        z: hidden ? from.z : from.z + (to.z - from.z) * share,
        // It drops faster and faster.
        y: hidden || !next ? leg.y : leg.y + (next.y - leg.y) * share * share,
        floats: false,
        hidden,
      };
    }
    left -= leg.leaves;
  }
  return undefined;
}

export const courseOf = (rules: CupRules, id: string): CupCourse | undefined =>
  rules.courses.find((course) => course.id === id);

/** From the browser: set a cup on the water, by one course or another. */
export type CupRequest = { type: 'float'; course: string };

export function readCupRequest(value: unknown): CupRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, course } = value as { type?: unknown; course?: unknown };
  return type === 'float' && typeof course === 'string' && course.length <= 20
    ? { type, course }
    : undefined;
}

/**
 * Why no cup was set down. `away`: not by the spring. `afloat`: the last one
 * is still on its way. `shut`: nothing leads that way for them yet.
 */
export type CupProblem = 'away' | 'afloat' | 'shut' | 'trading';

/** From the room. */
export type CupMessage =
  /** Somebody's cup is on the water since so many seconds ago. */
  | { type: 'cup'; by: string; course: string; ago: number }
  /** To its player alone: a fish was landed beside it, on so many of its waters by now. */
  | { type: 'beside'; waters: number; of: number }
  /** The most waters they have ever landed one on beside one cup: on joining, and when it is more. */
  | { type: 'best'; best: number }
  /** Their cup has gone, after so many. */
  | { type: 'over'; waters: number; of: number }
  | { type: 'refused'; problem: CupProblem };

/** The record that keeps a player's best, among their quests. */
export const CUPS_RECORD = 'cups';
