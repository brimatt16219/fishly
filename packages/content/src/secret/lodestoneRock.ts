import type { FishSecret } from '../types.ts';

/** How the fish of Lodestone Rock are caught: by what a sliding bobber is passing as it is taken. */
const OPEN = ['sliding-water'] as const;
const NAILS = ['among-nails'] as const;
const ANCHOR = ['anchor-side'] as const;
const FOOT = ['stone-foot'] as const;

export const LODESTONE_SECRETS: Readonly<Record<string, FishSecret>> = {
  'rivet-goby': {
    habitats: [...OPEN, ...NAILS, ...ANCHOR, ...FOOT],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.32, stamina: 0.3 },
  },
  tacktail: {
    habitats: [...OPEN, ...NAILS],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.32 },
  },
  'chainmail-perch': {
    habitats: [...OPEN, ...ANCHOR],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.44, stamina: 0.44 },
  },
  'pauldron-plaice': {
    habitats: [...NAILS, ...FOOT],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.44, stamina: 0.46 },
  },
  'gauntlet-gurnard': {
    habitats: ANCHOR,
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['thrasher', 'circler'], tempo: 0.54, stamina: 0.62 },
  },
  'visor-pike': {
    habitats: NAILS,
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.56, stamina: 0.6 },
  },
  'breastplate-turbot': {
    habitats: [...ANCHOR, ...FOOT],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'circler'], tempo: 0.54, stamina: 0.8 },
  },
  'whole-suit': {
    habitats: FOOT,
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'circler'], tempo: 0.58, stamina: 0.98 },
  },
};
