import type { FishSecret } from '../types.ts';

/** How the fish between the rocks of Seven Alone are caught. All live in the one water. */
const habitats = ['between-neighbours'] as const;

export const SEVEN_ALONE_SECRETS: Readonly<Record<string, FishSecret>> = {
  afteryou: {
    habitats,
    share: 1.1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.25 },
  },
  'hermit-sprat': {
    habitats,
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.25 },
  },
  standoffish: {
    habitats,
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'darter'], tempo: 0.5, stamina: 0.4 },
  },
  letterskate: {
    habitats,
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.45, stamina: 0.45 },
  },
  'second-voice': {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.55, stamina: 0.55 },
  },
  'bottled-reply': {
    habitats,
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'leaper'], tempo: 0.55, stamina: 0.7 },
  },
  'the-eighth': {
    habitats,
    share: 1,
    prefers: { weather: ['fog'], season: ['summer'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.5, stamina: 0.9 },
  },
};
