import type { FishSecret } from '../types.ts';

/**
 * How the four fish of the Coin Pool are caught. No sky is seen from there and
 * nobody is there by day but whoever stayed, so no sky means anything,
 * and the hours only a little.
 */
export const UNDERSOLD_SECRETS: Readonly<Record<string, FishSecret>> = {
  'clasp-goby': {
    habitats: ['coin-pool'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.44, stamina: 0.32 },
  },
  'short-change': {
    habitats: ['coin-pool'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.55, stamina: 0.36 },
  },
  'moneybelt-eel': {
    habitats: ['coin-pool'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.58, stamina: 0.62 },
  },
  wishkeeper: {
    habitats: ['coin-pool'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'feinter'], tempo: 0.56, stamina: 0.86 },
  },
};
