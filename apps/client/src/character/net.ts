import type { Pose } from './pose';

/** Seconds a net takes to go round and come back to rest. */
export const NET_SECONDS = 0.46;
/** The share of that in which it is drawn back, and by which it is all the way round. */
const DRAWN = 0.12;
const ROUND = 0.55;

const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};
const mix = (from: number, to: number, t: number): number => from + (to - from) * t;

/**
 * Lays the swing of a hand net over a pose, from right to left and level, so
 * that a player may go on walking under it. `t` is from 0 to 1.
 */
export function swingOver(pose: Pose, t: number): void {
  const back = smooth(t / DRAWN);
  // Quick off the mark, and slow to stop.
  const round = 1 - (1 - Math.min(1, Math.max(0, (t - DRAWN) / (ROUND - DRAWN)))) ** 3;
  const rest = smooth((t - 0.72) / 0.28);
  const weight = back * (1 - rest);
  const swing = 1.25;
  const elbow = 0.2;
  const set = (key: keyof Pose, to: number): void => {
    pose[key] = mix(pose[key], to, weight);
  };
  set('twist', mix(-0.75, 0.95, round));
  set('armRSwing', swing);
  set('armROut', mix(0.7, -0.45, round));
  set('armRElbow', elbow);
  // Level with the ground, whatever the arm does.
  set('rodTilt', -(swing + elbow));
  set('armLOut', mix(0.2, 0.7, round));
  set('lean', 0.14);
  set('headYaw', mix(0.3, -0.35, round));
}
