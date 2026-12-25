import type { Part, Recipe } from './gearTypes.ts';
import type { Decor, Rod, Title } from './types.ts';

/**
 * What Clamorne leaves (`clamorne.ts`): two shards of the old bell for each win, twelve of
 * which make its rod at the bench in the Boot, and something to keep for the first, the
 * second (the bell itself, as a hat, in `looks.ts`) and an almost untouched win. All of it
 * is certain. Names are placeholders.
 */
export const CLAMORNE_PARTS: readonly Part[] = [
  {
    id: 'bell-shard',
    name: 'Bell Shard',
    description: 'Tap it. The rest of the bell answers, wherever it is now.',
    area: 'sunken-choir',
    worth: 0,
    from: { by: 'boss', boss: 'clamorne', count: 2 },
  },
];

export const CLAMORNE_RODS: readonly Rod[] = [
  {
    // What it brings up comes again now and then, as an echo does. In coins and luck it stays
    // behind the Rose Window, which is sold in the Dry Dock.
    id: 'clamorne-rod',
    name: 'Said Twice',
    description: 'You heard it the first time. It says it again, in case.',
    path: 'boss',
    soldIn: null,
    price: 0,
    worth: 2_700_000,
    level: 188,
    stats: { lure: 80, luck: 262, control: 33, calm: 34, strength: 260_000 },
    coat: { id: 'bellcast', chance: 0.05 },
    gives: { again: 0.12 },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0xffe49c, 0xc89a3c, 0x4c8c74],
      rate: 2,
      burst: 15,
    },
  },
];

export const CLAMORNE_RECIPES: readonly Recipe[] = [
  {
    id: 'clamorne-rod',
    makes: { kind: 'rod', id: 'clamorne-rod' },
    level: 188,
    area: 'sunken-choir',
    parts: [
      { id: 'bell-shard', count: 12 },
      { id: 'tarred-twine', count: 24 },
      { id: 'star-iron', count: 5 },
    ],
    coins: 90_000,
  },
  // For whoever has the rod: two more things that shards are good for.
  {
    id: 'bell-with-legs',
    makes: { kind: 'decor', id: 'bell-with-legs' },
    level: 188,
    area: 'sunken-choir',
    parts: [
      { id: 'bell-shard', count: 3 },
      { id: 'tarred-twine', count: 12 },
    ],
    coins: 60_000,
  },
  {
    id: 'bell-star-relic',
    makes: { kind: 'relic', id: 'star-relic' },
    level: 188,
    area: 'sunken-choir',
    parts: [
      { id: 'bell-shard', count: 4 },
      { id: 'silver-relic', count: 2 },
      { id: 'star-iron', count: 1 },
    ],
    coins: 180_000,
  },
];

export const CLAMORNE_DECOR: readonly Decor[] = [
  {
    id: 'small-clamorne',
    name: 'Small Clamorne',
    kind: 'ornament',
    price: 0,
    earn: { by: 'boss', boss: 'clamorne', wins: 1 },
  },
  {
    id: 'bell-with-legs',
    name: 'Bell with Legs',
    kind: 'ornament',
    price: 0,
    earn: { by: 'made' },
  },
];

export const CLAMORNE_TITLES: readonly Title[] = [
  {
    id: 'found-it-a-house',
    name: 'Found It a House',
    earn: { by: 'boss', boss: 'clamorne', wins: 1 },
  },
  {
    id: 'heard-nothing',
    name: 'Heard Nothing',
    earn: { by: 'boss', boss: 'clamorne', wins: 1, unhurt: true },
  },
];
