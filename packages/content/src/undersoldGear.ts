import type { Bait, Bobber, Decor, LookStyle, Rod } from './types.ts';

/**
 * What the stalls of Undersold sell (`undersold.ts` says where, for how much and
 * on which nights). Three rods with one job each, all behind the main rod that
 * costs as much; the rest is for the eye, or a small joke.
 */

export const UNDERSOLD_RODS: readonly Rod[] = [
  {
    id: 'nightjar-rod',
    name: 'Nightjar Rod',
    description: 'It sleeps until dusk and then will not be quiet. Fish come up to complain.',
    path: 'sidegrade',
    soldIn: 'undersold',
    price: 120_000,
    level: 50,
    stats: { lure: 45, luck: 88, control: 18, calm: 18, strength: 3_000 },
    // From dusk to dawn fish bite a fifth sooner: of the 55 in a hundred of the wait that are left, 11.
    gives: { when: { time: ['dusk', 'night', 'dawn'], stats: { lure: 11 } } },
    effect: { kind: 'embers', colors: [0xffe9c4, 0xb49ad8, 0x4a3a6a], rate: 0.9, burst: 8 },
  },
  {
    id: 'second-knock-rod',
    name: 'Second Knock',
    description: 'The first knock is always the wind. Let it go by, and see who is really there.',
    path: 'sidegrade',
    soldIn: 'undersold',
    price: 400_000,
    level: 80,
    stats: { lure: 62, luck: 170, control: 24, calm: 24, strength: 40_000 },
    gives: { knock: 3 },
    effect: { kind: 'glint', colors: [0xfff0c0, 0xc8a040, 0x7a5a2a], rate: 0.8, burst: 10 },
  },
  {
    id: 'say-again-rod',
    name: 'Say Again',
    description:
      'Whatever you say into the shell, it says once more. Now and then, so does the sea.',
    path: 'sidegrade',
    soldIn: 'undersold',
    price: 1_750_000,
    level: 130,
    stats: { lure: 64, luck: 215, control: 28, calm: 28, strength: 100_000 },
    gives: { again: 0.2 },
    effect: { kind: 'bubbles', colors: [0xffffff, 0xffc8d8, 0xb494f4], rate: 1.4, burst: 14 },
  },
];

export const UNDERSOLD_BOBBERS: readonly Bobber[] = [
  {
    id: 'knock-knock',
    name: 'Knock Knock',
    description: 'A small front door, with a small brass knocker. Somebody will ask who is there.',
    soldIn: 'undersold',
    price: 4_000,
  },
  {
    id: 'spare-hole',
    name: 'Spare Hole',
    description: 'A hole, for when there is none to hand. It floats, and she will not say how.',
    soldIn: 'undersold',
    price: 22_000,
    effect: { kind: 'bubbles', colors: [0xb494f4, 0x5a4a8a, 0x2a2048], rate: 0.5, burst: 6 },
  },
];

/** Sold nowhere else, and a tackle shop has a better one for every use. */
export const UNDERSOLD_BAITS: readonly Bait[] = [
  {
    id: 'used-worm',
    name: 'Used Worm',
    description: 'It has been down before. It knows the way, and does not think much of it.',
    soldIn: null,
    price: 1,
    level: 1,
    stats: { lure: 2 },
  },
  {
    id: 'loud-cheese',
    name: 'Loud Cheese',
    description: 'Fish hear it before they smell it. They come sooner, and in a mood.',
    soldIn: null,
    price: 9,
    level: 5,
    stats: { lure: 14, calm: -8 },
  },
  {
    id: 'old-joke',
    name: 'Old Joke',
    description: 'Every fish has heard it. They come up slowly, and too tired to argue.',
    soldIn: null,
    price: 8,
    level: 5,
    stats: { calm: 10, lure: -8 },
  },
  {
    id: 'warm-rumour',
    name: 'Warm Rumour',
    description: 'Somebody saw a very rare one, just here. Tell it low, and wait.',
    soldIn: null,
    price: 12,
    level: 8,
    stats: { luck: 22, lure: -8 },
  },
];

const bought = (thing: string) => ({ by: 'stall', thing }) as const;

export const UNDERSOLD_DECOR: readonly Decor[] = [
  {
    id: 'jar-of-rain',
    name: 'Jar of Rain',
    kind: 'ornament',
    price: 0,
    earn: bought('jar-of-rain'),
  },
  {
    id: 'somebodys-laugh',
    name: "Somebody's Laugh",
    kind: 'ornament',
    price: 0,
    earn: bought('somebodys-laugh'),
  },
  {
    id: 'last-tuesday',
    name: 'Last Tuesday',
    kind: 'ornament',
    price: 0,
    earn: bought('last-tuesday'),
  },
  { id: 'kept-echo', name: 'Kept Echo', kind: 'ornament', price: 0, earn: bought('kept-echo') },
];

export const UNDERSOLD_LIGHTS: readonly Decor[] = [
  {
    id: 'kitchen-window',
    name: 'Kitchen Window',
    kind: 'light',
    price: 0,
    earn: bought('kitchen-window'),
    tint: 0xffc878,
  },
  {
    id: 'retired-firefly',
    name: 'Retired Firefly',
    kind: 'light',
    price: 0,
    earn: bought('retired-firefly'),
    tint: 0xc8f08a,
  },
  {
    id: 'cats-eye',
    name: "Cat's Eye",
    kind: 'light',
    price: 0,
    earn: bought('cats-eye'),
    tint: 0xffe860,
  },
  {
    id: 'spare-moon',
    name: 'Spare Moon',
    kind: 'light',
    price: 0,
    earn: bought('spare-moon'),
    tint: 0xd8ccff,
  },
];

/** What Verity Fold has, by the part of a look it goes on. */
export const UNDERSOLD_LOOKS: Readonly<
  Record<'hat' | 'glasses' | 'neck' | 'back', readonly LookStyle[]>
> = {
  hat: [
    { id: 'hatonhat', name: 'Hat on a hat', earn: bought('hatonhat') },
    { id: 'awning', name: 'Stall awning', earn: bought('awning') },
  ],
  glasses: [{ id: 'stareyes', name: 'Spare eyes', earn: bought('stareyes') }],
  neck: [{ id: 'somemedal', name: 'Medal for it', earn: bought('somemedal') }],
  back: [
    { id: 'owndoor', name: 'Front door', earn: bought('owndoor') },
    { id: 'spareshadow', name: 'Spare shadow', earn: bought('spareshadow') },
  ],
};
