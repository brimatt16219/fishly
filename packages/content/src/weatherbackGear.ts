import type { Part, Recipe } from './gearTypes.ts';
import type { Decor, Rod, Title } from './types.ts';

/**
 * What the Weatherback leaves (`weatherback.ts`): two scales of weather for each
 * win, twelve of which make its rod at the bench in the Boot, and something to keep
 * for the first, the second (a hat, in `looks.ts`) and an almost untouched win. All
 * of it is certain. Names are placeholders.
 */
export const WEATHERBACK_PARTS: readonly Part[] = [
  {
    id: 'weather-scale',
    name: 'Weather Scale',
    description: 'Hold it to your ear. It is raining in there.',
    area: 'stormcrown-isles',
    worth: 0,
    from: { by: 'boss', boss: 'weatherback', count: 2 },
  },
];

export const WEATHERBACK_RODS: readonly Rod[] = [
  {
    // In bad weather the fish comes some of the way by itself. In coins and luck it stays
    // behind the Crown Prong, which is sold on the Isles.
    id: 'weatherback-rod',
    name: 'Fair Wind Following',
    description: 'In bad weather it leans the way you were going to pull.',
    path: 'boss',
    soldIn: null,
    price: 0,
    worth: 1_300_000,
    level: 145,
    stats: { lure: 68, luck: 216, control: 32, calm: 32, strength: 150_000 },
    coat: { id: 'overcast', chance: 0.05 },
    gives: { tow: { weather: ['wind', 'rain', 'storm'], seconds: 2, start: 0.12 } },
    effect: {
      kind: 'drip',
      colors: [0xffffff, 0xc8dcf0, 0x7a94c0, 0xffe070],
      rate: 2.2,
      burst: 15,
    },
  },
];

export const WEATHERBACK_RECIPES: readonly Recipe[] = [
  {
    id: 'weatherback-rod',
    makes: { kind: 'rod', id: 'weatherback-rod' },
    level: 145,
    area: 'stormcrown-isles',
    parts: [
      { id: 'weather-scale', count: 12 },
      { id: 'torn-sailcloth', count: 12 },
      { id: 'star-iron', count: 3 },
    ],
    coins: 60_000,
  },
  // For whoever has the rod: two more things that scales are good for.
  {
    id: 'cloud-on-a-string',
    makes: { kind: 'decor', id: 'cloud-on-a-string' },
    level: 145,
    area: 'stormcrown-isles',
    parts: [
      { id: 'weather-scale', count: 3 },
      { id: 'tarred-twine', count: 10 },
    ],
    coins: 40_000,
  },
  {
    id: 'weather-star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 145,
    area: 'stormcrown-isles',
    parts: [
      { id: 'weather-scale', count: 4 },
      { id: 'silver-relic', count: 2 },
      { id: 'star-iron', count: 1 },
    ],
    coins: 150_000,
  },
];

export const WEATHERBACK_DECOR: readonly Decor[] = [
  {
    // The weather over it is the weather over the game, every day anew.
    id: 'small-weatherback',
    name: 'Small Weatherback',
    kind: 'ornament',
    price: 0,
    earn: { by: 'boss', boss: 'weatherback', wins: 1 },
  },
  {
    id: 'cloud-on-a-string',
    name: 'Cloud on a String',
    kind: 'ornament',
    price: 0,
    earn: { by: 'made' },
  },
];

export const WEATHERBACK_TITLES: readonly Title[] = [
  {
    id: 'fair-weather-friend',
    name: 'Fair Weather Friend',
    earn: { by: 'boss', boss: 'weatherback', wins: 1 },
  },
  {
    id: 'not-a-drop',
    name: 'Not a Drop',
    earn: { by: 'boss', boss: 'weatherback', wins: 1, unhurt: true },
  },
];
