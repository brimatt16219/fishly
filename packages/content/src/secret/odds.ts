import type { CatchOdds } from '../types.ts';

/**
 * The chance of each rarity on a plain cast, and the ceiling luck cannot
 * push it past. First-pass numbers. Server only.
 *
 * When a water has no fish of a rarity that the rod can hook, the formula in
 * `packages/shared` shares that chance out among the rest.
 */
export const CATCH_ODDS: CatchOdds = {
  tiers: {
    common: { chance: 0.6, most: 1 },
    uncommon: { chance: 0.28, most: 0.5 },
    rare: { chance: 0.09, most: 0.2 },
    epic: { chance: 0.024, most: 0.06 },
    legendary: { chance: 0.005, most: 0.015 },
    mythic: { chance: 0.001, most: 0.004 },
    // One in 4,000, 6,250, 10,000 and 25,000 casts, and luck at most doubles that.
    exotic: { chance: 0.00025, most: 0.0005 },
    prismatic: { chance: 0.00016, most: 0.00032 },
    secret: { chance: 0.0001, most: 0.0002 },
    divine: { chance: 0.00004, most: 0.00008 },
  },
  offPreference: 0.25,
  offEven: 0.5,
  offSeason: 0.6,
  // Kinder than waiting, and never as good as the real sky (the owner, 2026-12-23).
  borrowed: 0.7,
};
