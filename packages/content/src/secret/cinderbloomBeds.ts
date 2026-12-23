import type { FishSecret } from '../types.ts';

/**
 * How each fish of Cinderbloom Beds is caught. Server only. The loach is
 * always there. Of the other four each comes to the pool for its own flower,
 * for one player, once, and for certain: none has an hour, as the wait for
 * the flower was long enough.
 */
export const CINDERBLOOM_BEDS_SECRETS: Readonly<Record<string, FishSecret>> = {
  'ashpan-loach': {
    habitats: ['bed-pool'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.35, stamina: 0.25 },
  },
  'pollen-dory': {
    habitats: ['sootpoppy-pool'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.4 },
  },
  'cinder-petticoat': {
    habitats: ['wickbell-pool'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.5 },
  },
  'posy-axolotl': {
    habitats: ['cinderposy-pool'],
    share: 1,
    prefers: { bait: ['fern-moth'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.55, stamina: 0.6 },
  },
  everember: {
    habitats: ['kindlecrown-pool'],
    share: 1,
    prefers: { bait: ['cinder-moth'] },
    fight: { behaviours: ['leaper', 'circler', 'diver'], tempo: 0.7, stamina: 0.8 },
  },
};
