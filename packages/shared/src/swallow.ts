import type { Boat, PassedSea, SwallowRules } from '@fishly/content';
import { oneTurn, type Pose, toSea } from './sail.ts';

/**
 * The Swallow, an inn in a whale (`content/src/swallow.ts`): where she is at a
 * moment, what she does there and which sea she passes. Page, room and every server
 * work it out by these from the time alone. What changes hands in her, and who is
 * let in and out, is the room's (`apps/server/src/room/Swallow.ts`).
 */

interface Spot {
  x: number;
  z: number;
}

/**
 * - `rising`, `sinking`: she shows, and nobody gets on her, in or out by her mouth.
 * - `up`: she lies there and breathes, open to all.
 * - `under`: she is on her way to the next place.
 */
export type SwallowPhase = 'rising' | 'up' | 'sinking' | 'under';

export interface Swimming extends Pose {
  phase: SwallowPhase;
  /** The place she is at, or is coming from, by its place among `breaths`. */
  breath: number;
  /** Seconds since this phase began, and seconds until it ends. */
  into: number;
  left: number;
  /** 0 as she lies at the surface, 1 with all of her out of sight. */
  sunk: number;
}

/** How far ahead and behind the way she faces is taken from, in metres: she is long, and turns as slowly as that. */
const LOOKS = 24;

interface Leg {
  points: readonly Spot[];
  /** How far along each corner is. */
  along: readonly number[];
  length: number;
}

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Her round, measured. */
export class SwallowRoad {
  /** Seconds once round. */
  readonly seconds: number;
  /** Seconds from one place to the next. */
  readonly each: number;
  private readonly rules: SwallowRules;
  private readonly legs: readonly Leg[];

  constructor(rules: SwallowRules) {
    this.rules = rules;
    this.each = rules.up + rules.under;
    this.seconds = this.each * rules.breaths.length;
    this.legs = rules.breaths.map((breath, i) => {
      const next = rules.breaths[(i + 1) % rules.breaths.length] ?? breath;
      const points: Spot[] = [breath, ...breath.via.map(([x, z]) => ({ x, z })), next];
      let far = 0;
      const along = points.map((point, k) => {
        const last = points[k - 1];
        if (last) far += Math.hypot(point.x - last.x, point.z - last.z);
        return far;
      });
      return { points, along, length: far };
    });
  }

  /** Metres of her way from one place to the next. */
  wayFrom(breath: number): number {
    return this.legs[breath]?.length ?? 0;
  }

  /** Where she is so many seconds into her round, or into any later one. */
  at(seconds: number): Swimming {
    const { breaths, up, under, rises, sinks } = this.rules;
    const now = ((seconds % this.seconds) + this.seconds) % this.seconds;
    const breath = Math.min(breaths.length - 1, Math.floor(now / this.each));
    const into = now - breath * this.each;
    if (into < up) {
      const { x = 0, z = 0, facing = 0 } = breaths[breath] ?? {};
      const at = { x, z, facing: oneTurn((facing * Math.PI) / 180), breath };
      if (into < rises) {
        const sunk = 1 - smooth(into / rises);
        return { ...at, phase: 'rising', into, left: rises - into, sunk };
      }
      const shuts = up - sinks;
      if (into < shuts)
        return { ...at, phase: 'up', into: into - rises, left: shuts - into, sunk: 0 };
      const sunk = smooth((into - shuts) / sinks);
      return { ...at, phase: 'sinking', into: into - shuts, left: up - into, sunk };
    }
    const swum = into - up;
    return {
      ...this.way(breath, swum / under),
      phase: 'under',
      breath,
      into: swum,
      left: under - swum,
      sunk: 1,
    };
  }

  /** The place she breathes at next, or now, and the seconds until she is open there: 0 while she is. */
  next(seconds: number): { breath: number; opens: number } {
    const { breaths, rises } = this.rules;
    const { phase, breath, left } = this.at(seconds);
    if (phase === 'up') return { breath, opens: 0 };
    if (phase === 'rising') return { breath, opens: left };
    const later = (breath + 1) % breaths.length;
    return { breath: later, opens: left + rises + (phase === 'sinking' ? this.rules.under : 0) };
  }

  /** The seconds into the round at which she opens at a place, for tests and for looking at her. */
  opensAt(breath: number): number {
    return breath * this.each + this.rules.rises;
  }

