import type { BeastKindId } from '@fishly/content';

/**
 * Where the parts of a great beast hang, for each kind, at size 1 and standing:
 * the parts themselves are in `tools/models/place_old_daylight_beasts.py`. And the
 * few sums that move them, kept apart from the drawing so that they can be tested.
 */

/** Height and metres ahead of the middle of the body. */
type Spot = readonly [y: number, z: number];

export interface BodyPlan {
  /** Where its neck begins, in how many links it goes to its head, and how thick the first and the last are. */
  neck?: { from: Spot; links: number; thick: readonly [number, number] };
  /** Where the head hangs of one whose head does not carry anybody. */
  face?: Spot;
  tail?: {
    from: Spot;
    links: number;
    long: number;
    thick: readonly [number, number];
    drops: number;
  };
  legs: { hip: number; side: number; front: number; hind: number; thigh: number; shin: number };
  /** Metres it goes on in one whole turn of its legs, and how high a foot comes up. */
  stride: number;
  steps: number;
  club?: true;
  /** Where its wings begin: height, metres aside and ahead. */
  wing?: readonly [y: number, x: number, z: number];
}

export const BODIES: Readonly<Record<BeastKindId, BodyPlan>> = {
  longneck: {
    neck: { from: [4.6, 4.2], links: 6, thick: [1.35, 1] },
    tail: { from: [4.2, -4.2], links: 6, long: 8.6, thick: [1.3, 0.2], drops: 2.4 },
    legs: { hip: 3.3, side: 1.25, front: 2.4, hind: -2.5, thigh: 1.75, shin: 1.7 },
    stride: 5.2,
    steps: 0.7,
  },
  crested: {
    neck: { from: [3.2, 2.6], links: 4, thick: [1, 0.75] },
    tail: { from: [2.95, -2.7], links: 4, long: 4.6, thick: [0.95, 0.2], drops: 1 },
    legs: { hip: 2.45, side: 0.85, front: 1.5, hind: -1.5, thigh: 1.3, shin: 1.3 },
    stride: 3.8,
    steps: 0.5,
  },
  plated: {
    neck: { from: [2.05, 3], links: 3, thick: [1.1, 0.85] },
    tail: { from: [1.9, -3.2], links: 4, long: 4.4, thick: [0.95, 0.2], drops: 0.9 },
    legs: { hip: 1.62, side: 0.95, front: 1.8, hind: -1.8, thigh: 0.85, shin: 0.85 },
    stride: 2.9,
    steps: 0.36,
  },
  sailed: {
    neck: { from: [1.95, 3.1], links: 3, thick: [1.1, 0.9] },
    tail: { from: [1.7, -3.2], links: 4, long: 4.6, thick: [0.9, 0.16], drops: 0.9 },
    legs: { hip: 1.38, side: 0.95, front: 1.9, hind: -1.9, thigh: 0.72, shin: 0.72 },
    stride: 2.6,
    steps: 0.3,
  },
  horned: {
    face: [2.5, 3.35],
    tail: { from: [2.3, -3.1], links: 4, long: 3.4, thick: [0.95, 0.2], drops: 1 },
    legs: { hip: 2.12, side: 1.1, front: 1.9, hind: -1.9, thigh: 1.1, shin: 1.1 },
    stride: 3.3,
    steps: 0.42,
  },
  armoured: {
    face: [1.5, 3.5],
    tail: { from: [1.45, -3.4], links: 4, long: 3.6, thick: [0.95, 0.4], drops: 0.3 },
    legs: { hip: 1.44, side: 1.5, front: 2, hind: -2, thigh: 0.75, shin: 0.75 },
    stride: 2.6,
    steps: 0.28,
    club: true,
  },
  flyer: {
    face: [2.5, 2.6],
    legs: { hip: 1.2, side: 0.5, front: 0.25, hind: -0.35, thigh: 0.62, shin: 0.62 },
    stride: 1.8,
    steps: 0.2,
    wing: [2, 0.8, 0.5],
  },
};

/** The order in which four feet come down: left front, right front, left hind, right hind. */
const AFTER = [0.25, 0.75, 0, 0.5] as const;
/** The share of a turn that a foot stays on the ground. */
const STANDS = 0.72;

/** Where a foot is in its walk: metres ahead of under its hip, and off the ground, at size 1. */
export function footAt(
  { stride, steps }: Pick<BodyPlan, 'stride' | 'steps'>,
  gone: number,
  leg: number,
): { ahead: number; up: number; down: boolean } {
  const turn = (((gone / stride + (AFTER[leg] ?? 0)) % 1) + 1) % 1;
  // While it is down the ground takes it back as fast as the body goes on.
  const half = (stride * STANDS) / 2;
  if (turn < STANDS) return { ahead: half - turn * stride, up: 0, down: true };
  const t = (turn - STANDS) / (1 - STANDS);
  return {
    ahead: -half + half * 2 * t * t * (3 - 2 * t),
    up: Math.sin(Math.PI * t) * steps,
    down: false,
  };
}

/**
 * How a leg of two halves bends so that its foot is `down` under its hip and
 * `ahead` of it: how far thigh and shin are turned, in radians, where 0 hangs
 * straight down and more swings the foot back. `knee` is 1 for one that bends
 * forward and -1 for one that bends back.
 */
export function bend(
  thigh: number,
  shin: number,
  down: number,
  ahead: number,
  knee: 1 | -1,
): { thigh: number; shin: number } {
  const most = (thigh + shin) * 0.999;
  const least = Math.abs(thigh - shin) + 0.05;
  const reach = Math.max(least, Math.min(most, Math.hypot(down, ahead)));
  const to = Math.atan2(-ahead, down);
  const angle = (a: number, b: number, c: number): number =>
    Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b))));
  const upper = to - knee * angle(thigh, reach, shin);
  const lower = to + knee * angle(shin, reach, thigh);
  return { thigh: upper, shin: lower };
}
