import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Weighhouse is caught. Server only. All live
 * in the basin, which is water for ten minutes at a time and only for whoever
 * has balanced the scales, so none of them asks for an hour or a sky as well.
 */
export const WEIGHHOUSE_SECRETS: Readonly<Record<string, FishSecret>> = {
  makeweight: {
    habitats: ['level-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.35, stamina: 0.3 },
  },
  pennyweight: {
    habitats: ['level-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.55, stamina: 0.25 },
  },
  avoirdupois: {
    habitats: ['level-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip', 'peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.45, stamina: 0.7 },
  },
  equipoise: {
    habitats: ['level-water'],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['glow-grub'] },
    even: ['weather'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.65, stamina: 0.75 },
  },
};
