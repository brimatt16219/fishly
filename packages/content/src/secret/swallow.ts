import type { FishSecret } from '../types.ts';

const POOL = 'belly-pool';
const BERTHS = 'berth-water';

/**
 * How the eight who live in the Swallow are caught. She is under water for most of
 * the time and nobody aboard can say what the sky does, so no weather means anything,
 * and the hours only a little: they go by the lamps, which are never put out.
 */
export const SWALLOW_SECRETS: Readonly<Record<string, FishSecret>> = {
  'lint-loach': {
    habitats: [POOL, BERTHS],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.42, stamina: 0.3 },
  },
  'slipper-sole': {
    habitats: [POOL, BERTHS],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.4, stamina: 0.38 },
  },
  'backstairs-eel': {
    habitats: [POOL, BERTHS],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.55, stamina: 0.44 },
  },
  'doily-skate': {
    habitats: [POOL, BERTHS],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.52, stamina: 0.42 },
  },
  'mantel-carp': {
    habitats: [POOL],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.64 },
  },
  wicksup: {
    habitats: [POOL, BERTHS],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.62, stamina: 0.56 },
  },
  gampfish: {
    habitats: [POOL],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'sulker', 'feinter'], tempo: 0.6, stamina: 0.76 },
  },
  'the-long-stay': {
    habitats: [POOL],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.58, stamina: 0.94 },
  },
};
