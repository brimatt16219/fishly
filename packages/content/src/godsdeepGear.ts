import type { Recipe } from './gearTypes.ts';
import type { Rod } from './types.ts';

/**
 * The gear of the Godsdeep (task 5.27). Selwyn Plumb sells three rods in Soundings: one
 * that goes down in a hurry, one that brings a night of its own, and the main one, the
 * Night Light. Old Nip lends the fourth at the end of the tale. Names are placeholders.
 */
export const GODSDEEP_RODS: readonly Rod[] = [
  {
    // All lead and no patience: what is far down is as near to it as what is not.
    id: 'dead-weight-rod',
    name: 'Dead Weight',
    description: 'It has never been any good at going up.',
    path: 'sidegrade',
    soldIn: 'godsdeep',
    price: 3_400_000,
    level: 238,
    stats: { lure: 88, luck: 262, control: 28, calm: 28, strength: 400_000 },
    gives: { plumb: 0.5, hook: 1.3 },
    effect: { kind: 'drip', colors: [0xffffff, 0x94a8c0, 0x4a5a74], rate: 1.2, burst: 13 },
  },
  {
    id: 'wick-rod',
    name: 'Wick',
    description: 'It has a small night round it, and a light in the middle of that.',
    path: 'sidegrade',
    soldIn: 'godsdeep',
    price: 4_600_000,
    level: 244,
    stats: { lure: 80, luck: 292, control: 32, calm: 34, strength: 360_000 },
    gives: { lends: { time: 'night' }, nap: 1 },
    effect: { kind: 'glint', colors: [0xffffff, 0xffe0a0, 0xe09a4e], rate: 1.6, burst: 13 },
  },
  {
    // Old Nip's. It has held for a very long time, and does not mean to stop today.
    id: 'not-today-rod',
    name: 'Not Today',
    description: 'When a line would go, it has a think, and does not.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 5_000_000,
    level: 235,
    stats: { lure: 84, luck: 318, control: 34, calm: 36, strength: 380_000 },
    gives: { hearts: { most: 1, back: 0.4 }, xp: 1.06 },
    effect: { kind: 'petals', colors: [0xffffff, 0xf0c890, 0xa8643c], rate: 1.3, burst: 14 },
  },
  {
    // A lamp by a bed. It dims as one reels, so as not to wake anybody.
    id: 'night-light-rod',
    name: 'Night Light',
    description: 'Leave it on. Somebody down there likes to know that it is.',
    path: 'main',
    soldIn: 'godsdeep',
    price: 14_000_000,
    level: 245,
    needs: { by: 'page', area: 'godsdeep', share: 0.5 },
    stats: { lure: 90, luck: 340, control: 35, calm: 34, strength: 400_000 },
    coat: { id: 'nightlit', chance: 0.05 },
    gives: {
      home: { area: 'godsdeep', coat: 'nightlit', chance: 0.31 },
      reel: { start: 0.1 },
      second: 0.25,
      heavier: 1.4,
    },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0xffe0a0, 0xffa86c, 0x7c84d8],
      rate: 2.8,
      burst: 16,
    },
  },
];

export const GODSDEEP_RECIPES: readonly Recipe[] = [
  {
    // The slower way to the third suit, for whoever would rather fish than pay.
    id: 'pressure-suit',
    makes: { kind: 'key', id: 'pressure-suit' },
    level: 10,
    area: 'godsdeep',
    parts: [
      { id: 'star-iron', count: 3 },
      { id: 'old-ice', count: 12 },
      { id: 'tarred-twine', count: 10 },
    ],
    coins: 30_000,
    xp: 24_000,
  },
];
