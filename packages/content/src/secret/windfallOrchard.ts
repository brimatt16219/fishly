import type { FishSecret } from '../types.ts';

/**
 * How the fish of Windfall Orchard are caught. All live in the one stream, and
 * most come up only among fallen fruit (`under`), so what a player shakes down
 * decides what bites. A trap brings up the two that are always about.
 */
const habitats = ['windfall-stream', 'wild-stream'] as const;

export const WINDFALL_ORCHARD_SECRETS: Readonly<Record<string, FishSecret>> = {
  stalkling: {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.25 },
  },
  leafturn: {
    habitats,
    share: 1,
    prefers: { season: ['autumn'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.35, stamina: 0.3 },
  },
  'russet-rudd': {
    habitats,
    under: ['apple', 'golden'],
    share: 4,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.4, stamina: 0.35 },
  },
  coreling: {
    habitats,
    under: ['apple', 'golden'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.55, stamina: 0.5 },
  },
  pearbelly: {
    habitats,
    under: ['pear', 'golden'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.45 },
  },
  waspwaist: {
    habitats,
    under: ['pear', 'golden'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], season: ['summer'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.68, stamina: 0.45 },
  },
  'damson-loach': {
    habitats,
    under: ['plum', 'golden'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.4 },
  },
  stonedrop: {
    habitats,
    under: ['plum', 'golden'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.55, stamina: 0.7 },
  },
  'the-unpicked': {
    habitats,
    under: ['apple', 'pear', 'plum', 'golden'],
    share: 1,
    prefers: { season: ['autumn'], time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'sulker', 'diver'], tempo: 0.55, stamina: 0.85 },
  },
};
