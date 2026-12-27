import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Dregs are caught, for the server alone. It is water for a
 * first rod: the two Common ones want nothing, and nothing but the shark is
 * heavier than what a beginner's line holds. The rest of the town's fish come
 * with the Drop and the bilges (task 5.67.5).
 */
const habitats = ['dregs'] as const;

export const LASHINGS_SECRETS: Readonly<Record<string, FishSecret>> = {
  'scupper-goby': {
    habitats,
    share: 1.1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.22 },
  },
  'rustcoat-rockfish': {
    habitats,
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['sulker'], tempo: 0.32, stamina: 0.32 },
  },
  'lodger-blenny': {
    habitats,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.4 },
  },
  'ensign-fry': {
    habitats,
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.32 },
  },
  swabtail: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.42, stamina: 0.42 },
  },
  'peg-leg-crab': {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.48, stamina: 0.55 },
  },
  'roundshot-puffer': {
    habitats,
    share: 1,
    prefers: { weather: ['fog', 'storm', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.46, stamina: 0.6 },
  },
  'blinker-shark': {
    habitats,
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.58, stamina: 0.78 },
  },
};

/**
 * What lives in the Drop and in the bilge behind the soup (task 5.67.5). It goes with
 * one's rod as the Dregs do, but its two greatest want a strong line. The Common ones of
 * each want nothing, so that something bites there at any hour.
 */
const drop = ['drop'] as const;
const bilge = ['bilge'] as const;

export const LASHINGS_BELOW_SECRETS: Readonly<Record<string, FishSecret>> = {
  'lowlight-cod': {
    habitats: drop,
    share: 1,
    prefers: { bait: ['ships-biscuit'] },
    fight: { behaviours: ['drifter'], tempo: 0.36, stamina: 0.3 },
  },
  'four-of-soles': {
    habitats: drop,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.34, stamina: 0.3 },
  },
  'two-lump-crab': {
    habitats: drop,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['ships-biscuit'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.4, stamina: 0.4 },
  },
  'last-post-eel': {
    habitats: drop,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.42, stamina: 0.44 },
  },
  'gilt-tooth-wrasse': {
    habitats: drop,
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.5, stamina: 0.58 },
  },
  'figurehead-grouper': {
    habitats: drop,
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['ships-biscuit'] },
    fight: { behaviours: ['diver', 'circler'], tempo: 0.54, stamina: 0.76 },
  },
  'good-holding': {
    habitats: drop,
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['ships-biscuit'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.6, stamina: 0.94 },
  },
  'reward-offered': {
    habitats: drop,
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['ships-biscuit'] },
    fight: {
      behaviours: ['darter', 'feinter', 'circler'],
      tempo: 0.72,
      stamina: 1,
      own: 'fins-up',
    },
  },
  'grumbling-loach': {
    habitats: bilge,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.34, stamina: 0.24 },
  },
  'tally-shrimp': {
    habitats: bilge,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.44, stamina: 0.34 },
  },
  'after-you-leech': {
    habitats: bilge,
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['ships-biscuit'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.46, stamina: 0.55 },
  },
};
