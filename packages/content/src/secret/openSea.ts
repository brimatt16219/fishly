import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the open sea is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`).
 *
 * Three waters: the channels between the islands, the reef round the wreck,
 * and the deep far out, where the biggest and rarest live. Each has a Common
 * fish with no preferences.
 */
export const OPEN_SEA_SECRETS: Readonly<Record<string, FishSecret>> = {
  'wake-herring': {
    habitats: ['channels'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.2 },
  },
  'ropeback-mackerel': {
    habitats: ['channels', 'deep'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.4, stamina: 0.25 },
  },
  'hullhead-cod': {
    habitats: ['reef', 'deep'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.25, stamina: 0.3 },
  },
  'spindrift-flyer': {
    habitats: ['channels'],
    share: 1,
    prefers: { weather: ['wind', 'clear', 'storm'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.3 },
  },
  'anchor-grouper': {
    habitats: ['reef'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['peeler-crab'] },
    even: ['weather'],
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.35, stamina: 0.5 },
  },
  'longhaul-tuna': {
    habitats: ['channels', 'deep'],
    share: 1,
    prefers: { time: ['dawn', 'day'], season: ['summer'], bait: ['eel-strip'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.55, stamina: 0.5 },
  },
  'fathom-eel': {
    habitats: ['reef', 'deep'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['diver'], tempo: 0.5, stamina: 0.4 },
  },
  'sabrejaw-barracuda': {
    habitats: ['channels', 'reef'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip', 'shore-shrimp'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.65, stamina: 0.45 },
  },
  'sailmaker-marlin': {
    habitats: ['channels', 'deep'],
    share: 1,
    prefers: { weather: ['wind', 'clear'], season: ['spring'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'diver'], tempo: 0.65, stamina: 0.5 },
  },
  'moonbell-opah': {
    habitats: ['channels', 'reef', 'deep'],
    share: 1,
    prefers: { time: ['night'], season: ['winter'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter', 'sulker'], tempo: 0.7, stamina: 0.7 },
  },
  'nightwake-shark': {
    habitats: ['deep'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['autumn'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'diver', 'darter'], tempo: 0.75, stamina: 0.75 },
  },
  isleback: {
    habitats: ['deep'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.7, stamina: 1, own: 'heaving' },
  },
  'ninth-wave': {
    habitats: ['channels', 'reef', 'deep'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'leaper', 'thrasher'], tempo: 0.6, stamina: 0.75 },
  },
};
