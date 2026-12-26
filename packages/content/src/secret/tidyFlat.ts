import type { FishSecret } from '../types.ts';

/** Nothing else lives under the umbrellas, and it bites at any hour: it has nowhere to be. */
export const TIDY_FLAT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'furled-ray': {
    habitats: ['drip-tray'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.36, stamina: 0.35 },
  },
};
