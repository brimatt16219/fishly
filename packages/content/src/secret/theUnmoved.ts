import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Unmoved are caught: a formal water that is there at all hours, and a
 * pool that is there only at night, for whoever has gone beside the lantern.
 */
const CANAL = ['stone-canal'] as const;
const POOL = ['lantern-pool'] as const;
const BOTH = [...CANAL, ...POOL] as const;

export const UNMOVED_SECRETS: Readonly<Record<string, FishSecret>> = {
  'box-dace': {
    habitats: BOTH,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.3 },
  },
  'gravel-gudgeon': {
    habitats: BOTH,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  shirtfront: {
    habitats: CANAL,
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.44, stamina: 0.45 },
  },
  wicklight: {
    habitats: POOL,
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.46, stamina: 0.4 },
  },
  'stiff-carp': {
    habitats: CANAL,
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.65 },
  },
  lookaway: {
    habitats: POOL,
    share: 1,
    prefers: { weather: ['fog', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.58, stamina: 0.6 },
  },
  'grey-gallant': {
    habitats: BOTH,
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.58, stamina: 0.75 },
  },
  'whoever-keeps': {
    habitats: POOL,
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.55, stamina: 0.95 },
  },
};
