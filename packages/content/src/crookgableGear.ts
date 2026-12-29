import type { Bait, Bobber, Decor, LookStyle } from './types.ts';

/**
 * What the Blind Market of Crookgable sells, and the trader on its roofs (`crookgableMarket.ts`
 * says where, for how much and on which nights). All of it is for the eye or a small joke, and
 * for each bait there is a better one at a tackle shop.
 */
const bought = (thing: string) => ({ by: 'stall', thing }) as const;

export const CITY_BAITS: readonly Bait[] = [
  {
    id: 'hush-crumb',
    name: 'Hush Crumb',
    description: 'Whatever eats it says no more about it. It does not hurry, either.',
    soldIn: null,
    price: 11,
    level: 20,
    stats: { calm: 13, lure: -8 },
  },
  {
    id: 'forged-fly',
    name: 'Forged Fly',
    description: 'It has papers. No fish has ever looked at the papers.',
    soldIn: null,
    price: 12,
    level: 20,
    stats: { lure: 16, calm: -8 },
  },
  {
    id: 'secondhand-moon',
    name: 'Second-Hand Moon',
    description: 'A scale that shines like one. The rare ones come to look, in their own time.',
    soldIn: null,
    price: 16,
    level: 20,
    stats: { luck: 25, lure: -10 },
  },
  {
    id: 'loaded-question',
    name: 'Loaded Question',
    description: 'They cannot help but answer it. They come fast, and sure of themselves.',
    soldIn: null,
    price: 13,
    level: 20,
    stats: { lure: 14, control: -5 },
  },
  {
    id: 'good-excuse',
    name: 'Good Excuse',
    description: 'It holds for a while. While it does, nobody pulls too hard.',
    soldIn: null,
    price: 14,
    level: 20,
    stats: { calm: 8, luck: 8, lure: -8 },
  },
];

/** Sold on boards like those of Undersold, so they go by its name, though these are on a roof. */
export const CITY_BOBBERS: readonly Bobber[] = [
  {
    id: 'loose-brick',
    name: 'Loose Brick',
    description: 'There is something behind it. It is always the sea.',
    soldIn: 'undersold',
    price: 9_000,
  },
  {
    id: 'spare-key',
    name: 'Spare Key',
    description: 'It opens nothing you have yet. It floats, so as to be found.',
    soldIn: 'undersold',
    price: 14_000,
  },
  {
    id: 'dark-lantern',
    name: 'Dark Lantern',
    description: 'It has a small shutter, and it shuts it when you look.',
    soldIn: 'undersold',
    price: 26_000,
    effect: { kind: 'embers', colors: [0xff9aa4, 0xb84a6a, 0x4a2048], rate: 0.5, burst: 6 },
  },
];

export const CITY_DECOR: readonly Decor[] = [
  {
    id: 'shut-door',
    name: 'Shut Door',
    kind: 'ornament',
    price: 0,
    earn: bought('shut-door'),
  },
  {
    id: 'little-watch',
    name: 'Little Watch',
    kind: 'ornament',
    price: 0,
    earn: bought('little-watch'),
  },
  {
    id: 'sack-of-names',
    name: 'Sack of Names',
    kind: 'ornament',
    price: 0,
    earn: bought('sack-of-names'),
  },
];
export const CITY_LIGHTS: readonly Decor[] = [
  {
    id: 'purple-chimney',
    name: 'Purple Chimney',
    kind: 'light',
    price: 0,
    earn: bought('purple-chimney'),
    tint: 0xc08aff,
  },
  {
    id: 'short-story',
    name: 'Short Story',
    kind: 'light',
    price: 0,
    earn: bought('short-story'),
    tint: 0xff6a70,
  },
];

/** What Seraphine Veil has, by the part of a look it goes on. */
export const CITY_LOOKS: Readonly<
  Record<'hat' | 'glasses' | 'neck' | 'back', readonly LookStyle[]>
> = {
  hat: [
    { id: 'deephood', name: 'Deep hood', earn: bought('deephood') },
    { id: 'weathercock', name: 'Weathercock', earn: bought('weathercock') },
  ],
  glasses: [{ id: 'halfmask', name: 'Half mask', earn: bought('halfmask') }],
  neck: [{ id: 'hushscarf', name: 'High scarf', earn: bought('hushscarf') }],
  back: [{ id: 'roofcloak', name: 'Roof cloak', earn: bought('roofcloak') }],
};
