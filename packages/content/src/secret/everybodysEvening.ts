import type { FishSecret } from '../types.ts';

/** How the fish of Everybody's Evening are caught: by how many parts are being played. */
const QUIET = ['pier-water'] as const;
const SOME = ['some-listen'] as const;
const MANY = ['many-listen'] as const;
const ALL = ['all-listen'] as const;

export const EVENING_SECRETS: Readonly<Record<string, FishSecret>> = {
  'toe-tapper': {
    habitats: [...QUIET, ...SOME, ...MANY, ...ALL],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.34, stamina: 0.26 },
  },
  'humming-smelt': {
    habitats: [...QUIET, ...SOME],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.32, stamina: 0.28 },
  },
  'second-fiddler': {
    habitats: [...QUIET, ...SOME, ...MANY],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.38, stamina: 0.36 },
  },
  'dog-eared-dab': {
    habitats: [...SOME, ...MANY, ...ALL],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.4, stamina: 0.38 },
  },
  'late-arrival': {
    habitats: [...QUIET, ...MANY],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.5, stamina: 0.5 },
  },
  'slow-waltzer': {
    habitats: [...SOME, ...ALL],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler'], tempo: 0.48, stamina: 0.52 },
  },
  'standing-ovation': {
    habitats: [...MANY, ...ALL],
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['thrasher', 'circler'], tempo: 0.52, stamina: 0.7 },
  },
  'one-more-song': {
    habitats: ALL,
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.52, stamina: 0.94 },
  },
};
