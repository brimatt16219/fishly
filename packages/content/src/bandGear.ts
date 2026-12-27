import type { Recipe } from './gearTypes.ts';
import type { AreaId, Bait, Rod, Season } from './types.ts';

/**
 * Two families of rods and two kinds of bait (task 5.64), beside the rods of `lateGear.ts`.
 *
 * - **Instruments.** Whoever fishes with one near others who do is in a band: a little more
 *   XP for all of them (`BAND`). Each has a gift of its own besides. Older rods that make
 *   music play along (`plays`), so that nobody needs a new one to join in.
 * - **Warm rods.** Plain enough anywhere, and at home in the cold (`COLD`): what they are for
 *   is under `inCold`.
 *
 * None multiplies luck, and none is better in coins than the main rod before it. Names are
 * placeholders.
 */

/** What an instrument beside other instruments brings: so much more XP for each other player of one, up to `most`. */
export const BAND = { xp: 0.03, most: 3, radius: 10 } as const;

/** Where it is cold, as far as a rod cares: always in these places, and everywhere in this season. */
export const COLD: { areas: readonly AreaId[]; season: Season } = {
  areas: ['frostspire-reach'],
  season: 'winter',
};

export const BAND_RODS: readonly Rod[] = [
  {
    id: 'tin-banjo-rod',
    name: 'Biscuit Tin Banjo',
    description: 'It knows one tune. By the third time round, so does the fish.',
    path: 'sidegrade',
    soldIn: 'swelter',
    price: 780_000,
    level: 98,
    stats: { lure: 62, luck: 186, control: 24, calm: 24, strength: 36_000 },
    gives: { plays: 'strings', refrain: 3 },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe49c, 0xe0555c], rate: 1.2, burst: 12 },
  },
  {
    id: 'soup-drum-rod',
    name: 'Soup Drum',
    description: 'A good roll on it, and the next one comes on before it is called.',
    path: 'sidegrade',
    soldIn: 'stormcrown-isles',
    price: 1_700_000,
    level: 143,
    stats: { lure: 66, luck: 224, control: 28, calm: 28, strength: 140_000 },
    gives: { plays: 'drum', encore: { every: 4, wait: 0.2 } },
    effect: { kind: 'drip', colors: [0xffffff, 0xf08a3c, 0x8fc4de], rate: 1.4, burst: 13 },
  },
  {
    // What goes out of it comes in again.
    id: 'squeezebox-rod',
    name: 'Long Squeezebox',
    description: 'It breathes out, and there goes your fish. Wait. It breathes in again.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 2_700_000,
    level: 196,
    stats: { lure: 78, luck: 244, control: 28, calm: 28, strength: 260_000 },
    gives: { plays: 'reeds', returns: 0.5 },
    effect: { kind: 'embers', colors: [0xffffff, 0xf7aebf, 0xb494f4], rate: 1.6, burst: 14 },
  },
];

export const WARM_RODS: readonly Rod[] = [
  {
    id: 'bed-warmer-rod',
    name: 'Bed Warmer',
    description: 'A copper pan of coals on a stick. People stand nearer to you than they did.',
    path: 'sidegrade',
    soldIn: 'frostspire-reach',
    price: 540_000,
    level: 90,
    stats: { lure: 54, luck: 176, control: 24, calm: 26, strength: 34_000 },
    gives: { inCold: { stats: { lure: 14 } }, hearth: { wait: 0.92, radius: 7 } },
    effect: { kind: 'embers', colors: [0xffffff, 0xffc890, 0xf08a3c], rate: 1.4, burst: 12 },
  },
  {
    id: 'toasting-fork-rod',
    name: 'Toasting Fork',
    description: 'Bait is a cold supper. This is the same supper, done on both sides.',
    path: 'crafted',
    soldIn: null,
    price: 0,
    worth: 900_000,
    level: 106,
    stats: { lure: 60, luck: 188, control: 24, calm: 28, strength: 45_000 },
    gives: { inCold: { bait: { kept: 0.35, stronger: 1.3 } } },
    effect: { kind: 'embers', colors: [0xfff8e2, 0xffd27a, 0xb85a24], rate: 1.2, burst: 12 },
  },
  {
    id: 'stovepipe-rod',
    name: 'Stovepipe',
    description: 'It draws well. In a frost no hand on it ever goes numb, and little slips.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 1_500_000,
    level: 134,
    earn: { by: 'asked', person: 'signe', count: 35 },
    stats: { lure: 68, luck: 214, control: 28, calm: 28, strength: 110_000 },
    gives: { inCold: { reel: { drain: 0.72, slack: 1.5 } } },
    effect: { kind: 'embers', colors: [0xffffff, 0xffa85a, 0x6f7c8a], rate: 1.6, burst: 13 },
  },
];

export const BAND_BAITS: readonly Bait[] = [
  {
    // The one that helps at the reel.
    id: 'treacle-toffee',
    name: 'Treacle Toffee',
    description: 'It is hard to pull away with your teeth stuck together. Ask anybody.',
    soldIn: 'lanternquay',
    price: 16,
    level: 58,
    stats: { lure: -10 },
    gives: { reel: { start: 0.08, drain: 0.85 } },
  },
  {
    // The one that calls a great fish.
    id: 'dinner-gong',
    name: 'Dinner Gong',
    description: 'Small, brass, and struck once. Something far down puts its napkin on.',
    soldIn: 'lanternquay',
    price: 34,
    level: 128,
    stats: { lure: -8 },
    calls: { chance: 0.12, counts: 2 },
  },
];

export const BAND_RECIPES: readonly Recipe[] = [
  {
    id: 'toasting-fork-rod',
    makes: { kind: 'rod', id: 'toasting-fork-rod' },
    level: 106,
    area: 'frostspire-reach',
    parts: [
      { id: 'warm-marrow', count: 12 },
      { id: 'bone-splinter', count: 6 },
      { id: 'tarred-twine', count: 10 },
      { id: 'star-rime', count: 2 },
    ],
    coins: 240_000,
    xp: 12_000,
  },
  {
    id: 'squeezebox-rod',
    makes: { kind: 'rod', id: 'squeezebox-rod' },
    level: 196,
    area: 'sunken-choir',
    parts: [
      { id: 'singing-reed', count: 16 },
      { id: 'torn-sailcloth', count: 12 },
      { id: 'copper-nail', count: 20 },
      { id: 'star-iron', count: 4 },
      { id: 'drowned-silver', count: 2 },
    ],
    coins: 900_000,
    xp: 30_000,
  },
];
