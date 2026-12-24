import type { Part, Recipe } from './gearTypes.ts';
import type { Bobber, Decor, Rod, Title } from './types.ts';

/**
 * What Orrowen leaves (`orrowen.ts`): two tines of its antlers for each win,
 * twelve of which make its rod at the bench in the Boot, and for the first,
 * the second and an almost untouched win something to keep. All of it is
 * certain. Names are placeholders.
 */
export const ORROWEN_PARTS: readonly Part[] = [
  {
    id: 'hart-tine',
    name: 'Hart Tine',
    description: 'The tip of an antler. It is ice, and it has buds on it.',
    area: 'frostspire-reach',
    worth: 0,
    from: { by: 'boss', boss: 'orrowen', count: 2 },
  },
];

export const ORROWEN_RODS: readonly Rod[] = [
  {
    // It changes what the hand does: let go, and the bar stands still for a moment before it
    // falls, so one steps along the track instead of holding oneself up on it. In coins and
    // luck it stays behind the rods sold on the Reach.
    id: 'orrowen-rod',
    name: 'Listening Bough',
    description: 'Let go of it, and it stands still to hear what you will do next.',
    path: 'boss',
    soldIn: null,
    price: 0,
    worth: 500_000,
    level: 100,
    stats: { lure: 62, luck: 180, control: 24, calm: 24, strength: 60_000 },
    gives: { stands: 0.6 },
    effect: {
      kind: 'embers',
      colors: [0xfff8e2, 0xffd27a, 0x8ff2ff, 0x4a7eae],
      rate: 2,
      burst: 15,
    },
  },
];

export const ORROWEN_RECIPES: readonly Recipe[] = [
  {
    id: 'orrowen-rod',
    makes: { kind: 'rod', id: 'orrowen-rod' },
    level: 100,
    area: 'frostspire-reach',
    parts: [
      { id: 'hart-tine', count: 12 },
      { id: 'old-ice', count: 8 },
      { id: 'warm-marrow', count: 4 },
    ],
    coins: 30_000,
  },
  // For whoever has the rod: two more things that tines are good for.
  {
    id: 'winter-wood',
    makes: { kind: 'decor', id: 'winter-wood' },
    level: 100,
    area: 'frostspire-reach',
    parts: [
      { id: 'hart-tine', count: 3 },
      { id: 'old-ice', count: 6 },
    ],
    coins: 20_000,
  },
  {
    id: 'hart-star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 110,
    area: 'frostspire-reach',
    parts: [
      { id: 'hart-tine', count: 4 },
      { id: 'silver-relic', count: 2 },
      { id: 'star-rime', count: 1 },
    ],
    coins: 150_000,
  },
];

export const ORROWEN_BOBBERS: readonly Bobber[] = [
  {
    id: 'lit-antlers',
    name: 'Lit Antlers',
    description: 'At a bite it lifts its head. Something small hangs in it and shines.',
    soldIn: null,
    price: 0,
    earn: { by: 'boss', boss: 'orrowen', wins: 2 },
    effect: {
      kind: 'embers',
      colors: [0xfff8e2, 0xffd27a, 0x8ff2ff],
      rate: 2.2,
      burst: 16,
    },
  },
];

export const ORROWEN_DECOR: readonly Decor[] = [
  {
    id: 'hart-under-glass',
    name: 'Hart Under Glass',
    kind: 'ornament',
    price: 0,
    earn: { by: 'boss', boss: 'orrowen', wins: 1 },
  },
  { id: 'winter-wood', name: 'Winter Wood', kind: 'ornament', price: 0, earn: { by: 'made' } },
];

export const ORROWEN_TITLES: readonly Title[] = [
  { id: 'bowed-to', name: 'Bowed To', earn: { by: 'boss', boss: 'orrowen', wins: 1 } },
  {
    id: 'light-of-foot',
    name: 'Light of Foot',
    earn: { by: 'boss', boss: 'orrowen', wins: 1, unhurt: true },
  },
];
