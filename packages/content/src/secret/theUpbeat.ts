import type { FishSecret } from '../types.ts';

/** How the fish of the Upbeat are caught: under the cloud, in its dry middle, or while it hums there. */
const CLOUD = ['under-the-cloud'] as const;
const DRY = ['dry-middle'] as const;
const HUM = ['humming-middle'] as const;

export const UPBEAT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'baton-sprat': {
    habitats: [...CLOUD, ...DRY, ...HUM],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.32, stamina: 0.26 },
  },
  'counted-dace': {
    habitats: [...CLOUD, ...DRY, ...HUM],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.34, stamina: 0.3 },
  },
  'dry-humour': {
    habitats: [...DRY, ...HUM],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    fight: { behaviours: ['feinter'], tempo: 0.38, stamina: 0.38 },
  },
  'boot-note': {
    habitats: HUM,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.42, stamina: 0.54 },
  },
  'any-moment-now': {
    habitats: [...CLOUD, ...HUM],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.46, stamina: 0.72 },
  },
};
