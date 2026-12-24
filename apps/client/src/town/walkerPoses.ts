import type { WalkerStand } from '@fishly/shared';
import { STRIDE_METRES, walkPose } from '../character/animations';
import { type Pose, poseOf } from '../character/pose';

/** How somebody who goes about their day holds themselves, by what they are at. Plain functions of time, as all animation is. */

/** What is held before the chest in both arms. The rest is in the right hand, or on the ground before them. */
const IN_ARMS: readonly string[] = ['crate', 'tray', 'basket'];
export const isInArms = (thing: string | undefined): boolean =>
  thing !== undefined && IN_ARMS.includes(thing);

/** Both arms out in front, bent up. */
const HOLDS = {
  armLSwing: 0.6,
  armRSwing: 0.6,
  armLElbow: 0.95,
  armRElbow: 0.95,
  armLOut: 0,
  armROut: 0,
} as const;
/** Both hands up on the ends of a yoke that lies across the shoulders. */
const YOKED = {
  armLSwing: 0.35,
  armRSwing: 0.35,
  armLElbow: 1.9,
  armRElbow: 1.9,
  armLOut: 0.75,
  armROut: 0.75,
} as const;
/** How far below a standing hip somebody sits on a box, in metres. */
const SITS = -0.25;
const SEATED = {
  bob: SITS,
  legLSwing: 1.45,
  legRSwing: 1.45,
  legLKnee: 1.4,
  legRKnee: 1.4,
} as const;
const TURN = Math.PI * 2;

const wave = (seconds: number, takes: number): number => Math.sin((seconds / takes) * TURN);
const bump = (t: number): number => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);

