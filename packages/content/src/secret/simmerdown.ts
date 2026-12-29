import type { FishSecret } from '../types.ts';

/** How the fish of the steeping pools of Simmerdown are caught. All live in every bath but the one for people. */
const habitats = ['steeping-pools'] as const;

export const SIMMERDOWN_SECRETS: Readonly<Record<string, FishSecret>> = {
  'slipper-loach': {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.35, stamina: 0.2 },
  },
  'scrubstone-puffer': {
    habitats,
    share: 1,
    prefers: { time: ['day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.35, stamina: 0.4 },
  },
  'teabag-tench': {
    habitats,
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.55 },
  },
  towelback: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'thrasher'], tempo: 0.5, stamina: 0.65 },
  },
  'old-lukewarm': {
    habitats,
    share: 1,
    prefers: { weather: ['rain'], time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver', 'sulker'], tempo: 0.45, stamina: 0.9 },
  },
};
