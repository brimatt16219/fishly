import type { HazardKind } from '@fishly/content';
import type { Pose } from './pose';

/** What has hold of a character, and how plainly, from 1 to 3. */
export interface Ailment {
  kind: HazardKind;
  step: number;
}

/** A pixel of the game, in metres: nothing smaller shows. */
const PIXEL = 1 / 16;

/**
 * Changes a pose for somebody out in the cold, a storm or deep water without
 * the gear for it, more at each step. Their legs go on walking under it, and
 * with `free` hands their arms take part.
 *
 * Cold: arms round themselves, shaking by whole pixels. Storm: bent into the
 * wind with an arm before the face, thrown a step aside now and then. Depth:
 * a hand on the nose, the other arm rowing, head back for the air. Huff: a hand
 * that waves it away from before the nose, and a head that turns aside.
 */
export function ail(pose: Pose, { kind, step }: Ailment, seconds: number, free: boolean): void {
  if (kind === 'cold') {
    const rate = 5 + step * 3;
    pose.sway += (Math.floor(seconds * rate) % 2 === 0 ? 0.5 : -0.5) * PIXEL * Math.min(2, step);
    pose.lean += 0.06 * step;
    pose.headPitch += 0.1 * step;
    if (!free) return;
    const hug = Math.min(1, 0.45 + step * 0.2);
    pose.armLSwing = 0.75 * hug;
    pose.armRSwing = 0.6 * hug;
    pose.armLElbow = 1.9 * hug;
    pose.armRElbow = 1.9 * hug;
    pose.armLOut = -0.25 * hug;
    pose.armROut = -0.25 * hug;
    return;
  }
  if (kind === 'storm') {
    const gust = Math.sin(seconds * 2.1) + 0.6 * Math.sin(seconds * 3.7);
    pose.sway += gust * 0.05 * step;
    pose.lean += 0.12 + 0.09 * step;
    pose.twist += gust * 0.08 * step;
    if (!free) return;
    pose.armLSwing = 1.5;
    pose.armLElbow = 1.5;
    pose.armLOut = -0.2;
    pose.armROut += 0.25 + 0.15 * step;
    return;
  }
  if (kind === 'huff') {
    pose.headPitch += 0.09 * step;
    pose.lean += 0.05 * step;
    pose.sway += Math.sin(seconds * 1.4) * 0.03 * step;
    if (!free) return;
    pose.armRSwing = 1.5;
    pose.armRElbow = 1.5 + Math.sin(seconds * (5 + step * 2)) * 0.45;
    pose.armROut = -0.1;
    pose.armLSwing = 0.3 + 0.1 * step;
    return;
  }
  pose.bob += Math.sin(seconds * 2.4) * 0.03 * step;
  pose.headPitch -= 0.12 * step;
  pose.sway += Math.sin(seconds * 1.7) * 0.02 * step;
  if (!free) return;
  pose.armLSwing = 1.45;
  pose.armLElbow = 1.85;
  pose.armLOut = -0.35;
  pose.armRSwing = 0.6 + Math.sin(seconds * (2 + step)) * 0.7;
  pose.armROut = 0.7;
}
