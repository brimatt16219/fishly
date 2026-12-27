import type { GoldOdds } from '../enoughTypes.ts';
import type { FishSecret } from '../types.ts';

/** How often each corner of the map to Enough comes, and when it must (`enough.ts`). The chair always has its own. */
export const GOLD_ODDS: GoldOdds = {
  fish: { chance: 0.06, sure: 25 },
  chest: { chance: 0.5, sure: 2 },
  trap: { chance: 0.03, sure: 50 },
  job: { chance: 0.2, sure: 6 },
};

/** How the fish of Enough are caught: gold before the island, and plain behind it. */
export const ENOUGH_SECRETS: Readonly<Record<string, FishSecret>> = {
  'another-gold-one': {
    habitats: ['gilt-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.3, stamina: 0.31 },
  },
  'eighteen-carp': {
    habitats: ['gilt-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.46, stamina: 0.5 },
  },
  'heavy-purse': {
    habitats: ['gilt-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.52, stamina: 0.84 },
  },
  'the-golden-mean': {
    habitats: ['gilt-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler', 'diver'], tempo: 0.6, stamina: 0.9 },
  },
  'gilt-complex': {
    habitats: ['gilt-water'],
    share: 1,
    prefers: { time: ['day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler', 'diver'], tempo: 0.64, stamina: 0.97 },
  },
  'grey-comfort': {
    habitats: ['plain-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.3 },
  },
  'brown-study': {
    habitats: ['plain-water'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.44, stamina: 0.52 },
  },
  'nothing-special': {
    habitats: ['plain-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.5, stamina: 0.82 },
  },
  'plain-truth': {
    habitats: ['plain-water'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.58, stamina: 0.9 },
  },
  'quite-enough': {
    habitats: ['plain-water'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler', 'feinter'], tempo: 0.66, stamina: 0.95 },
  },
};
