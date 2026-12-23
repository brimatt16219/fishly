import type { Boat, CarrierRules, Corner, DawdlerRules } from '@fishly/content';
import { deckHeight, oneTurn, type Pose, toBoat, toSea } from './sail.ts';
import { inside } from './walk.ts';

/**
 * The Dawdler, a place that walks: where it is at a moment, how boats lie
 * beside it, and which water is whose round it. Page, room and every server
 * work it out by these from the time alone. Players on it are placed as they
 * are on a boat's deck (`sail.ts`), by its id in place of an owner's.
 */

interface Spot {
  x: number;
  z: number;
}

/** Pieces that each side of the round is cut into. */
const PIECES = 48;
/** How far ahead and behind the way it faces is taken from, in metres, so that it turns as slowly as it walks. */
const LOOKS = 7;

/** Where it is, and how far through a stride, from 0 to 1. */
export interface Walking extends Pose {
  stride: number;
  /** Strides since the round began, whole ones. */
  strides: number;
}

/** The smooth line through its corners, measured, so that it can be walked at an even pace. */
export class DawdlerRound {
  /** Metres once round. */
  readonly length: number;
  /** Seconds once round, and in one stride. */
  readonly seconds: number;
  readonly strideSeconds: number;
  private readonly points: Corner[] = [];
  /** How far along each point is. */
  private readonly along: number[] = [];
  private readonly surge: number;

  constructor({ round, roundSeconds, stride, surge }: DawdlerRules) {
    const at = (i: number): Corner => round[(i + round.length) % round.length] as Corner;
    let far = 0;
    let last: Corner | undefined;
    for (let i = 0; i < round.length; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let k = 0; k < PIECES; k++) {
        const point = curve(a, b, c, d, k / PIECES);
        if (last) far += Math.hypot(point[0] - last[0], point[1] - last[1]);
        this.points.push(point);
        this.along.push(far);
        last = point;
      }
    }
    const [first] = this.points;
    if (!first || !last) throw new Error('The Dawdler has no round');
    this.length = far + Math.hypot(first[0] - last[0], first[1] - last[1]);
    this.seconds = roundSeconds;
    // A whole number of strides, so that it does not stumble where the round begins again.
    this.strideSeconds = roundSeconds / Math.round(this.length / stride);
    this.surge = surge;
  }

  /** Where it is so many seconds into its round, or into any later one. */
  at(seconds: number): Walking {
    const now = ((seconds % this.seconds) + this.seconds) % this.seconds;
    const strides = Math.floor(now / this.strideSeconds);
    const stride = now / this.strideSeconds - strides;
    // It heaves itself along: quick in the middle of a stride, and nearly still at its ends.
    const eased = stride - (Math.sin(stride * Math.PI * 2) * this.surge) / (Math.PI * 2);
    const metres = ((strides + eased) * this.strideSeconds * this.length) / this.seconds;
    const [x, z] = this.spot(metres);
    const [backX, backZ] = this.spot(metres - LOOKS);
    const [onX, onZ] = this.spot(metres + LOOKS);
    return { x, z, facing: Math.atan2(onX - backX, onZ - backZ), stride, strides };
  }

  /** The seconds into the round at which it comes nearest to a spot, for tests and for looking at it. */
  nearest({ x, z }: Spot): number {
    let best = 0;
    let least = Number.POSITIVE_INFINITY;
    this.points.forEach(([atX, atZ], i) => {
      const away = Math.hypot(atX - x, atZ - z);
      if (away >= least) return;
      least = away;
      best = this.along[i] ?? 0;
    });
    return (best / this.length) * this.seconds;
  }

  private spot(metres: number): Corner {
    const far = ((metres % this.length) + this.length) % this.length;
    // The last point no farther along than that, by halves.
    let low = 0;
    let high = this.along.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if ((this.along[middle] ?? 0) <= far) low = middle;
      else high = middle - 1;
    }
    const from = this.points[low] as Corner;
    const to = this.points[(low + 1) % this.points.length] as Corner;
    const start = this.along[low] ?? 0;
    const end = this.along[low + 1] ?? this.length;
    const share = end > start ? (far - start) / (end - start) : 0;
    return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  }
}

