import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Snuffed Light is caught. Server only. Most
 * come with the dark, when the lamp can be lit and its beam brings them up
 * sooner (`isles.ts`).
 */
export const SNUFFED_LIGHT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'smoulder-minnow': {
    habitats: ['lamplit-water'],
    share: 1,
    prefers: { bait: ['lugworm', 'shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.35, stamina: 0.2 },
  },
  mothfin: {
    habitats: ['lamplit-water'],
    share: 1.2,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.25 },
  },
  snuffercap: {
    habitats: ['lamplit-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.4, stamina: 0.4 },
  },
  fluebrush: {
    habitats: ['lamplit-water'],
    share: 1,
    prefers: { time: ['dusk', 'dawn'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  'burning-glass': {
    habitats: ['lamplit-water'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub', 'eel-strip'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.55, stamina: 0.65 },
  },
};
