import type { ShoalRules } from '../types.ts';

/**
 * Shoals: patches of busy water that drift about the open sea, with gulls
 * over them. Everyone in the room sees the same ones. First-pass numbers.
 * Server only: the page is told where each is, and no more.
 */
export const SHOAL_RULES: ShoalRules = {
  // The deep is by far the most of the sea, and three keep it as busy as one did when it was smaller.
  waters: ['channels', 'channels', 'deep', 'deep', 'deep'],
  radius: 13,
  wait: 0.6,
  lasts: { least: 360, most: 600 },
  rest: { least: 20, most: 60 },
  drift: { least: 0.05, most: 0.16 },
  fromPlaces: 40,
  fromEdge: 70,
};
