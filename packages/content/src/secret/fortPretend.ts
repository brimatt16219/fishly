import type { FishSecret } from '../types.ts';

/** How the fish of Fort Pretend are caught: in the strait, where a ball has just landed on a ring, and at tea. */
const STRAIT = ['fort-strait'] as const;
const DAZED = ['dazed-water'] as const;
const TRUCE = ['truce-water'] as const;

export const FORT_SECRETS: Readonly<Record<string, FishSecret>> = {
  corkshot: {
    habitats: [...STRAIT, ...DAZED, ...TRUCE],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.28, stamina: 0.22 },
  },
  'folded-herring': {
    habitats: [...STRAIT, ...TRUCE],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.26, stamina: 0.24 },
  },
  'saucepan-sentry': {
    habitats: [...STRAIT, ...DAZED],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.34, stamina: 0.34 },
  },
  'cross-eyed-dab': {
    habitats: [...DAZED, ...TRUCE],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.34, stamina: 0.34 },
  },
  'still-going-round': {
    habitats: DAZED,
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler'], tempo: 0.46, stamina: 0.44 },
  },
  'biscuit-envoy': {
    habitats: [...STRAIT, ...TRUCE],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.42, stamina: 0.46 },
  },
  'white-pillowcase': {
    habitats: [...DAZED, ...TRUCE],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.5, stamina: 0.62 },
  },
  'early-bedtime': {
    habitats: TRUCE,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.86 },
  },
};
