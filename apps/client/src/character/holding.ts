import type { Pose } from './pose';

/**
 * The ways to hold up a fish (`SOCIAL.fishPoses`, task 5.59): what the arms do, and where the
 * fish is from them. The fish itself is drawn by `fish/HeldFish.ts`.
 */

/** Where the middle of the fish goes: metres over where it is held as ever, or over the feet, and ahead. */
export interface Hold {
  over?: number;
  height?: number;
  ahead: number;
  /** How far it rocks to and fro, in radians, and dips, in metres: a heavy one is heavy. */
  rocks: number;
  dips: number;
}

const HOLDS: Readonly<Record<string, Hold>> = {
  up: { ahead: 0, rocks: 0.25, dips: 0 },
  reach: { over: 0.4, ahead: 0, rocks: 0.5, dips: 0 },
  cradle: { height: 1.05, ahead: 0.42, rocks: 0.12, dips: 0.02 },
  heave: { over: -0.12, ahead: 0, rocks: 0.1, dips: 0.12 },
};

export const holdOf = (pose: string | undefined): Hold | undefined =>
  pose === undefined ? undefined : HOLDS[pose];

const ARMS: Readonly<Record<string, (t: number) => Partial<Pose>>> = {
  up: () => ({ armLSwing: 2.75, armRSwing: 2.75, armLOut: 0.2, armROut: 0.2 }),
  reach: () => ({
    armRSwing: 3,
    armROut: 0.05,
    armRElbow: 0,
    armLSwing: 0.2,
    armLOut: 0.75,
    armLElbow: 1.7,
    headPitch: -0.35,
    legLSwing: 0.15,
    legRSwing: -0.15,
  }),
  cradle: (t) => ({
    armLSwing: 0.95,
    armRSwing: 0.95,
    armLOut: 0.1,
    armROut: 0.1,
    armLElbow: 0.75,
    armRElbow: 0.75,
    headPitch: 0.3,
    lean: -0.06,
    twist: Math.sin(t * 1.4) * 0.14,
  }),
  heave: (t) => {
    const shakes = Math.sin(t * 11) * 0.02;
    return {
      bob: -0.13 + Math.sin(t * 2.4) * 0.03,
      armLSwing: 2.6 + shakes,
      armRSwing: 2.6 - shakes,
      armLOut: 0.3,
      armROut: 0.3,
      armLElbow: 0.5,
      armRElbow: 0.5,
      legsOut: 0.28,
      legLKnee: 0.65,
      legRKnee: 0.65,
      legLSwing: 0.42,
      legRSwing: 0.42,
      headPitch: 0.1,
    };
  },
};

/** Sets the arms of a pose to hold a fish up; whoever sits keeps their legs as they are. */
export function armsHold(pose: string, out: Pose, seconds: number): void {
  const isStanding = out.legLSwing < 1 && out.tip === 0;
  for (const [key, value] of Object.entries(ARMS[pose]?.(seconds) ?? {})) {
    if (isStanding || !(key.startsWith('leg') || key === 'bob')) out[key as keyof Pose] = value;
  }
}