/** A point of the smooth line between `b` and `c`, with the corners before and after them. */
function curve(a: Corner, b: Corner, c: Corner, d: Corner, t: number): Corner {
  const one = (i: 0 | 1): number =>
    0.5 *
    (2 * b[i] +
      (c[i] - a[i]) * t +
      (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t +
      (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t);
  return [one(0), one(1)];
}

// ---------------------------------------------------------------- boats beside it

/** The spots along a hull that keep it off things, as `SeaMap` has them. */
function hullOf(boat: Boat): { z: number; r: number }[] {
  const r = boat.beam / 2;
  const reach = Math.max(0, boat.length / 2 - r);
  const count = Math.max(1, Math.ceil((reach * 2) / r));
  return Array.from({ length: count + 1 }, (_, i) => ({ z: -reach + (2 * reach * i) / count, r }));
}

/** How much water is between a hull and a carrier's side, in metres; below nothing where they overlap. */
export function gapBeside(rules: CarrierRules, at: Pose, boat: Boat, boatAt: Pose): number {
  return deepest(rules, at, boat, boatAt).gap;
}

function deepest(
  rules: Pick<CarrierRules, 'girths'>,
  at: Pose,
  boat: Boat,
  boatAt: Pose,
): { gap: number; x: number; z: number } {
  let least = { gap: Number.POSITIVE_INFINITY, x: 0, z: 1 };
  const hull = hullOf(boat).map(({ z, r }) => ({ ...toSea(boatAt, 0, z), r }));
  for (const [gx, gz, radius] of rules.girths) {
    const middle = toSea(at, gx, gz);
    for (const { x, z, r } of hull) {
      const [dx, dz] = [x - middle.x, z - middle.z];
      const far = Math.hypot(dx, dz);
      const gap = far - radius - r;
      if (gap < least.gap) {
        least = { gap, x: far > 0.01 ? dx / far : 1, z: far > 0.01 ? dz / far : 0 };
      }
    }
  }
  return least;
}

/** Farther than this from its middle no boat touches it. */
const REACHES = 26;

/**
 * Where a boat in its way is moved to: straight off its side, whole, so that
 * nobody is run down. Nothing if the boat is clear of it. The room and the
 * page of whoever sails the boat both move it, and by the same amount.
 */
export function nudgedOff(
  rules: Pick<CarrierRules, 'girths'>,
  at: Pose,
  boat: Boat,
  boatAt: Pose,
): Pose | undefined {
  if (Math.hypot(boatAt.x - at.x, boatAt.z - at.z) > REACHES) return undefined;
  let there: Pose | undefined;
  // Pushed off one side of it, a boat may lie against another.
  for (let i = 0; i < 4; i++) {
    const { gap, x, z } = deepest(rules, at, boat, there ?? boatAt);
    if (gap >= -0.001) break;
    const from = there ?? boatAt;
    there = { x: from.x - x * gap, z: from.z - z * gap, facing: from.facing };
  }
  return there;
}

/** Where a boat tied up at a spot lies now, with its bow the way it walks. */
export function hitchedAt(rules: CarrierRules, at: Pose, boat: Boat, spot: number): Pose {
  const { side, out, bow } = rules.hitches[spot % rules.hitches.length] ?? {
    side: 1,
    out: 0,
    bow: 0,
  };
  const [[, , girth = 0] = []] = rules.girths;
  const x = side * (girth + 0.35 + boat.beam / 2 + out);
  return { ...toSea(at, x, bow - boat.length / 2), facing: at.facing };
}

/** The first spot with no boat at it, or with all taken the one that the fewest share. */
export function freeHitch(rules: CarrierRules, taken: readonly number[]): number {
  const counts = rules.hitches.map((_, spot) => taken.filter((one) => one === spot).length);
  return counts.indexOf(Math.min(...counts));
}

/** Whether a player on it stands down by the water, where boats are boarded. */
export function byTheWater(rules: CarrierRules, on: Spot): boolean {
  const height = deckHeight(rules.body, on.x, on.z, 0.3);
  return height !== undefined && height <= rules.ledge + 0.01;
}

// ---------------------------------------------------------------- its waters

/** Where a bobber at a spot in the sea lies: in its pond, in what its feet stir up, on its back, or clear of it. */
export function dawdlerWater(
  rules: DawdlerRules,
  at: Pose,
  { x, z }: Spot,
): 'pond' | 'stirred' | 'back' | undefined {
  if (Math.hypot(x - at.x, z - at.z) > rules.stirs) return undefined;
  const spot = toBoat(at, x, z);
  if (inside(rules.pond.outline, spot.x, spot.z)) return 'pond';
  const over = rules.solid.some(
    ([gx, gz, radius]) => Math.hypot(spot.x - gx, spot.z - gz) < radius,
  );
  return over ? 'back' : 'stirred';
}

/** Moves a spot that is carried along from where its bearer was to where it is. */
export function carriedOn(from: Pose, to: Pose, spot: Spot): Spot {
  const on = toBoat(from, spot.x, spot.z);
  return toSea(to, on.x, on.z);
}

/** Seconds into its round at a moment, in milliseconds since 1970. */
export const dawdlerSeconds = (rules: DawdlerRules, milliseconds: number): number =>
  (milliseconds / 1000) % rules.roundSeconds;

/** Which way a player on it faces over the sea, from the way they face on it. */
export const facingAboard = (at: Pose, facing: number): number => oneTurn(at.facing + facing);
