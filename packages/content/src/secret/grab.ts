import type { GrabOdds } from '../grabTypes.ts';

/** What lies in the Dregs under a grab. Server only. First-pass numbers, Proposed. */
export const GRAB_ODDS: GrabOdds = {
  weights: { tin: 24, boot: 14, leg: 12, clock: 10, bell: 9, barrel: 7, box: 6, teapot: 10 },
  corner: { chance: 0.35, sure: 3 },
};
