import type { FishSecret } from '../types.ts';

/** How the fish of Rosewater are caught: in the Grand Canal, and in the quiet ones. */
const grand = ['grand-canal'] as const;
const quiet = ['quiet-canals'] as const;

export const ROSEWATER_SECRETS: Readonly<Record<string, FishSecret>> = {
  'rose-bleak': {
    habitats: [...quiet, ...grand],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.3 },
  },
  eventide: {
    habitats: [...quiet, ...grand],
    share: 1,
    prefers: { time: ['dusk'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.45, stamina: 0.45 },
  },
  'balcony-drum': {
    habitats: [...quiet, ...grand],
    share: 1,
    prefers: { time: ['night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.5, stamina: 0.65 },
  },
  'gilded-regent': {
    habitats: [...grand, ...quiet],
    share: 1,
    prefers: { time: ['day'], weather: ['clear'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'thrasher'], tempo: 0.6, stamina: 0.8 },
  },
  'the-one-below': {
    habitats: grand,
    share: 1,
    prefers: { time: ['night'], weather: ['clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'feinter', 'circler'], tempo: 0.7, stamina: 0.95 },
  },
};
