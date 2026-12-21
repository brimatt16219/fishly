import type { CatchRules } from '../types.ts';

/** The numbers behind a catch. First-pass targets. Server only. */
export const CATCH_RULES: CatchRules = {
  wait: { least: 14, most: 26, floor: 3 },
  weight: { skew: 1.5, tinyChance: 0.02, tinyLeast: 0.5, giantChance: 0.02, giantMost: 2 },
  mostTemporaryLuck: 2,
  cleanXp: 1.5,
  mostSaleMultiplier: 25,
  // Covers a round trip of about 2 seconds with a quick press, the same as the reel's allowance (task 1.17).
  bite: { lateSeconds: 1 },
  nibbles: { most: 2, earliest: 0.2, latest: 0.8, gapSeconds: 2 },
  splashGrams: [400, 3000],
};
