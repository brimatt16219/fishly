import type { FishSecret } from '../types.ts';

/** How the fish in the shade of Long Legs are caught: from its decks, through its floor, or on the top hook of a winch. */
const habitats = ['under-the-legs'] as const;

export const LONG_LEGS_SECRETS: Readonly<Record<string, FishSecret>> = {
  splinterback: {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.3 },
  },
  pailmouth: {
    habitats,
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.35, stamina: 0.4 },
  },
  ropewalker: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.5, stamina: 0.5 },
  },
  'washline-wrasse': {
    habitats,
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.55, stamina: 0.35 },
  },
  stiltstander: {
    habitats,
    share: 1,
    prefers: { weather: ['fog', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.5, stamina: 0.6 },
  },
  plumbline: {
    habitats,
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'circler'], tempo: 0.55, stamina: 0.75 },
  },
  'old-counterweight': {
    habitats,
    share: 1,
    prefers: { time: ['night'], season: ['winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.5, stamina: 0.95 },
  },
};

/** What the deeper hooks bring up is never on a line, so there is no fight to tell of. */
const NO_FIGHT = { behaviours: ['sulker'], tempo: 0, stamina: 0 } as const;

export const WINCH_SECRETS: Readonly<Record<string, FishSecret>> = {
  mopstar: {
    habitats: ['half-rope'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: NO_FIGHT,
  },
  'cooper-shrimp': {
    habitats: ['half-rope'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    even: ['time'],
    fight: NO_FIGHT,
  },
  mittenclaw: {
    habitats: ['half-rope'],
    share: 1,
    prefers: { season: ['winter', 'autumn'], bait: ['peeler-crab'] },
    fight: NO_FIGHT,
  },
  'cellar-pig': {
    habitats: ['long-rope'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: NO_FIGHT,
  },
  'cobweb-crab': {
    habitats: ['long-rope'],
    share: 1,
    prefers: { season: ['summer', 'autumn'], bait: ['shore-shrimp'] },
    even: ['season'],
    fight: NO_FIGHT,
  },
  'gramophone-whelk': {
    habitats: ['long-rope'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: NO_FIGHT,
  },
  'nightcap-octopus': {
    habitats: ['long-rope'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub', 'eel-strip'] },
    fight: NO_FIGHT,
  },
};
