import { blendPose, type Pose, poseOf } from './pose';

/**
 * Every animation is a plain function from time to a pose. Nothing here
 * remembers anything, so the same input always gives the same pose.
 */

const TURN = Math.PI * 2;

/** Ground covered by one full walk cycle: a left step and a right step. */
export const STRIDE_METRES = 1.5;
/** How long a cast takes from start to the rod settling. */
export const CAST_SECONDS = 0.95;
/** The point in a cast, 0 to 1, when the line leaves the rod. */
export const CAST_RELEASE = 0.5;
/** The point in a cast when the rod is furthest back. A charging cast waits here. */
export const WIND_UP_ENDS = 0.38;

/** The right arm carrying the rod upright. */
const CARRY = { armRSwing: 0.25, armRElbow: 1.0, armROut: 0.08, rodTilt: 0.1 } as const;

function smooth(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** Standing still, breathing. */
export function idlePose(seconds: number): Pose {
  const breath = Math.sin(seconds * 1.7);
  return poseOf({
    ...CARRY,
    bob: breath * 0.012,
    headPitch: breath * 0.02,
    armLOut: 0.1 + breath * 0.02,
    armLElbow: 0.12,
    armRSwing: CARRY.armRSwing + breath * 0.02,
  });
}

/** Walking. `phase` counts walk cycles: 0 to 1 is one left step and one right step. */
export function walkPose(phase: number): Pose {
  const angle = phase * TURN;
  const swing = Math.sin(angle);
  const forward = Math.cos(angle);
  return poseOf({
    ...CARRY,
    // The body is highest as one leg passes under it, lowest with legs apart.
    bob: Math.cos(angle * 2) * 0.022,
    lean: 0.07,
    twist: swing * 0.08,
    legLSwing: swing * 0.6,
    legRSwing: -swing * 0.6,
    // A knee bends while its leg travels forward, to lift the foot.
    legLKnee: Math.max(0, forward) * 0.85,
    legRKnee: Math.max(0, -forward) * 0.85,
    // Each arm swings against the leg on its side.
    armLSwing: -swing * 0.5,
    armLElbow: 0.3,
    armLOut: 0.08,
    armRSwing: CARRY.armRSwing + swing * 0.12,
  });
}

/** Holding the rod out over the water, waiting. */
export function fishingPose(seconds: number, reeling = false): Pose {
  const breath = Math.sin(seconds * 1.4);
  const crank = reeling ? Math.sin(seconds * 16) : 0;
  return poseOf({
    bob: breath * 0.01,
    lean: 0.04,
    armRSwing: 0.75 + breath * 0.015,
    armRElbow: 0.7,
    armROut: 0.05,
    rodTilt: -0.85 + (reeling ? 0.12 : 0),
    // The left hand rests by the reel, and turns it when reeling in.
    armLSwing: 0.55 + crank * 0.1,
    armLElbow: 0.95 + crank * 0.12,
    legLSwing: 0.12,
    legRSwing: -0.1,
    headPitch: 0.06,
  });
}

const WIND_UP = poseOf({
  armRSwing: 2.9,
  armRElbow: 0.7,
  rodTilt: 0.2,
  lean: -0.14,
  twist: -0.25,
  armLSwing: 0.5,
  armLElbow: 0.3,
  legLSwing: 0.2,
  legRSwing: -0.15,
  headPitch: -0.1,
});

const FOLLOW_THROUGH = poseOf({
  armRSwing: 1.35,
  armRElbow: 0.15,
  rodTilt: -0.75,
  lean: 0.2,
  twist: 0.2,
  armLSwing: -0.3,
  armLElbow: 0.2,
  legLSwing: 0.3,
  legLKnee: 0.25,
  legRSwing: -0.3,
  bob: -0.03,
});

/**
 * A cast: draw the rod back over the shoulder, whip it forward, then settle
 * into the waiting pose. `progress` runs 0 to 1.
 */
export function castPose(progress: number): Pose {
  const start = idlePose(0);
  const settled = fishingPose(0);
  const windUpEnds = WIND_UP_ENDS;
  const whipEnds = 0.56;
  if (progress <= windUpEnds) {
    return blendPose(start, WIND_UP, smooth(progress / windUpEnds));
  }
  if (progress <= whipEnds) {
    // The whip is the fast part, so it speeds up rather than easing in.
    const t = (progress - windUpEnds) / (whipEnds - windUpEnds);
    return blendPose(WIND_UP, FOLLOW_THROUGH, t * t);
  }
  return blendPose(FOLLOW_THROUGH, settled, smooth((progress - whipEnds) / (1 - whipEnds)));
}
