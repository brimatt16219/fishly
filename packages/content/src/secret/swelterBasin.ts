import type { FishSecret } from '../types.ts';

const ROADS = ['basin-amber', 'basin-mint', 'basin-rose', 'basin-milk', 'basin-plum', 'basin-ink'];

/**
 * How and when each fish of the Basin of Swelter is caught. Server only. A road
 * is the water below one jug of the lowest shelf, and is there while a pour
 * lasts (`pour.ts`). `poured` is how many jugs have to have come down in one.
 */
export const SWELTER_BASIN_SECRETS: Readonly<Record<string, FishSecret>> = {
  lidling: {
    habitats: ['basin', ...ROADS],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.32 },
  },
  stairperch: {
    habitats: ['basin'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    fight: { behaviours: ['leaper', 'sulker'], tempo: 0.5, stamina: 0.45 },
  },
  'pond-porter': {
    habitats: ['basin'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['rain', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['slipper', 'drifter'], tempo: 0.3, stamina: 0.8 },
  },
  brimlet: {
    habitats: ROADS,
    share: 1,
    prefers: { time: ['dawn', 'day', 'dusk'], bait: ['fern-moth'] },
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.6, stamina: 0.36 },
  },
  'doormat-ray': {
    habitats: ['basin-amber'],
    share: 1,
    prefers: { time: ['day', 'dusk'], season: ['summer', 'autumn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.42, stamina: 0.72 },
  },
  'coiljug-eel': {
    habitats: ['basin-mint'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['spring', 'summer'], bait: ['eel-strip'] },
    fight: { behaviours: ['slipper', 'circler'], tempo: 0.6, stamina: 0.6 },
  },
  'carafe-squid': {
    habitats: ['basin-milk'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['clear', 'fog'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.62, stamina: 0.54 },
  },
  mouthful: {
    habitats: ['basin-rose'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['rain', 'storm'], bait: ['dusk-moth'] },
    fight: { behaviours: ['swaller', 'sulker', 'leaper'], tempo: 0.58, stamina: 0.74 },
  },
  'gentleman-gar': {
    habitats: ['basin-plum'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['autumn', 'winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['bower', 'darter', 'feinter'], tempo: 0.66, stamina: 0.68 },
  },
  'elder-shingle': {
    habitats: ['basin-ink'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['fog', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'circler', 'sulker'], tempo: 0.5, stamina: 0.86 },
  },
  fivefall: {
    habitats: ROADS,
    poured: 5,
    share: 1,
    prefers: { time: ['dawn', 'dusk'], season: ['spring', 'summer'], bait: ['fern-moth'] },
    fight: { behaviours: ['leaper', 'diver', 'circler'], tempo: 0.72, stamina: 0.86 },
  },
  'what-they-asked-for': {
    habitats: ROADS,
    poured: 5,
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['rain', 'storm'], bait: ['glow-grub'] },
    fight: {
      behaviours: ['drifter', 'diver', 'thrasher'],
      tempo: 0.74,
      stamina: 0.96,
      own: 'downpour',
    },
  },
};
