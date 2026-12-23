/**
 * How the Dawdler walks, in a few poses, as pixel art is animated: a stride is
 * cut into eight, and nothing moves between one pose and the next but the
 * ground under it. All of it follows from how far through a stride it is, so
 * its feet come down in time with the heave of its shell.
 */

/** Poses to a stride. */
export const POSES = 8;
/** Of those, how many a foot is down for. */
const DOWN = 5;
/** How far a leg swings each way about its hip, and how high it lifts, in radians. */
const SWING = 0.2;
const LIFT = 0.3;
/** One pixel of the picture, in metres. */
const PIXEL = 1 / 16;
/** How high the shell rides in each pose, in pixels: it heaves up, and settles. */
const HEAVE = [0, 1, 2, 2, 1, 1, 0, 0] as const;

export interface LegPose {
  /** Forward is above 0. */
  swing: number;
  lift: number;
  down: boolean;
}

/** Which pose of a stride it is in. */
export const poseOf = (stride: number): number => Math.floor(stride * POSES) % POSES;

/** How a leg stands in a pose. The front one on one side goes with the back one on the other. */
export function legPose(pose: number, leg: number): LegPose {
  const half = leg === 0 || leg === 3 ? 0 : POSES / 2;
  const step = (pose + half) % POSES;
  if (step < DOWN) return { swing: SWING * (1 - (2 * step) / (DOWN - 1)), lift: 0, down: true };
  const up = (step - DOWN + 1) / (POSES - DOWN + 1);
  return { swing: SWING * (2 * up - 1), lift: up > 0.6 ? LIFT * 0.6 : LIFT, down: false };
}

/** How high its shell rides, in metres. */
export const heaveOf = (pose: number): number => (HEAVE[pose] ?? 0) * PIXEL;

/** How wide a claw stands open, in steps from 0, shut, to 1, a moment into a snap. */
export function snapOpen(age: number): number {
  if (age < 0 || age > 1.1) return 0;
  if (age < 0.25) return 0.5;
  if (age < 0.8) return 1;
  return age < 0.9 ? 0.5 : 0;
}

/** How far an eye's lid is down, 0 open to 2 shut, a moment into a blink. */
export function lidOf(age: number, sleepy: boolean): 0 | 1 | 2 {
  const rests = sleepy ? 1 : 0;
  if (age < 0 || age > 0.36) return rests;
  if (age < 0.09 || age > 0.27) return 1;
  return 2;
}
