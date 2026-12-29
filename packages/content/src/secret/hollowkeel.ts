import type { FishSecret } from '../types.ts';

/** How the fish of the cove of Hollowkeel are caught. All live in the one water, round the wreck. */
const habitats = ['drowned-cove'] as const;

export const HOLLOWKEEL_SECRETS: Readonly<Record<string, FishSecret>> = {
  bilgewink: {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.35, stamina: 0.2 },
  },
  'dead-reckoner': {
    habitats,
    share: 1,
    prefers: { time: ['day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.4, stamina: 0.35 },
  },
  'boarding-pike': {
    habitats,
    share: 1,
    prefers: { weather: ['fog', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.55, stamina: 0.45 },
  },
  grogbelly: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.5, stamina: 0.65 },
  },
  skelecanth: {
    habitats,
    share: 1,
    prefers: { weather: ['fog'], time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.5, stamina: 0.85 },
  },
};
