import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Slagwater Cut is caught. Server only. The crust is
 * the clock of the lava (`slagwaterCut.ts`), so nothing in it asks for an hour,
 * and what lives in the sea beside it asks for little.
 */
export const SLAGWATER_CUT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'pumice-puffer': {
    habitats: ['quench'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.35 },
  },
  quenchtail: {
    habitats: ['quench'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.6, stamina: 0.45 },
  },
  quarrelfin: {
    habitats: ['quench'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.6, stamina: 0.55 },
  },
  'twice-smelt': {
    habitats: ['red-cracks', 'the-grin'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.5, stamina: 0.35 },
  },
  seamsplitter: {
    habitats: ['red-cracks', 'the-grin'],
    share: 1,
    prefers: { bait: ['eel-strip', 'lugworm'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.55, stamina: 0.5 },
  },
  'pig-iron-grunt': {
    habitats: ['red-cracks', 'the-grin'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.5, stamina: 0.65 },
  },
  'ear-to-ear': {
    habitats: ['the-grin'],
    share: 1,
    prefers: { bait: ['peeler-crab', 'glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter', 'sulker'], tempo: 0.6, stamina: 0.7 },
  },
  'mantle-ray': {
    habitats: ['the-grin'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'thrasher'], tempo: 0.6, stamina: 0.95 },
  },
};
