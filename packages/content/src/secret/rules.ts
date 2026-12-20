import type { CatchRules } from '../types.ts';

/** The numbers behind a catch. First-pass targets. Server only. */
export const CATCH_RULES: CatchRules = {
  wait: { least: 14, most: 26, floor: 3 },
  weight: { skew: 1.5, tinyChance: 0.02, tinyLeast: 0.5, giantChance: 0.02, giantMost: 2 },
  strain: { power: 3, least: 0.03 },
  mostTemporaryLuck: 2,
  cleanXp: 1.5,
  mostSaleMultiplier: 25,
};