/** `offset` has two who do the same thing not do it in step. */
export function walkerPose(
  { doing, since, gone, with: thing }: Pick<WalkerStand, 'doing' | 'since' | 'gone' | 'with'>,
  size: number,
  offset: number,
): Pose {
  const held = isInArms(thing) ? HOLDS : thing === 'yoke' ? YOKED : {};
  const breath = wave(since + offset, 3.6);
  switch (doing) {
    case 'walk': {
      const pose = walkPose(gone / (STRIDE_METRES * size));
      // Nobody of these carries a rod before them, as the players' walk has it.
      const arm = thing
        ? { armRSwing: 0.35, armRElbow: 0.9 }
        : { armRSwing: -pose.armLSwing, armRElbow: 0.3 };
      return { ...pose, ...arm, ...held };
    }
    case 'sweep': {
      const stroke = wave(since + offset, 1.5);
      return poseOf({
        lean: 0.2,
        twist: stroke * 0.32,
        headPitch: 0.35,
        armRSwing: 0.62 + stroke * 0.12,
        armRElbow: 0.42,
        armLSwing: 0.85 + stroke * 0.12,
        armLElbow: 0.75,
        armLOut: -0.18,
        legLSwing: 0.16,
        legRSwing: -0.16,
      });
    }
    case 'hang': {
      // Down into the basket for one, up on to the line with it, and a peg.
      const t = ((since + offset) % 3.6) / 3.6;
      const down = bump(t / 0.36);
      const up = t > 0.36 ? bump((t - 0.36) / 0.64) ** 0.5 : 0;
      return poseOf({
        lean: down * 0.95 - up * 0.08,
        bob: -down * 0.05,
        headPitch: down * 0.2 - up * 0.3,
        armLSwing: 0.5 + up * 2.1,
        armRSwing: 0.5 + up * 2.2,
        armLElbow: 0.35 - up * 0.1,
        armRElbow: 0.35 - up * 0.1,
        legLKnee: down * 0.2,
        legRKnee: down * 0.2,
      });
    }
    case 'mend': {
      const pull = wave(since + offset, 2.2);
      return poseOf({
        bob: SITS,
        lean: 0.16,
        legLSwing: 1.45,
        legRSwing: 1.45,
        legLKnee: 1.4,
        legRKnee: 1.4,
        headPitch: 0.42 + breath * 0.03,
        armLSwing: 0.72,
        armLElbow: 0.85,
        armRSwing: 0.72 + pull * 0.22,
        armRElbow: 0.9 + Math.max(0, pull) * 0.6,
      });
    }
    case 'play': {
      // Reaches over for a piece, thinks better of it, and slides it after all.
      const t = ((since + offset) % 9) / 9;
      const reach = bump((t - 0.55) / 0.4);
      return poseOf({
        ...SEATED,
        lean: 0.14 + reach * 0.16,
        headPitch: 0.34 + breath * 0.03,
        headYaw: t < 0.5 ? wave(t, 0.5) * 0.18 : 0,
        // His chin is in his other hand.
        armLSwing: 0.95,
        armLElbow: 2.05,
        armRSwing: 0.6 + reach * 0.6,
        armRElbow: 1.1 - reach * 0.75,
      });
    }
    case 'sit':
      return poseOf({
        ...SEATED,
        lean: 0.02 + breath * 0.012,
        headPitch: 0.1 + breath * 0.02,
        headYaw: wave(since + offset, 13) * 0.35,
        // His hands are folded over his middle.
        armLSwing: 0.35,
        armRSwing: 0.35,
        armLElbow: 1.25,
        armRElbow: 1.25,
        armLOut: -0.12,
        armROut: -0.12,
      });
    case 'nod':
      return poseOf({ headPitch: nod(since - 0.3), bob: breath * 0.01, ...held });
    case 'fish':
      return poseOf({
        bob: breath * 0.01,
        lean: 0.04,
        armRSwing: 0.75 + breath * 0.015,
        armRElbow: 0.7,
        armLSwing: 0.55,
        armLElbow: 0.95,
        legLSwing: 0.1,
        legRSwing: -0.08,
        // It is late.
        headPitch: 0.1 + Math.max(0, wave(since + offset, 21)) * 0.3,
      });
    case 'offer':
      return poseOf({
        ...HOLDS,
        lean: 0.1 + bump(since / 1.2) * 0.14,
        armLSwing: 0.8,
        armRSwing: 0.8,
        headYaw: wave(since, 6) * 0.3,
      });
    case 'hop': {
      const jump = Math.abs(Math.sin(since * TURN * 0.9));
      return poseOf({
        bob: jump * 0.24,
        armLSwing: 2.5,
        armRSwing: 2.5,
        armLOut: 0.4 + jump * 0.3,
        armROut: 0.4 + jump * 0.3,
        legLKnee: (1 - jump) * 0.35,
        legRKnee: (1 - jump) * 0.35,
        headPitch: -0.2,
      });
    }
    case 'lift': {
      const down = bump(since / 3);
      return poseOf({
        ...HOLDS,
        lean: down * 0.95,
        bob: -down * 0.14,
        armLSwing: 0.5 + down * 0.3,
        armRSwing: 0.5 + down * 0.3,
        legLSwing: down * 0.55,
        legRSwing: down * 0.55,
        legLKnee: down * 0.95,
        legRKnee: down * 0.95,
        ...held,
      });
    }
    default:
      return poseOf({
        bob: breath * 0.012,
        headPitch: breath * 0.02,
        headYaw: doing === 'look' ? wave(since + offset, 7.5) * 0.7 : 0,
        armLOut: 0.09,
        armROut: 0.09,
        armLElbow: 0.12,
        armRElbow: thing ? 0.9 : 0.12,
        armRSwing: thing ? 0.35 : 0,
        ...held,
      });
  }
}

/** Seconds a nod takes, and how deep it goes, in radians. */
const NOD = { takes: 0.9, by: 0.34 } as const;
/** How far a head is down in a nod that began so many seconds ago. */
export const nod = (ago: number): number => bump(ago / NOD.takes) * NOD.by;
