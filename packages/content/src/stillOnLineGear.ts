import type { Part, Recipe } from './gearTypes.ts';
import type { Decor, Rod, Title } from './types.ts';

/**
 * What the One Still on the Line leaves (`stillOnLine.ts`). The fish itself is let go, so it
 * is not to be had. The first who land it keep its hook, each the one with their own mark on
 * it, once: it is neither sold nor traded nor made. Besides that two splinters of his rod for
 * each win, twelve of which make a rod at the bench in the Boot, and a button of his to
 * wear for the second (`looks.ts`). All of it is certain. Names are placeholders.
 */
export const STILL_PARTS: readonly Part[] = [
  {
    id: 'rod-splinter',
    name: 'Splinter of his Rod',
    description: 'As long as an oar. He will not miss it, and it still dips now and then.',
    area: 'godsdeep',
    worth: 0,
    from: { by: 'boss', boss: 'still-on-line', count: 2 },
  },
];

export const STILL_RODS: readonly Rod[] = [
  {
    // It has held the heaviest there is and given it back. A fish on it is in no hurry. In
    // luck it stays behind the Night Light, which is sold in Soundings.
    id: 'still-on-line-rod',
    name: 'Let Go',
    description: 'It has landed the heaviest thing there is, and thought better of it.',
    path: 'boss',
    soldIn: null,
    price: 0,
    worth: 7_000_000,
    level: 240,
    stats: { lure: 86, luck: 326, control: 33, calm: 34, strength: 390_000 },
    coat: { id: 'lampless', chance: 0.05 },
    gives: { hold: { chance: 0.35, seconds: 1.5 }, heavier: 1.3 },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0x9cd8e0, 0x4a7c98, 0x2a3458],
      rate: 1.4,
      burst: 15,
    },
  },
];

export const STILL_RECIPES: readonly Recipe[] = [
  {
    id: 'still-on-line-rod',
    makes: { kind: 'rod', id: 'still-on-line-rod' },
    level: 240,
    area: 'godsdeep',
    parts: [
      { id: 'rod-splinter', count: 12 },
      { id: 'tarred-twine', count: 30 },
      { id: 'star-iron', count: 6 },
    ],
    coins: 120_000,
  },
  // For whoever has the rod: two more things that splinters are good for.
  {
    id: 'small-bedside',
    makes: { kind: 'decor', id: 'small-bedside' },
    level: 240,
    area: 'godsdeep',
    parts: [
      { id: 'rod-splinter', count: 3 },
      { id: 'tarred-twine', count: 12 },
    ],
    coins: 80_000,
  },
  {
    id: 'splinter-star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 240,
    area: 'godsdeep',
    parts: [
      { id: 'rod-splinter', count: 4 },
      { id: 'silver-relic', count: 2 },
      { id: 'star-iron', count: 1 },
    ],
    coins: 180_000,
  },
];

export const STILL_DECOR: readonly Decor[] = [
  {
    id: 'its-old-hook',
    name: 'The Hook You Took Out',
    kind: 'ornament',
    price: 0,
    earn: { by: 'boss', boss: 'still-on-line', wins: 1 },
  },
  {
    id: 'small-bedside',
    name: 'Somebody, Asleep',
    kind: 'ornament',
    price: 0,
    earn: { by: 'made' },
  },
];

export const STILL_TITLES: readonly Title[] = [
  {
    id: 'let-it-go',
    name: 'Let It Go',
    earn: { by: 'boss', boss: 'still-on-line', wins: 1 },
  },
  {
    id: 'woke-nobody',
    name: 'Woke Nobody',
    earn: { by: 'boss', boss: 'still-on-line', wins: 1, unhurt: true },
  },
];
