import type { FishSecret } from '../types.ts';

/** How the fish of Owlight are caught: in the Dimwater, and in the pool of light under the Perch. */
const river = ['dimwater'] as const;
const pool = ['afterglow-pool'] as const;

export const OWLIGHT_SECRETS: Readonly<Record<string, FishSecret>> = {
  dimmet: {
    habitats: [...river, ...pool],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.25 },
  },
  'yawning-gudgeon': {
    habitats: river,
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.35, stamina: 0.4 },
  },
  'tu-whit': {
    habitats: [...river, ...pool],
    share: 1,
    prefers: { time: ['dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.5, stamina: 0.5 },
  },
  'tu-whoo': {
    habitats: [...river, ...pool],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.65 },
  },
  'the-last-of-the-light': {
    habitats: pool,
    share: 1,
    prefers: { time: ['dusk'], weather: ['clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'circler', 'diver'], tempo: 0.6, stamina: 0.9 },
  },
};