  /** So far along her way from a place to the next, from 0 to 1. She turns out of one and into the other. */
  private way(breath: number, share: number): Pose {
    const leg = this.legs[breath];
    const { breaths } = this.rules;
    if (!leg) return { x: 0, z: 0, facing: 0 };
    const far = share * leg.length;
    const at = spotOf(leg, far);
    const back = spotOf(leg, far - LOOKS);
    const on = spotOf(leg, far + LOOKS);
    const heading = Math.atan2(on.x - back.x, on.z - back.z);
    // She comes to the next place looking where she will go on to from there.
    const last = Math.max(0, (far - (leg.length - LOOKS * 3)) / (LOOKS * 3));
    const next = ((breaths[(breath + 1) % breaths.length]?.facing ?? 0) * Math.PI) / 180;
    return { ...at, facing: oneTurn(heading + oneTurn(next - heading) * smooth(last)) };
  }
}

function spotOf({ points, along, length }: Leg, metres: number): Spot {
  const far = Math.min(length, Math.max(0, metres));
  let i = 0;
  while (i < points.length - 2 && (along[i + 1] ?? length) < far) i++;
  const from = points[i] ?? { x: 0, z: 0 };
  const to = points[i + 1] ?? from;
  const start = along[i] ?? 0;
  const end = along[i + 1] ?? length;
  const share = end > start ? (far - start) / (end - start) : 0;
  return { x: from.x + (to.x - from.x) * share, z: from.z + (to.z - from.z) * share };
}

/** Seconds into her round at a moment, in milliseconds since 1970: the same everywhere. */
export function swallowSeconds(rules: SwallowRules, now: number): number {
  return (now / 1000) % ((rules.up + rules.under) * rules.breaths.length);
}

/** Which sea she would swallow some of at a spot, by its place among `seas`: the nearest she is in reach of, or the open one. */
export function seaPassed({ seas }: SwallowRules, { x, z }: Spot): number {
  let best = 0;
  let least = Number.POSITIVE_INFINITY;
  seas.forEach((sea: PassedSea, i) => {
    const away = Math.hypot(sea.x - x, sea.z - z);
    if (i === 0 || away > sea.within || away >= least) return;
    best = i;
    least = away;
  });
  return best;
}

/** Whether a boat lies near enough before her mouth to be swallowed. */
export function atMouth(rules: SwallowRules, her: Pose, boat: Boat, at: Pose): boolean {
  const mouth = toSea(her, rules.mouth.x, rules.mouth.z);
  return Math.hypot(at.x - mouth.x, at.z - mouth.z) <= rules.mouth.reach + boat.length / 2;
}

/** Whether somebody stands at one of the things in her rooms. */
export const atSpot = (thing: { x: number; z: number; reach: number }, who: Spot): boolean =>
  Math.hypot(thing.x - who.x, thing.z - who.z) <= thing.reach;

// ---------------------------------------------------------------- what is said

/**
 * From the browser, one press each:
 *
 * - `in`: from a boat before her mouth: the boat too, for who is at its helm.
 * - `out`: by the curtain, with the boat one came in.
 * - `down`: from her back into the way up. `up`: from there onto her back.
 * - `pepper`: she sneezes, and puts whoever did it out where she is.
 * - `ring`: she swallows some of the sea she is in.
 */
export const SWALLOW_REQUESTS = ['in', 'out', 'down', 'up', 'pepper', 'ring'] as const;
export interface SwallowRequest {
  type: (typeof SWALLOW_REQUESTS)[number];
}

/**
 * `away`: not where that is done. `shut`: she is under, or on her way.
 * `busy`: they are in the middle of something. `crew`: somebody with them is.
 * `rests`: she is still at the last mouthful. `helm`: it is for whoever steers.
 * `boat`: their boat did not come in with them.
 */
export type SwallowProblem = 'away' | 'shut' | 'busy' | 'crew' | 'rests' | 'helm' | 'boat';

export type SwallowMessage =
  | { type: 'refused'; problem: SwallowProblem; left?: number }
  /** She shuts in so many seconds. */
  | { type: 'warns'; left: number }
  /** One came in by the mouth, or was taken in off her back as she went under. */
  | { type: 'in'; by: 'mouth' | 'hatch' | 'dive' }
  /** The pepper is in: she sneezes in so many seconds. */
  | { type: 'pepper'; left: number }
  /** It would have been now, but they have something on the line. */
  | { type: 'waits' }
  /** One is out: by a sneeze, with the boat or without, or by the curtain. */
  | { type: 'out'; by: 'sneeze' | 'mouth' | 'hatch'; boat: boolean }
  /** She has swallowed some of a sea, by its place among `seas`, and it lasts so many seconds. */
  | { type: 'mouthful'; sea: number; left: number };

export function readSwallowRequest(value: unknown): SwallowRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type } = value as Record<string, unknown>;
  const known = SWALLOW_REQUESTS.find((one) => one === type);
  return known && { type: known };
}
