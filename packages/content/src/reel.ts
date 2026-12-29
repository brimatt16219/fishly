import type { ReelRules } from './types.ts';

/**
 * How the reel bar plays. First-pass targets, to be tuned by hand once the
 * fight can be played. Public: the browser moves the bar by these the moment
 * the player presses, and the server replays the same presses by them.
 */
export const REEL_RULES: ReelRules = {
  stepsPerSecond: 60,
  bar: {
    width: 0.3,
    perControl: 0.003,
    widest: 0.6,
    push: 3,
    drift: 3,
    topSpeed: 1.2,
    bounce: 0.25,
  },
  progress: {
    start: 0.3,
    graceSeconds: 1,
    // Filled a fifth faster than at first, on the owner's word (2026-12-29), and lost no faster than before.
    drain: 0.8333,
    fillSeconds: { least: 3.75, most: 31.67 },
  },
  cleanSlack: { seconds: 0.35, share: 0.08 },
  mostSeconds: 120,
};
