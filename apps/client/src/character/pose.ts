/**
 * A pose is one number per joint movement. Angles are in radians and zero
 * means standing straight with arms hanging.
 */
export const POSE_KEYS = [
  /** Whole body up or down, in metres. */
  'bob',
  /** Whole body to its own left (positive) or right, in metres. */
  'sway',
  /** Whole body turning on the spot. */
  'turn',
  /** Upper body tipping forward (positive) or back. */
  'lean',
  /** Upper body turning; positive brings the right shoulder forward. */
  'twist',
  /** Head nodding down (positive) or up. */
  'headPitch',
  'headYaw',
  /** Arm swinging forward (positive) or back. Half a turn is straight up. */
  'armLSwing',
  /** Arm lifting out to the side. */
  'armLOut',
  /** Elbow bending. */
  'armLElbow',
  'armRSwing',
  'armROut',
  'armRElbow',
  /** Leg swinging forward (positive) or back. */
  'legLSwing',
  /** Knee bending. */
  'legLKnee',
  'legRSwing',
  'legRKnee',
  /** Both legs out to the side, and turned in about themselves, as when they are crossed. */
  'legsOut',
  'legsIn',
  /** The whole body from its feet: forward (positive) or on its back, and to its right side. */
  'tip',
  'roll',
  /** Rod tipping up (positive) or down in the hand. */
  'rodTilt',
] as const;

export type PoseKey = (typeof POSE_KEYS)[number];
export type Pose = Record<PoseKey, number>;

/** Standing straight, arms hanging. */
export function restPose(): Pose {
  const pose = {} as Pose;
  for (const key of POSE_KEYS) pose[key] = 0;
  return pose;
}

/** A pose with some joints set and the rest at rest. */
export function poseOf(parts: Partial<Pose>): Pose {
  return { ...restPose(), ...parts };
}

/** Mixes two poses. `amount` 0 gives `from`, 1 gives `to`. */
export function blendPose(from: Pose, to: Pose, amount: number, out: Pose = restPose()): Pose {
  for (const key of POSE_KEYS) out[key] = from[key] + (to[key] - from[key]) * amount;
  return out;
}

export function copyPose(from: Pose, to: Pose): Pose {
  for (const key of POSE_KEYS) to[key] = from[key];
  return to;
}
