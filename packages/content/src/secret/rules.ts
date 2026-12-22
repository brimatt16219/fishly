import type { CatchRules } from '../types.ts';

/** The numbers behind a catch. First-pass targets. Server only. */
export const CATCH_RULES: CatchRules = {
  wait: { least: 14, most: 26, floor: 3 },
  weight: { skew: 1.5, tinyChance: 0.02, tinyLeast: 0.5, giantChance: 0.02, giantMost: 2 },
  mostTemporaryLuck: 2,
  cleanXp: 1.5,
  mostSaleMultiplier: 25,
  variants: {
    blessed: 0.005,
    clean: 1.25,
    coats: {
      mossback: { chance: 0.006 },
      rustbitten: { chance: 0.006 },
      inkdipped: { chance: 0.006 },
      porcelain: { chance: 0.006 },
      patchwork: { chance: 0.006 },
      glass: { chance: 0.003 },
      pearlwash: { chance: 0.003 },
      sunbaked: { chance: 0.01, time: ['day'] },
      dawnstruck: { chance: 0.01, time: ['dawn'] },
      duskveil: { chance: 0.01, time: ['dusk'] },
      nightsilver: { chance: 0.01, time: ['night'] },
      frozen: { chance: 0.002 },
      toxic: { chance: 0.002 },
      electric: { chance: 0.0015 },
      ember: { chance: 0.0015 },
      crystalline: { chance: 0.0015 },
      abyssal: { chance: 0.001 },
      cursed: { chance: 0.001 },
      aurora: { chance: 0.003, time: ['night'] },
      solar: { chance: 0.0015, time: ['day'] },
      spectral: { chance: 0.0007 },
      galaxy: { chance: 0.0015, time: ['night'] },
      angelic: { chance: 0.0004 },
      hollow: { chance: 0.0005 },
    },
  },
  // Covers a round trip of about 2 seconds with a quick press, the same as the reel's allowance (task 1.17).
  bite: { lateSeconds: 1 },
  nibbles: { most: 2, earliest: 0.2, latest: 0.8, gapSeconds: 2 },
  splashGrams: [400, 3000],
};
