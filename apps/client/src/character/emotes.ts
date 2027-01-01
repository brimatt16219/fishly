import { idlePose } from './animations';
import { HANG, hangPose, LEAP, leapPose, MORE_EMOTES } from './moreEmotes';
import { type Pose, poseOf } from './pose';

/**
 * What a character does when somebody picks it from the emote tray, as plain
 * functions of the seconds since it began. How long each lasts is game data
 * (`packages/content/src/social.ts`).
 */

const TURN = Math.PI * 2;

function smooth(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** 0 before `from`, 1 after `to`, and smoothly between. */
const rise = (t: number, from: number, to: number): number => smooth((t - from) / (to - from));

/** An angle brought within half a turn of nothing, so that easing out of it never spins. */
const within = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

const EMOTES: Readonly<Record<string, (t: number) => Partial<Pose>>> = {
  ...MORE_EMOTES,
  /** The left arm goes up and the hand swings three times. */
  wave: (t) => ({
    armLOut: 2.75 + Math.sin(t * 9) * 0.28,
    armLElbow: 0.15,
    headYaw: 0.15,
    lean: -0.04,
  }),
  /** Both arms fly up twice, with a small hop each time. */
  cheer: (t) => {
    const beat = Math.abs(Math.sin((t / 1.1) * Math.PI));
    return {
      bob: Math.max(0, beat - 0.35) * 0.3,
      armLSwing: 2.2 + beat * 0.8,
      armRSwing: 2.2 + beat * 0.8,
      armLOut: 0.35,
      armROut: 0.35,
      armLElbow: 0.5 - beat * 0.4,
      armRElbow: 0.5 - beat * 0.4,
      legLKnee: (1 - beat) * 0.35,
      legRKnee: (1 - beat) * 0.35,
      legLSwing: (1 - beat) * 0.2,
      legRSwing: (1 - beat) * 0.2,
      headPitch: -0.2,
    };
  },
  /** The hands meet six times before the chest. */
  clap: (t) => {
    const apart = Math.abs(Math.cos((t / 2.4) * Math.PI * 6));
    return {
      armLSwing: 1.15,
      armRSwing: 1.15,
      armLOut: -0.32 + apart * 0.45,
      armROut: -0.32 + apart * 0.45,
      armLElbow: 0.55,
      armRElbow: 0.55,
      headPitch: 0.05,
    };
  },
  /** The body bends from the hips, waits, and comes up. */
  bow: (t) => {
    const down = rise(t, 0, 0.5) - rise(t, 1.05, 1.6);
    return {
      lean: down * 1.05,
      headPitch: down * 0.35,
      armLSwing: 0.7 * down,
      armLElbow: 1.5 * down,
      armLOut: -0.15 * down,
      armRSwing: 0.25,
      armRElbow: 1 - down * 0.4,
      armROut: 0.08,
      rodTilt: 0.1 + down * 0.9,
    };
  },
  /** The left arm goes straight ahead, with one short jab. */
  point: (t) => ({
    armLSwing: 1.55,
    armLElbow: rise(t, 0.55, 0.7) * 0.7 - rise(t, 0.75, 0.88) * 0.7,
    armLOut: 0.02,
    twist: -0.25,
    lean: 0.06,
    legLSwing: 0.2,
    legRSwing: -0.15,
  }),
  /** The head goes back, the shoulders shake, the left hand is on the belly. */
  laugh: (t) => {
    const shake = Math.sin(t * 26);
    return {
      lean: -0.16 + shake * 0.035,
      headPitch: -0.35 + shake * 0.05,
      bob: shake * 0.012,
      armLSwing: 0.55,
      armLElbow: 1.7,
      armLOut: -0.25,
    };
  },
  /** Two hands held before the chest, which come a good deal farther apart as it goes on. */
  thisbig: (t) => {
    const up = rise(t, 0, 0.3) - rise(t, 2.65, 3);
    const apart = 0.05 + 0.45 * rise(t, 0.5, 0.9) + 0.45 * rise(t, 1.3, 1.7);
    return {
      armLSwing: 1.25 * up,
      armRSwing: 1.25 * up,
      armLOut: apart * up,
      armROut: apart * up,
      armLElbow: 0.35 * up,
      armRElbow: 0.35 * up,
      headPitch: -0.12 * up,
      lean: -0.06 * up * apart,
    };
  },
  /** Both hands out, the shoulders up, the head to one side. */
  shrug: (t) => {
    const up = rise(t, 0, 0.25) - rise(t, 1.15, 1.5);
    return {
      armLOut: 0.35 + up * 0.35,
      armROut: 0.35 + up * 0.35,
      armLSwing: 0.5 * up,
      armRSwing: 0.5 * up,
      armLElbow: 1.3 * up,
      armRElbow: 1.3 * up,
      headYaw: 0.35 * up,
      headPitch: 0.12 * up,
      bob: 0.02 * up,
    };
  },
  /** The arms go up and out, the head back, the back bends; and all of it is let go at once. */
  yawn: (t) => {
    const up = rise(t, 0.1, 1.3) - rise(t, 1.9, 2.6);
    const tremble = Math.sin(t * 24) * 0.03 * rise(t, 1, 1.4) * (1 - rise(t, 1.8, 2));
    return {
      lean: -0.2 * up,
      headPitch: -0.5 * up,
      bob: 0.03 * up,
      armLSwing: 1.5 * up,
      armRSwing: 1.2 * up,
      armLOut: 1.1 * up + tremble,
      armROut: 1.1 * up + tremble,
      armLElbow: 0.9 * up,
      armRElbow: 1.1 * up,
    };
  },
  /** Down into the bilge with the bucket, and over the side with it, twice. */
  bail: (t) => {
    const at = (t / 1.6) % 1;
    const down = Math.sin(Math.min(1, at / 0.45) * Math.PI) ** 2;
    const over = Math.sin(Math.max(0, (at - 0.45) / 0.55) * Math.PI) ** 2;
    return {
      lean: down * 0.7 - over * 0.12,
      twist: -over * 0.7,
      headPitch: down * 0.2,
      bob: -down * 0.12,
      legLKnee: down * 0.6,
      legRKnee: down * 0.6,
      legLSwing: down * 0.3,
      legRSwing: down * 0.3,
      armRSwing: 0.5 + down * 0.3 + over * 1.1,
      armLSwing: 0.5 + down * 0.3 + over * 0.7,
      armLOut: -0.3,
      armRElbow: 0.5 - over * 0.3,
      armLElbow: 0.7,
      rodTilt: -over * 1.9,
    };
  },
  /** The map held out by both ends, looked at, and looked past at where one is. */
  map: (t) => {
    const up = rise(t, 0, 0.35) * (1 - rise(t, 3.6, 4));
    const past = rise(t, 1.5, 1.8) * (1 - rise(t, 2.5, 2.8));
    return {
      armLSwing: 0.75 * up,
      armRSwing: 0.75 * up,
      armLOut: -0.12 * up,
      armROut: -0.12 * up,
      armLElbow: 0.75 * up,
      armRElbow: 0.75 * up,
      headPitch: up * (0.32 - past * 0.42),
      headYaw: past * Math.sin((t - 1.5) * 5) * 0.5,
      twist: Math.sin(t * 2.2) * 0.12 * up,
    };
  },
  /** A mug raised to whoever is there, and then seen to. */
  toast: (t) => {
    const up = rise(t, 0, 0.4) * (1 - rise(t, 1.1, 1.5));
    const drinks = rise(t, 1.2, 1.6) * (1 - rise(t, 2.4, 2.8));
    return {
      armRSwing: 0.4 + up * 1.9 + drinks * 0.9,
      armROut: up * 0.2 - drinks * 0.35,
      armRElbow: 0.9 - up * 0.6 + drinks * 1.1,
      rodTilt: drinks * 0.9,
      headPitch: -up * 0.15 - drinks * 0.3,
      lean: -drinks * 0.1,
      armLSwing: -0.1,
    };
  },
  /** A bell without a clapper, swung six times and then once with all one has. */
  ring: (t) => {
    const up = rise(t, 0, 0.3) * (1 - rise(t, 3.1, 3.4));
    const great = rise(t, 2.3, 2.5) * (1 - rise(t, 2.8, 3.1));
    return {
      armRSwing: up * (1.3 + great * 0.9),
      armROut: up * (0.2 + Math.sin(t * TURN * 3) * 0.22 * (1 - great)),
      armRElbow: up * 0.7 * (1 - great),
      headPitch: -great * 0.25,
      twist: Math.sin(t * TURN * 1.5) * 0.08 * up,
      armLSwing: -0.1,
    };
  },
  /** A fork, struck on the other palm, held up to the ear, and hummed after. */
  hum: (t) => {
    const up = rise(t, 0, 0.35) * (1 - rise(t, 3.2, 3.6));
    const struck = rise(t, 0.45, 0.6) * (1 - rise(t, 0.6, 0.75));
    const held = rise(t, 0.8, 1.2) * (1 - rise(t, 3.0, 3.3));
    return {
      armRSwing: up * (0.9 + held * 1.1 - struck * 0.4),
      armROut: up * held * 0.35,
      armRElbow: up * (0.9 + held * 0.9),
      armLSwing: up * (1 - held) * 0.8,
      armLElbow: up * (1 - held) * 1.1,
      headPitch: -held * 0.12,
      twist: Math.sin(t * TURN * 0.6) * 0.07 * held,
    };
  },
  /** An ear trumpet, its bell let down to the floor, and nothing else moves. */
  listen: (t) => {
    const down = rise(t, 0, 0.7) * (1 - rise(t, 3.8, 4.3));
    // Halfway through, whoever is down there breathes out.
    const heard = rise(t, 2.2, 2.5) * (1 - rise(t, 3.4, 3.8));
    return {
      bob: -0.16 * down,
      headPitch: 0.42 * down - heard * 0.14,
      twist: 0.3 * down,
      armRSwing: down * 0.95,
      armROut: down * 0.12,
      armRElbow: down * 1.5,
      armLSwing: down * 0.55,
      armLElbow: down * (0.7 + heard * 0.7),
      armLOut: heard * 0.25,
    };
  },
  /** A kettle is lifted, tipped twice over the cup in the other hand, and held out. */
  brew: (t) => {
    const up = rise(t, 0, 0.5) - rise(t, 2.9, 3.4);
    const tip = rise(t, 0.6, 1) - rise(t, 1.5, 1.8) + rise(t, 1.9, 2.2) - rise(t, 2.6, 2.9);
    return {
      lean: up * 0.1,
      headPitch: up * 0.22,
      headYaw: up * -0.12,
      armRSwing: up * 1.25 + tip * 0.2,
      armRElbow: 0.3 + up * 0.75 - tip * 0.55,
      armROut: up * -0.1 + tip * 0.16,
      armLSwing: up * 0.8,
      armLElbow: up * 0.95,
      armLOut: up * -0.16,
    };
  },
  /** A can is swung slowly from one side to the other over whoever stands there. */
  sprinkle: (t) => {
    const up = rise(t, 0, 0.5) - rise(t, 3.3, 3.8);
    const over = Math.sin(t * 2.6);
    return {
      lean: up * 0.22,
      twist: up * over * 0.35,
      headPitch: up * 0.3,
      armRSwing: up * 1.35,
      armRElbow: 0.25 + up * 0.2,
      armROut: up * (0.12 + over * 0.12),
      armLSwing: up * -0.3,
      armLOut: up * 0.4,
      legLSwing: up * 0.15,
      legRSwing: up * -0.15,
    };
  },
  /** Down on tiptoe to set a small flag, up to look at it, and down again to set it a hair to the left. */
  mark: (t) => {
    const down = rise(t, 0, 0.6) - rise(t, 1.1, 1.6) + rise(t, 2.3, 2.7) - rise(t, 3.5, 4.2);
    const look = rise(t, 1.4, 1.7) - rise(t, 2.2, 2.5);
    return {
      bob: down * -0.16,
      lean: down * 0.62,
      headPitch: down * 0.2 + look * 0.35,
      headYaw: look * Math.sin(t * 7) * 0.2,
      armRSwing: 0.3 + down * 1.1,
      armRElbow: 0.3 + look * 0.3,
      armLSwing: look * 0.9 - down * 0.4,
      armLElbow: look * 1.9,
      armLOut: down * 0.3,
      legLSwing: down * 0.9,
      legLKnee: down * 1.1,
      legRSwing: down * 0.25,
      legRKnee: down * 1.15,
    };
  },
  /** A step to each side with the hips, the arms up in turn, and a slow turn round. */
  dance: (t) => {
    const step = Math.sin(t * TURN * 0.9);
    const beat = Math.abs(Math.cos(t * TURN * 0.9));
    return {
      turn: within((t / 10) * TURN),
      sway: step * 0.13,
      twist: step * 0.3,
      bob: -0.05 + beat * 0.05,
      armLSwing: 1.4 + step * 1.2,
      armRSwing: 1.4 - step * 1.2,
      armLOut: 0.45,
      armROut: 0.45,
      armLElbow: 0.9,
      armRElbow: 0.9,
      legLSwing: Math.max(0, step) * 0.35,
      legRSwing: Math.max(0, -step) * 0.35,
      legLKnee: Math.max(0, step) * 0.6 + 0.12,
      legRKnee: Math.max(0, -step) * 0.6 + 0.12,
      headYaw: -step * 0.2,
    };
  },
};

/** What a daft drink makes of somebody: no emote, as nobody can choose it from the tray. */
export const STONE = 'stone';

/** Caught in the middle of a grand gesture, and quite still. */
const STATUE: Partial<Pose> = {
  armRSwing: 2.5,
  armROut: 0.35,
  armRElbow: 0.1,
  armLSwing: -0.2,
  armLOut: 0.7,
  armLElbow: 1.5,
  legLSwing: 0.35,
  legLKnee: 0.1,
  headYaw: -0.35,
};

/** Whether there is a pose for an emote. */
export const hasEmote = (id: string): boolean =>
  id === STONE || id === HANG || id === LEAP || Object.hasOwn(EMOTES, id);

/** An emote `t` seconds after it began; `bank` is for the one of gliding. The rod stays in the right hand unless the pose moves it. */
export function emotePose(id: string, t: number, bank = 0): Pose {
  if (id === STONE) return poseOf(STATUE);
  if (id === HANG) return poseOf(hangPose(t, bank));
  if (id === LEAP) return poseOf(leapPose(t));
  const { armRSwing, armRElbow, armROut, rodTilt } = idlePose(t);
  return poseOf({ armRSwing, armRElbow, armROut, rodTilt, ...EMOTES[id]?.(t) });
}

/** From the ground to the hips of somebody sitting on it. */
export const GROUND_HIPS = 0.13;

/**
 * Sits a pose down: the legs and the back change, and the arms go on with
 * whatever they were doing, so that somebody can fish from a seat. On a seat
 * the thighs lie ahead and the shins hang, swinging a little; on the ground
 * the knees are up.
 */
export function sitDown(pose: Pose, seconds: number, onSeat: boolean, armsFree: boolean): Pose {
  const swing = Math.sin(seconds * 1.6);
  const legs = onSeat
    ? {
        legLSwing: 1.5,
        legRSwing: 1.5,
        legLKnee: 1.42 + swing * 0.16,
        legRKnee: 1.42 - swing * 0.16,
      }
    : { legLSwing: 2.05, legRSwing: 1.9, legLKnee: 2.15, legRKnee: 1.9 };
  const seated: Pose = {
    ...pose,
    ...legs,
    bob: 0,
    turn: 0,
    sway: 0,
    lean: onSeat ? 0.02 : -0.12,
  };
  // One hand behind, to lean on.
  if (!onSeat && armsFree)
    Object.assign(seated, { armLSwing: -0.55, armLOut: 0.3, armLElbow: 0.1 });
  return seated;
}
