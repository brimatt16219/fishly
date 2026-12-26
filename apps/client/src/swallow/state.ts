import { SWALLOW } from '@fishly/content';
import { type SwallowProblem, type SwallowRoad, type Swimming, seaPassed } from '@fishly/shared';

/** What the page works out for itself about the Swallow, from the seconds of her round alone. */

/** Metres that she lies lower with all of her out of sight. */
export const DEPTH = 9.5;
/** How far her lower jaw comes up to shut her mouth, in radians. */
export const JAW_SHUT = -0.34;
/** Everything of her moves by whole steps, so many in a second. */
export const STEPS = 8;

const stepped = (value: number, by: number): number => Math.round(value / by) * by;

export interface Lie {
  /** How far she lies under where she floats, and how far her nose is up, in radians. */
  y: number;
  pitch: number;
  /** Her jaw and her tail, in radians. */
  jaw: number;
  tail: number;
}

/** How she lies at a moment: coming up nose first, breathing, and going down with her tail in the air. */
export function lieOf({ phase, sunk }: Pick<Swimming, 'phase' | 'sunk'>, seconds: number): Lie {
  const at = Math.floor(seconds * STEPS) / STEPS;
  const swell = stepped(Math.sin((at / 6.5) * Math.PI * 2) * 0.09, 0.045);
  const wave = stepped(Math.sin((at / 4.2) * Math.PI * 2) * 0.16, 0.04);
  if (phase === 'up') return { y: swell, pitch: 0, jaw: 0, tail: wave };
  const arc = Math.sin(Math.min(1, Math.max(0, sunk)) * Math.PI);
  const isDown = phase === 'sinking' || phase === 'under';
  return {
    y: stepped(-sunk * DEPTH, 0.05),
    pitch: stepped((isDown ? 1 : -1) * arc * 0.12, 0.01),
    jaw: stepped(JAW_SHUT * Math.min(1, sunk * 5), 0.02),
    tail: stepped(isDown ? arc * 0.75 : -arc * 0.25, 0.04),
  };
}

/** Seconds between two breaths of hers as she lies there, and the drawings of each. */
const BREATH_EVERY = 7;
export const BREATH_FRAMES = 4;
const FRAME_SECONDS = 0.17;

/** Which drawing of her breath stands over her now, if one does. The first is as she comes up. */
export function breathOf({ phase, into }: Pick<Swimming, 'phase' | 'into'>): number | undefined {
  // She breathes out as her back is clear of the water, and then as she likes.
  const since = phase === 'up' ? into % BREATH_EVERY : phase === 'rising' ? into - 5.5 : -1;
  const frame = Math.floor(since / FRAME_SECONDS);
  return frame >= 0 && frame < BREATH_FRAMES ? frame : undefined;
}

/** Which of the three drawings of her heart is shown: at rest, half in, in. It goes slower while she swims. */
export function beatOf(seconds: number, isUnder: boolean): { frame: number; beat: number } {
  const every = isUnder ? 2.6 : 1.9;
  const beat = Math.floor(seconds / every);
  const into = seconds - beat * every;
  const frame =
    into < 0.12 ? 1 : into < 0.26 ? 2 : into < 0.4 ? 1 : into < 0.55 ? 2 : into < 0.7 ? 1 : 0;
  return { frame, beat };
}

/** Minutes and seconds as a goal has them. */
export const clockWords = (seconds: number): string => {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

export interface SwallowNews {
  /** Where she is up, or comes up next, as its place among `breaths`. */
  breath: number;
  /** Seconds until she shuts, while she is open. */
  shuts: number | undefined;
  /** Seconds until she opens, or 0. */
  opens: number;
}

export function newsOf(road: SwallowRoad, seconds: number): SwallowNews {
  const { breath, opens } = road.next(seconds);
  const { phase, left } = road.at(seconds);
  return { breath, opens, shuts: phase === 'up' ? left : undefined };
}

export const wordsOf = (breath: number): string => SWALLOW.breaths[breath]?.words ?? '';

/** What the notice board says of her, to everybody. */
export function newsLines(news: SwallowNews | undefined): string[] {
  if (!news) return [];
  const { breath, shuts, opens } = news;
  if (shuts === undefined) {
    return [`A whale with a lamp on her back will come up ${wordsOf(breath)}, in ${about(opens)}.`];
  }
  const next = wordsOf((breath + 1) % SWALLOW.breaths.length);
  return [
    `A whale with a lamp on her back lies ${wordsOf(breath)}, for ${about(shuts)} more. After that, ${next}.`,
  ];
}
/** Whole minutes and half ones: a board is read at leisure. */
const about = (seconds: number): string => {
  const minutes = Math.round(seconds / 60);
  return minutes < 1 ? 'a moment' : minutes === 1 ? 'a minute' : `${minutes} minutes`;
};

/** The tile of the gauge that is lit: the sea she would swallow some of now. */
export const tileOf = (at: { x: number; z: number }): number => seaPassed(SWALLOW, at);

export const SWALLOW_PROBLEMS: Record<SwallowProblem, string> = {
  away: 'Not from here.',
  shut: 'She is not open just now.',
  busy: 'Finish what you are doing first.',
  crew: 'Somebody aboard is in the middle of something.',
  rests: 'She is still swallowing the last one.',
  helm: 'That is for whoever steers. There is always the pepper.',
  boat: 'You have no boat in here. There is always the pepper.',
};
