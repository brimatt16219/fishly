import type { FishSecret } from '../types.ts';

/** How the four fish of the Room Below are caught. No sky is seen from there, so none of them minds the hour or the weather. */
export const ROOM_BELOW_SECRETS: Readonly<Record<string, FishSecret>> = {
  'wick-minnow': {
    habitats: ['still-water'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.45, stamina: 0.3 },
  },
  'stair-loach': {
    habitats: ['still-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.5 },
  },
  roofslater: {
    habitats: ['still-water'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'thrasher', 'diver'], tempo: 0.6, stamina: 0.85 },
  },
  longvigil: {
    habitats: ['still-water'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter', 'feinter'], tempo: 0.65, stamina: 1 },
  },
};
