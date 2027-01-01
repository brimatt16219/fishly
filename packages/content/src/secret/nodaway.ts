import type { FishSecret } from '../types.ts';

/**
 * How the fish of Nodaway are caught: in the sky under the edge, in the pond in the air, and in the
 * hollow of the rock. The crater, and the waters of Hush, the Moon Basin and the Toll Rock, have
 * those that they always had (`lateIsles.ts`).
 */
const sky = ['star-deep', 'heart-water'] as const;

export const NODAWAY_SECRETS: Readonly<Record<string, FishSecret>> = {
  'nearly-a-star': {
    habitats: ['star-deep', 'hung-water', 'heart-water'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'drifter'], tempo: 0.46, stamina: 0.5 },
  },
  'unfallen-perch': {
    habitats: ['hung-water', 'star-deep', 'heart-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm', 'shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.56, stamina: 0.66 },
  },
  'milky-wade': {
    habitats: sky,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.68, stamina: 0.86 },
  },
  'the-night-shift': {
    habitats: sky,
    share: 1,
    prefers: { time: ['night'], weather: ['clear'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'circler', 'feinter'], tempo: 0.74, stamina: 1 },
  },
  'the-passenger': {
    habitats: ['heart-water'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.6, stamina: 1 },
  },
};
