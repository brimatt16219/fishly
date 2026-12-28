import type { BookRules } from './types.ts';

/**
 * The collection book and species mastery (design bible, "Collection book"
 * and "Species mastery"). A species' mastery tier rises with how many of it
 * the player has caught; each tier lets the book show more of what only the
 * server knows about it.
 */
export const BOOK: BookRules = {
  mastery: [10, 50, 200, 750, 2500],
  // Bit by bit: at once what it was after, and the rest while one is still getting to know it.
  tells: { bait: 1, time: 4, weather: 10, season: 25 },
  // Tier 2: one line more about it, on its card and in the book (`masterLines.ts`).
  secondLine: 2,
  // Tier 3: the exact chance of it in each water it lives in.
  reveal: { odds: 3 },
  // Tier 3: no reel fight for the everyday fish, and a little more for each one sold.
  quickReel: { tier: 3, rarities: ['common', 'uncommon'] },
  sale: { tier: 3, multiplier: 1.05 },
  // Tier 4 is for what a species earns in the aquarium (`income` in aquarium.ts).
  // Tier 5: a golden entry, and a title to wear under the player's name.
  title: 5,
};
