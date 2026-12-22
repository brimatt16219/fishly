import type { BookRules } from './types.ts';

/**
 * The collection book and species mastery (design bible, "Collection book"
 * and "Species mastery"). A species' mastery tier rises with how many of it
 * the player has caught; each tier lets the book show more of what only the
 * server knows about it.
 */
export const BOOK: BookRules = {
  mastery: [10, 50, 200, 750, 2500],
  reveal: {
    // Tier 1: the time of day and weather it prefers.
    timeAndWeather: 1,
    // Tier 2: the season it prefers, and its bait once there is bait (task 2.5).
    season: 2,
    // Tier 3: the exact chance of it in each water it lives in.
    odds: 3,
  },
  // Tier 3: no reel fight for the everyday fish, and a little more for each one sold.
  quickReel: { tier: 3, rarities: ['common', 'uncommon'] },
  sale: { tier: 3, multiplier: 1.05 },
  // Tier 4 is for the aquarium's income, which comes with the aquarium (task 2.14).
  // Tier 5: a golden entry, and a title to wear under the player's name.
  title: 5,
};
