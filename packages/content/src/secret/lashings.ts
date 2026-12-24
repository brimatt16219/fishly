import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Dregs are caught, for the server alone. It is water for a
 * first rod: the two Common ones want nothing, and nothing but the shark is
 * heavier than what a beginner's line holds. The rest of the town's fish come
 * with the Drop and the bilges (task 5.67.5).
 */
const habitats = ['dregs'] as const;

export const LASHINGS_SECRETS: Readonly<Record<string, FishSecret>> = {
  'scupper-goby': {
    habitats,
    share: 1.1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.22 },
  },
  'rustcoat-rockfish': {
    habitats,
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['sulker'], tempo: 0.32, stamina: 0.32 },
  },
  'lodger-blenny': {
    habitats,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.4 },
  },
  'ensign-fry': {
    habitats,
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.32 },
  },
  swabtail: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.42, stamina: 0.42 },
  },
  'peg-leg-crab': {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.48, stamina: 0.55 },
  },
  'roundshot-puffer': {
    habitats,
    share: 1,
    prefers: { weather: ['fog', 'storm', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.46, stamina: 0.6 },
  },
  'blinker-shark': {
    habitats,
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.58, stamina: 0.78 },
  },
};
