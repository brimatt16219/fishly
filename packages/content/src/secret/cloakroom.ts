import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Cloakroom are caught. Two come only while a player's own old
 * whispers swim in the pool (`src/cloakroom.ts`).
 */
export const CLOAKROOM_SECRETS: Readonly<Record<string, FishSecret>> = {
  'coat-tail': {
    habitats: ['cloak-pool', 'old-whispers'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.3, stamina: 0.25 },
  },
  'lost-glove': {
    habitats: ['cloak-pool', 'old-whispers'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['circler'], tempo: 0.32, stamina: 0.3 },
  },
  'second-thought': {
    habitats: ['cloak-pool', 'old-whispers'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.44, stamina: 0.4 },
  },
  'old-flame': {
    habitats: ['old-whispers'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'darter'], tempo: 0.46, stamina: 0.5 },
  },
  'slip-of-the-tongue': {
    habitats: ['old-whispers'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.52, stamina: 0.6 },
  },
};
