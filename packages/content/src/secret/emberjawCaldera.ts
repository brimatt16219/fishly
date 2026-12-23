import type { FishSecret } from '../types.ts';

/** How and when each fish of Emberjaw Caldera is caught. Server only. Task 4.10 writes the rest. */
export const EMBERJAW_CALDERA_SECRETS: Readonly<Record<string, FishSecret>> = {
  'lukewarm-sprat': {
    habitats: ['warm-shore'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.35 },
  },
  clinkerfin: {
    habitats: ['slowfire'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.5, stamina: 0.4 },
  },
  gulletglow: {
    habitats: ['throat'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.5, stamina: 0.45 },
  },
};
