import type { FishSecret } from '../types.ts';

/** The pools of all four steps. Each step has a fish of its own besides (`oldIslands.ts`). */
const POOLS = ['pools', 'second-step', 'third-step', 'top-step'];

/**
 * How and when each fish of Coral Steps is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`).
 *
 * Three waters: the pools on the steps, the lagoon at their foot, and the
 * drop-off beyond it, where the biggest and rarest live. Each has a Common
 * fish with no preferences.
 */
export const CORAL_STEPS_SECRETS: Readonly<Record<string, FishSecret>> = {
  stepskipper: {
    habitats: POOLS,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.25 },
  },
  clingcap: {
    habitats: POOLS,
    share: 1,
    prefers: { weather: ['rain', 'wind', 'storm'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['sulker'], tempo: 0.35, stamina: 0.3 },
  },
  masonbeak: {
    habitats: ['lagoon'],
    share: 1.2,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.35 },
  },
  sunbrick: {
    habitats: ['lagoon'],
    share: 1,
    prefers: { time: ['day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.3, stamina: 0.3 },
  },
  newelnose: {
    habitats: ['drop-off', 'lagoon'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.35 },
  },
  'tessera-dragonet': {
    habitats: POOLS,
    share: 1,
    prefers: { time: ['day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.55, stamina: 0.4 },
  },
  'baluster-eel': {
    habitats: ['lagoon'],
    share: 1,
    prefers: { time: ['day'], weather: ['wind'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.4 },
  },
  templebanner: {
    habitats: ['lagoon'],
    share: 1,
    prefers: { weather: ['clear'], season: ['summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.55, stamina: 0.4 },
  },
  'caltrop-puffer': {
    habitats: ['lagoon'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.5 },
  },
  'keystone-trigger': {
    habitats: ['drop-off', 'lagoon'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.55, stamina: 0.45 },
  },
  'volute-seahorse': {
    habitats: POOLS,
    share: 1,
    prefers: { time: ['dawn'], weather: ['clear'], season: ['spring'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.6, stamina: 0.55 },
  },
  sunspoke: {
    habitats: ['lagoon', 'drop-off'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub', 'shore-shrimp'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.45, stamina: 0.55 },
  },
  undertread: {
    habitats: ['drop-off'],
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.55, stamina: 0.65 },
  },
  'loosestone-octopus': {
    habitats: POOLS,
    share: 1,
    prefers: { time: ['dusk'], weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'darter', 'sulker'], tempo: 0.65, stamina: 0.7 },
  },
  dreambrow: {
    habitats: ['drop-off', 'lagoon'],
    share: 1,
    prefers: { time: ['day'], season: ['summer'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'circler', 'diver'], tempo: 0.6, stamina: 0.8 },
  },
  'noonshadow-ray': {
    habitats: ['drop-off'],
    share: 1,
    prefers: { time: ['day'], weather: ['clear'], bait: ['peeler-crab'] },
    fight: { behaviours: ['leaper', 'darter', 'drifter'], tempo: 0.75, stamina: 0.8 },
  },
  godsash: {
    habitats: ['drop-off'],
    share: 1,
    prefers: { time: ['dawn'], season: ['autumn'], bait: ['eel-strip', 'glow-grub'] },
    fight: {
      behaviours: ['circler', 'thrasher', 'diver'],
      tempo: 0.65,
      stamina: 1,
      own: 'sunbeam',
    },
  },
  barefoot: {
    habitats: ['lagoon'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear', 'fog'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'leaper', 'darter'], tempo: 0.6, stamina: 0.75 },
  },
};
