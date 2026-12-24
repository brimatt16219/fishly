import type { FishSecret, RarityId } from '../types.ts';

/**
 * How the fish that travel are caught, in whatever water their round has them that day
 * (`travellers.ts`). `habitats` names the one water of their page, which is nowhere.
 */
export const WAYFARER_SECRETS: Readonly<Record<string, FishSecret>> = {
  'journeyman-salmon': {
    habitats: ['on-the-way'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp', 'lugworm'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.4, stamina: 0.4 },
  },
  'poste-restante': {
    habitats: ['on-the-way'],
    share: 1,
    prefers: { weather: ['rain', 'wind', 'storm'], bait: ['glow-grub'] },
    even: ['weather'],
    fight: { behaviours: ['circler', 'darter'], tempo: 0.55, stamina: 0.5 },
  },
  'tinker-turtle': {
    habitats: ['on-the-way'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.45, stamina: 0.75 },
  },
  'big-top-ray': {
    habitats: ['on-the-way'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    even: ['time', 'weather'],
    fight: { behaviours: ['circler', 'diver', 'sulker'], tempo: 0.6, stamina: 0.85 },
  },
};

/**
 * The chance of a traveller out of all casts in the water it is in that day, by its rarity.
 * It comes off the Common fish there alone, as a wonder's does, so no other is rarer for it.
 */
export const TRAVELLER_ODDS: Readonly<Partial<Record<RarityId, number>>> = {
  uncommon: 0.04,
  rare: 0.025,
  epic: 0.012,
  legendary: 0.005,
};
