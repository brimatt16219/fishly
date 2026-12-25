import type { Bait, Rod } from './types.ts';

/**
 * The rods of the Stormcrown Isles (task 5.22). Alaric Tine sells the main one, the
 * Crown Prong, to whoever has held it up in a storm, and a plain strong one beside it.
 * The Weatherwise comes from a cat, and the Count of Seven at the end of the tale.
 * Names are placeholders.
 */
export const STORM_RODS: readonly Rod[] = [
  {
    // For whoever would sooner have a rope: nothing in the first six areas is too heavy for it.
    id: 'mooring-rod',
    name: 'Mooring Line',
    description: 'It has held ships. A fish is a small ship that disagrees.',
    path: 'sidegrade',
    soldIn: 'stormcrown-isles',
    price: 900_000,
    level: 138,
    stats: { lure: 50, luck: 170, control: 34, calm: 32, strength: 200_000 },
    gives: { heavier: 1.5, giants: 1.5 },
    effect: { kind: 'glint', colors: [0xfff2b0, 0xc8b070, 0x5a6b78], rate: 1.2, burst: 12 },
  },
  {
    // One mood for each weather, and none of them bad.
    id: 'weatherwise-rod',
    name: 'Weatherwise',
    description: 'It knows what the sky is about to do, and has dressed for it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 900_000,
    level: 135,
    stats: { lure: 64, luck: 196, control: 28, calm: 28, strength: 90_000 },
    gives: {
      byWeather: {
        clear: { luck: 30 },
        wind: { lure: 24 },
        rain: { lure: 14, luck: 14 },
        fog: { calm: 10, luck: 10 },
        storm: { control: 8, luck: 24 },
      },
    },
    effect: { kind: 'drip', colors: [0xffffff, 0xffd84a, 0x7cc8f6], rate: 1.4, burst: 13 },
  },
  {
    // What was too even to be a wave.
    id: 'count-of-seven-rod',
    name: 'Count of Seven',
    description: 'Six it lets go by. For the seventh it takes its hat off.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 1_400_000,
    level: 135,
    stats: { lure: 66, luck: 222, control: 30, calm: 32, strength: 150_000 },
    gives: { seventh: { every: 7 }, xp: 1.05 },
    effect: { kind: 'glint', colors: [0xffffff, 0x9fd8e8, 0xffd84a], rate: 1.6, burst: 14 },
  },
  {
    // A splinter of the crown on a stick. Lightning knows it, and leaves some of itself on the fish.
    id: 'crown-prong-rod',
    name: 'Crown Prong',
    description: 'It was part of something once, and the lightning has not forgotten.',
    path: 'main',
    soldIn: 'stormcrown-isles',
    price: 3_500_000,
    level: 150,
    needs: { by: 'page', area: 'stormcrown-isles', share: 0.5 },
    stats: { lure: 88, luck: 262, control: 34, calm: 32, strength: 180_000 },
    coat: { id: 'thundermarked', chance: 0.05 },
    gives: {
      home: { area: 'stormcrown-isles', coat: 'thundermarked', chance: 0.36 },
      strike: { chance: 0.25, seconds: 0.6 },
      heavier: 1.35,
    },
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xfff0a0, 0xffc83d, 0x5a6b9c],
      rate: 2.8,
      burst: 16,
    },
  },
];

export const STORM_BAITS: readonly Bait[] = [
  {
    id: 'thunder-shrimp',
    name: 'Thunder Shrimp',
    description: 'It clicks. Fish that bite in a storm think that there is one.',
    soldIn: 'stormcrown-isles',
    price: 34,
    level: 135,
    lends: { weather: 'storm' },
  },
];
