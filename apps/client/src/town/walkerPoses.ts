import type { WalkerStand } from '@fishly/shared';
import { STRIDE_METRES, walkPose } from '../character/animations';
import { type Pose, poseOf } from '../character/pose';

/** How somebody who goes about their day holds themselves, by what they are at. Plain functions of time, as all animation is. */

/** What is held before the chest in both arms. The rest is in the right hand, or on the ground before them. */
const IN_ARMS: readonly string[] = ['crate', 'tray', 'basket', 'reeds', 'stones'];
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
/** A hand up on what lies along the right shoulder. */
const SHOULDERED = { armRSwing: 0.85, armRElbow: 1.95, armROut: 0.1 } as const;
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

const heldAs = (thing: string | undefined): Partial<Pose> => {
  if (isInArms(thing)) return HOLDS;
  if (thing === 'yoke') return YOKED;
  return thing === 'ladder' ? SHOULDERED : {};
};
/** Metres somebody goes on their one skate from push to push. */
const GLIDE = 3.4;

/** `offset` has two who do the same thing not do it in step. */
export function walkerPose(
  { doing, since, gone, with: thing }: Pick<WalkerStand, 'doing' | 'since' | 'gone' | 'with'>,
  size: number,
  offset: number,
  /** Whether they are on skates, and how many seconds ago the sleeper of the caldera began to breathe in. */
  { glides = false, breath: drawn = 1 }: { glides?: boolean; breath?: number } = {},
): Pose {
  const held = heldAs(thing);
  const breath = wave(since + offset, 3.6);
  switch (doing) {
    case 'walk': {
      if (glides) {
        // Pushes with the boot, and then holds it up behind for as long as it lasts.
        const t = (gone % GLIDE) / GLIDE;
        const push = bump(t / 0.3);
        const lifts = Math.min(1, Math.max(0, (t - 0.25) / 0.15));
        return poseOf({
          lean: 0.22 + push * 0.1,
          bob: -0.05 - push * 0.05,
          legLSwing: 0.22,
          legLKnee: 0.4,
          legRSwing: push * 0.35 - lifts * 0.75,
          legRKnee: 0.25 + lifts * 0.6,
          armLSwing: push * 0.6,
          armRSwing: -push * 0.4,
          armLOut: 0.5 + lifts * 0.55,
          armROut: 0.5 + lifts * 0.55,
          headPitch: -0.1,
        });
      }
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
    case 'breath': {
      // All ready for it, and up the moment he draws it in.
      const jump = bump((drawn - (offset % 1) * 0.5) / 0.65);
      const ready = drawn > 7 ? (drawn - 7) / 2 : 0;
      return poseOf({
        bob: jump * 0.42 - ready * 0.09,
        armLSwing: jump * 2.4 - ready * 0.5,
        armRSwing: jump * 2.4 - ready * 0.5,
        armLOut: 0.15 + jump * 0.4,
        armROut: 0.15 + jump * 0.4,
        legLSwing: ready * 0.4,
        legRSwing: ready * 0.4,
        legLKnee: ready * 0.75,
        legRKnee: ready * 0.75,
        lean: ready * 0.25,
      });
    }
    case 'ears':
      // A finger in each, on top of what is in them already.
      return poseOf({
        bob: breath * 0.01,
        lean: 0.06,
        headPitch: 0.12,
        headYaw: wave(since + offset, 5) * 0.22,
        armLSwing: 1.55,
        armRSwing: 1.55,
        armLElbow: 2.1,
        armRElbow: 2.1,
        armLOut: 0.35,
        armROut: 0.35,
      });
    case 'pole': {
      const push = (1 + wave(since + offset, 3.2)) / 2;
      return poseOf({
        lean: 0.08 + push * 0.2,
        armRSwing: 1.15 - push * 0.35,
        armRElbow: 0.75 - push * 0.3,
        armLSwing: 0.95 - push * 0.35,
        armLElbow: 0.95 - push * 0.3,
        armLOut: -0.25,
        legLSwing: 0.22,
        legRSwing: -0.22,
        headPitch: -0.05,
      });
    }
    case 'light':
      return poseOf({
        bob: breath * 0.01,
        armRSwing: 1.5 + breath * 0.05,
        armRElbow: 0.35,
        armLOut: 0.09,
        armLElbow: 0.12,
        headPitch: -0.28,
      });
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
