import type { Pose } from './pose';

/**
 * What is learnt far from home (task 5.59): an emote from each of the big places, one from
 * each of three hunts, and three ways to rest. And how somebody hangs from a glider.
 */

type Moves = Readonly<Record<string, (t: number) => Partial<Pose>>>;

const TURN = Math.PI * 2;

/** 0 before `from`, 1 after `to`, and smoothly between. */
function rise(t: number, from: number, to: number): number {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

/** Up at the beginning, and let go in the last half second of `seconds`. */
const during = (t: number, seconds: number): number =>
  rise(t, 0, 0.35) - rise(t, seconds - 0.45, seconds);

export const MORE_EMOTES: Moves = {
  /** A hand over the eyes, and a slow look from one side to the other, as in mist. */
  peer: (t) => {
    const up = during(t, 3);
    const look = Math.sin((t / 3) * TURN);
    return {
      lean: 0.22 * up,
      armLSwing: 1.75 * up,
      armLOut: 0.25 * up,
      armLElbow: 2 * up,
      headYaw: look * 0.6 * up,
      twist: look * 0.25 * up,
      legLSwing: 0.25 * up,
      legRSwing: -0.2 * up,
    };
  },
  /** Far too warm: one hand fans, the other holds the collar open. */
  fan: (t) => {
    const up = during(t, 3);
    return {
      headPitch: -0.3 * up,
      headYaw: 0.15 * up,
      lean: -0.08 * up,
      armRSwing: 1.35 * up,
      armROut: (0.15 + Math.sin(t * 15) * 0.2) * up,
      armRElbow: 1.7 * up,
      armLSwing: 0.75 * up,
      armLOut: -0.25 * up,
      armLElbow: 1.9 * up,
    };
  },
  /** Arms about oneself, and everything rattles. */
  shiver: (t) => {
    const up = during(t, 2.6);
    const rattle = Math.sin(t * 34) * up;
    return {
      sway: rattle * 0.012,
      twist: rattle * 0.05,
      lean: 0.2 * up,
      headPitch: 0.25 * up,
      bob: -0.05 * up,
      armLSwing: 0.95 * up,
      armRSwing: 0.95 * up,
      armLOut: -0.5 * up,
      armROut: -0.5 * up,
      armLElbow: 1.7 * up,
      armRElbow: 1.7 * up,
      legLKnee: 0.35 * up,
      legRKnee: 0.35 * up,
      legLSwing: 0.18 * up,
      legRSwing: 0.18 * up,
    };
  },
  /** Down at once with both arms over the head, and up again when it was only thunder. */
  duck: (t) => {
    const down = rise(t, 0, 0.3) - rise(t, 1.7, 2.3);
    const looks = rise(t, 1.1, 1.3) - rise(t, 1.6, 1.8);
    return {
      bob: -0.36 * down,
      lean: 0.55 * down,
      headPitch: (0.4 - looks * 0.8) * down,
      armLSwing: 2.5 * down,
      armRSwing: 2.5 * down,
      armLOut: -0.1 * down,
      armROut: -0.1 * down,
      armLElbow: 1.7 * down,
      armRElbow: 1.7 * down,
      legLSwing: 1.25 * down,
      legRSwing: 1.05 * down,
      legLKnee: 1.9 * down,
      legRKnee: 1.9 * down,
    };
  },
  /** Four bars for whoever is below, and the last note shut in one hand. */
  conduct: (t) => {
    const up = during(t, 4);
    const beat = Math.sin(t * TURN * 0.9);
    const ends = rise(t, 3, 3.2);
    return {
      armLSwing: (1.5 + Math.abs(beat) * 0.5) * up,
      armRSwing: (1.5 + Math.abs(beat) * 0.5) * up,
      armLOut: (0.3 + beat * 0.45) * (1 - ends) * up,
      armROut: (0.3 + beat * 0.45) * (1 - ends) * up,
      armLElbow: (0.6 + ends * 0.8) * up,
      armRElbow: (0.6 + ends * 0.8) * up,
      headPitch: (-0.12 + ends * 0.3) * up,
      sway: beat * 0.03 * up,
      twist: beat * 0.1 * up,
    };
  },
  /** Something very heavy comes up on a rope that nobody else sees, hand over hand. */
  haul: (t) => {
    const up = during(t, 3.6);
    const pull = Math.sin(t * TURN * 0.85);
    return {
      lean: (-0.22 + pull * 0.12) * up,
      bob: -0.1 * up,
      armLSwing: (1.15 + pull * 0.55) * up,
      armRSwing: (1.15 - pull * 0.55) * up,
      armLElbow: (0.8 - pull * 0.6) * up,
      armRElbow: (0.8 + pull * 0.6) * up,
      armLOut: -0.15 * up,
      armROut: -0.15 * up,
      legLSwing: 0.6 * up,
      legLKnee: 0.5 * up,
      legRSwing: -0.15 * up,
      legRKnee: 0.5 * up,
      headPitch: 0.1 * up,
    };
  },
  /** One breath of the oldest air there is, all the way in, and all the way out. */
  breathe: (t) => {
    const full = rise(t, 0.2, 2.2) - rise(t, 2.9, 4.8);
    return {
      lean: -0.18 * full,
      headPitch: -0.35 * full,
      bob: 0.03 * full,
      armLOut: 1.25 * full,
      armROut: 1.25 * full,
      armLSwing: 0.2 * full,
      armRSwing: 0.2 * full,
      armLElbow: 0.15 * full,
      armRElbow: 0.15 * full,
    };
  },
  /** Up a stair that is not there, three steps of it, and nothing gained. */
  climb: (t) => {
    const up = during(t, 3);
    const step = Math.sin(t * TURN * 0.8);
    const left = Math.max(0, step);
    const right = Math.max(0, -step);
    return {
      lean: 0.14 * up,
      bob: Math.abs(step) * 0.06 * up,
      legLSwing: left * 1.3 * up,
      legLKnee: left * 1.4 * up,
      legRSwing: right * 1.3 * up,
      legRKnee: right * 1.4 * up,
      armLSwing: right * 1.1 * up,
      armRSwing: left * 1.1 * up,
      armLElbow: 0.6 * up,
      armRElbow: 0.6 * up,
    };
  },
  /** As a house walks: wide, slow, from one side to the other, with the roof held on. */
  lumber: (t) => {
    const up = during(t, 3.2);
    const side = Math.sin((t / 3.2) * TURN * 2);
    return {
      sway: side * 0.12 * up,
      roll: -side * 0.13 * up,
      bob: (-0.06 + Math.abs(side) * 0.05) * up,
      armLSwing: 2.5 * up,
      armRSwing: 2.5 * up,
      armLOut: 0.3 * up,
      armROut: 0.3 * up,
      armLElbow: 0.9 * up,
      armRElbow: 0.9 * up,
      legsOut: 0.25 * up,
      legLKnee: Math.max(0, side) * 0.6 * up,
      legLSwing: Math.max(0, side) * 0.5 * up,
      legRKnee: Math.max(0, -side) * 0.6 * up,
      legRSwing: Math.max(0, -side) * 0.5 * up,
    };
  },
  /** Both arms for wings, five beats, and very nearly off the ground. */
  flap: (t) => {
    const up = during(t, 2.8);
    const beat = Math.sin(t * TURN * 1.9);
    return {
      lean: 0.2 * up,
      headPitch: -0.25 * up,
      bob: Math.max(0, beat) * 0.12 * up,
      armLOut: (1.45 + beat * 0.65) * up,
      armROut: (1.45 + beat * 0.65) * up,
      armLElbow: 0.1 * up,
      armRElbow: 0.1 * up,
      legLKnee: Math.max(0, -beat) * 0.4 * up,
      legRKnee: Math.max(0, -beat) * 0.4 * up,
      legLSwing: Math.max(0, -beat) * 0.2 * up,
      legRSwing: Math.max(0, -beat) * 0.2 * up,
    };
  },
  /** Legs crossed, a hand on each knee, breathing. */
  cross: (t) => ({
    bob: Math.sin(t * 1.3) * 0.008,
    lean: 0.04 + Math.sin(t * 1.3) * 0.015,
    legLSwing: 1.45,
    legRSwing: 1.45,
    legsOut: 0.75,
    legsIn: 1.25,
    legLKnee: 2.15,
    legRKnee: 2.15,
    armLSwing: 0.6,
    armRSwing: 0.6,
    armLOut: 0.32,
    armROut: 0.32,
    armLElbow: 0.55,
    armRElbow: 0.55,
  }),
  /** On the back with both hands under the head, and one foot over the other knee, which swings. */
  lieback: (t) => ({
    tip: -Math.PI / 2,
    bob: -0.85,
    headPitch: 0.3,
    armLSwing: 2.6,
    armRSwing: 2.6,
    armLOut: 0.75,
    armROut: 0.75,
    armLElbow: 2.1,
    armRElbow: 2.1,
    legLSwing: 0.85,
    legLKnee: 1.6,
    legRSwing: 1.25,
    legRKnee: 1.35 + Math.sin(t * 1.7) * 0.14,
  }),
  /** On one side with the knees drawn up, and gone. */
  doze: (t) => ({
    tip: -Math.PI / 2,
    bob: -0.85,
    turn: 1.35,
    lean: 0.24 + Math.sin(t * 1.1) * 0.035,
    headPitch: 0.25,
    armLSwing: 1.7,
    armRSwing: 1.5,
    armLOut: -0.2,
    armROut: -0.2,
    armLElbow: 1.9,
    armRElbow: 1.7,
    legLSwing: 0.95,
    legLKnee: 1.35,
    legRSwing: 0.75,
    legRKnee: 1.25,
  }),
};

/** How high over the ground a body rests, from where its feet stood, in metres: down to its seat, or its back. */
export const REST_AT: Readonly<Record<string, number>> = { cross: -0.67, lieback: 0.17, doze: 0.2 };

/** Hanging from the bar of a glider by both hands: nothing that is in the tray. */
export const HANG = 'glide';

/** The legs trail and swing a little, and go to the side of a turn last. */
export const hangPose = (t: number, bank: number): Partial<Pose> => ({
  tip: 0.34 + Math.sin(t * 1.3) * 0.03,
  roll: bank * 0.5,
  headPitch: -0.3,
  headYaw: bank * 0.3,
  armLSwing: 2.95,
  armRSwing: 2.95,
  armLOut: 0.12,
  armROut: 0.12,
  armLElbow: 0.1,
  armRElbow: 0.1,
  legsOut: 0.05,
  legLSwing: -0.25 + Math.sin(t * 2.1) * 0.12,
  legRSwing: -0.25 - Math.sin(t * 2.1) * 0.12,
  legLKnee: 0.45,
  legRKnee: 0.55,
});

/** One long leap where little weighs much: nothing that is in the tray. */
export const LEAP = 'leap';

/** Arms out to the sides like somebody asleep in water, one knee up, and all of it slow. */
export const leapPose = (t: number): Partial<Pose> => ({
  tip: 0.16 + Math.sin(t * 0.9) * 0.1,
  roll: Math.sin(t * 0.7) * 0.1,
  headPitch: -0.24,
  armLSwing: 0.5 + Math.sin(t * 1.4) * 0.2,
  armRSwing: 0.5 - Math.sin(t * 1.4) * 0.2,
  armLOut: 1.25 + Math.sin(t * 1.7) * 0.16,
  armROut: 1.25 + Math.sin(t * 1.7 + 0.6) * 0.16,
  armLElbow: 0.35,
  armRElbow: 0.35,
  legsOut: 0.08,
  legLSwing: 0.85,
  legLKnee: 1.15 + Math.sin(t * 1.2) * 0.12,
  legRSwing: -0.35,
  legRKnee: 0.5,
});
