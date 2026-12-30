import type { CarryCourse, GlideCourse, GlidePoint, GlideRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';

/**
 * A glider's way down (`packages/content/src/gliders.ts`), worked out the same in the
 * room and on every page: the room says who set off, and all else follows from the
 * seconds since.
 */

/** Kept as one more quest without an end: the ways that a player has been down, by id. */
export const GLIDES_RECORD = 'glides';

/** The ways a player has been down, of those there are. */
export const glidesOf = (
  { courses }: GlideRules,
  quests: readonly QuestRecord[] | undefined,
): string[] => {
  const found = quests?.find(({ quest }) => quest === GLIDES_RECORD)?.found ?? [];
  return courses.map(({ id }) => id).filter((id) => found.includes(id));
};

export interface GlideSpot {
  x: number;
  y: number;
  z: number;
  facing: number;
  /** How hard it turns, from -1 to 1: they lean into it. */
  bank: number;
}

/** Straight pieces that each stretch between two points is measured in. */
const PIECES = 24;

type Triple = readonly [number, number, number];

/** A smooth curve through four points, between the middle two. */
function between(a: Triple, b: Triple, c: Triple, d: Triple, t: number): Triple {
  const one = (i: 0 | 1 | 2): number => {
    const [p, q, r, s] = [a[i], b[i], c[i], d[i]];
    const bend = 2 * p - 5 * q + 4 * r - s;
    const twist = 3 * q - p - 3 * r + s;
    return 0.5 * (2 * q + (r - p) * t + bend * t * t + twist * t * t * t);
  };
  return [one(0), one(1), one(2)];
}

/** One way, measured once. */
export class GlidePath {
  readonly course: GlideCourse;
  readonly metres: number;
  /** From the board to the mat. */
  readonly seconds: number;
  private readonly rules: Pick<GlideRules, 'gather' | 'settle'>;
  private readonly spots: { at: Triple; metres: number }[] = [];

  constructor(course: GlideCourse, rules: Pick<GlideRules, 'gather' | 'settle'>) {
    this.course = course;
    this.rules = rules;
    const points: GlidePoint[] = [course.from, ...course.through, course.to];
    let metres = 0;
    let last: Triple = course.from;
    for (let i = 0; i < points.length - 1; i++) {
      const [b, c] = [points[i] as GlidePoint, points[i + 1] as GlidePoint];
      const [a, d] = [points[i - 1] ?? b, points[i + 2] ?? c];
      for (let piece = i === 0 ? 0 : 1; piece <= PIECES; piece++) {
        const at = between(a, b, c, d, piece / PIECES);
        const [dx, dy, dz] = [at[0] - last[0], at[1] - last[1], at[2] - last[2]];
        metres += Math.sqrt(dx * dx + dy * dy + dz * dz);
        this.spots.push({ at, metres });
        last = at;
      }
    }
    this.metres = metres;
    // At half the pace, on the whole, while it gathers way and while it comes to rest.
    this.seconds = metres / course.pace + (rules.gather + rules.settle) / 2;
  }

  /** How far along it is after so many seconds. */
  private along(seconds: number): number {
    const { gather, settle } = this.rules;
    const { pace } = this.course;
    const t = Math.min(this.seconds, Math.max(0, seconds));
    if (t < gather) return (pace * t * t) / (2 * gather);
    const left = this.seconds - t;
    if (left < settle) return this.metres - (pace * left * left) / (2 * settle);
    return pace * (t - gather / 2);
  }

  private spotAt(metres: number): Triple {
    let low = 0;
    let high = this.spots.length - 1;
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if ((this.spots[middle]?.metres ?? 0) <= metres) low = middle;
      else high = middle;
    }
    const [a, b] = [this.spots[low], this.spots[high]];
    if (!a || !b) return this.course.to;
    const span = b.metres - a.metres;
    const t = span > 0 ? Math.min(1, Math.max(0, (metres - a.metres) / span)) : 1;
    const mix = (i: 0 | 1 | 2): number => a.at[i] + (b.at[i] - a.at[i]) * t;
    return [mix(0), mix(1), mix(2)];
  }

  private headingAt(metres: number): number {
    const [from, to] = [this.spotAt(metres - 0.6), this.spotAt(metres + 0.6)];
    return Math.atan2(to[0] - from[0], to[2] - from[2]);
  }

  /** Where they are so many seconds after setting off. From the end on, they stand on the mat. */
  at(seconds: number): GlideSpot {
    const metres = this.along(seconds);
    const [x, y, z] = this.spotAt(metres);
    const facing = this.headingAt(metres);
    const later = this.headingAt(Math.min(this.metres, metres + 3));
    const turn = Math.atan2(Math.sin(later - facing), Math.cos(later - facing));
    return { x, y, z, facing, bank: Math.max(-1, Math.min(1, turn * 2)) };
  }

  /** How long somebody seen here has been under way: for a page that did not see them set off. */
  secondsAt(x: number, z: number): number {
    let best = 0;
    let nearest = Number.POSITIVE_INFINITY;
    for (let t = 0; t <= this.seconds; t += 0.1) {
      const [px, , pz] = this.spotAt(this.along(t));
      const far = (px - x) * (px - x) + (pz - z) * (pz - z);
      if (far < nearest) {
        nearest = far;
        best = t;
      }
    }
    return best;
  }
}

/** Every way there is, by its id. */
export const glidePaths = (rules: GlideRules): ReadonlyMap<string, GlidePath> =>
  new Map(
    [...rules.courses, ...rules.carries].map((course) => [course.id, new GlidePath(course, rules)]),
  );

/** The board a player stands at, if they are near one. */
export const glideFrom = (
  { courses, carries, reach }: GlideRules,
  x: number,
  z: number,
  slack = 0,
): GlideCourse | undefined =>
  [...courses, ...carries].find(
    ({ from }) => Math.hypot(from[0] - x, from[2] - z) <= reach + slack,
  );

const GLIDING = 'glide:';
/** What the room says a player does while they glide, with the way it is; and that way again. */
export const glidePose = (course: string): string => `${GLIDING}${course}`;
export const glideIn = (pose: string): string | undefined =>
  pose.startsWith(GLIDING) ? pose.slice(GLIDING.length) : undefined;

/** What carries them there without a glider, if anything does. */
export const carryOf = ({ carries }: GlideRules, id: string): CarryCourse | undefined =>
  carries.find((one) => one.id === id);

/** How a player asks to set off. Which glider they hang from is a part of their look. */
export interface GlideRequest {
  type: 'fly';
  course: string;
}

/**
 * - `away`: not at that board, or not on their feet. `busy`: a line is out, or a trade is on.
 * - `fight`: something great is awake on the island.
 */
export type GlideProblem = 'away' | 'busy' | 'fight';

export type GlideMessage =
  /** Which ways a player has been down. `now`: the one they have just been down for the first time. */
  { type: 'been'; courses: string[]; now?: string } | { type: 'refused'; problem: GlideProblem };

export function readGlideRequest(value: unknown): GlideRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, course } = value as Record<string, unknown>;
  return type === 'fly' && typeof course === 'string' && /^[a-z]{1,20}$/.test(course)
    ? { type, course }
    : undefined;
}
