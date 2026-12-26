import type { Bait, Rod } from './types.ts';

/**
 * The gear of the Dangles (task 5.68.3). Florian Tugg sells two rods: one that minds the ends
 * of the track less than any other, and Skyhook, the twin of the Rose Window of the Sunken
 * Choir: it stands on the same rung of the climb, costs the same, asks for a deed of its own,
 * and nobody needs both. The third is what the place gives at the end of its tale. Names are
 * placeholders.
 */
export const DANGLES_RODS: readonly Rod[] = [
  {
    // Two weights on one beam. What one end lets go of, the other has already caught.
    id: 'counterweight-rod',
    name: 'Counterweight',
    description: 'Somebody else sits at the other end of it. They are very steady.',
    path: 'sidegrade',
    soldIn: 'the-dangles',
    price: 2_200_000,
    level: 186,
    stats: { lure: 72, luck: 248, control: 30, calm: 32, strength: 260_000 },
    gives: { ends: { within: 0.25, drain: 0.4 } },
    effect: { kind: 'glint', colors: [0xffffff, 0xf4c848, 0x44505c], rate: 1.4, burst: 13 },
  },
  {
    // A twitch, and then nothing. And then.
    id: 'second-bite-rod',
    name: 'Second Bite',
    description: 'The first one was only having a look. Wait.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 3_200_000,
    level: 190,
    stats: { lure: 76, luck: 272, control: 32, calm: 34, strength: 280_000 },
    gives: { follows: 0.2 },
    effect: { kind: 'drip', colors: [0xffffff, 0xf85c50, 0xd4f0ff], rate: 1.6, burst: 14 },
  },
  {
    // A small one of the great hook, on a line of its own that nobody has seen the end of.
    id: 'skyhook-rod',
    name: 'Skyhook',
    description: 'Its line goes down like any other. It also goes up.',
    path: 'sidegrade',
    twin: 'rose-window-rod',
    soldIn: 'the-dangles',
    price: 7_000_000,
    level: 190,
    needs: { by: 'page', area: 'the-dangles', share: 0.5 },
    stats: { lure: 90, luck: 318, control: 34, calm: 32, strength: 320_000 },
    coat: { id: 'cloudlit', chance: 0.05 },
    // Where light falls through its twin, this one has two ends, and now and then a fish at each.
    gives: {
      home: { area: 'the-dangles', coat: 'cloudlit', chance: 0.27 },
      again: 0.25,
      heavier: 1.35,
    },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0xd4ecff, 0xffc8d4, 0xffe49c],
      rate: 2.8,
      burst: 16,
    },
  },
];

export const DANGLES_BAITS: readonly Bait[] = [
  {
    id: 'cloudberry',
    name: 'Cloudberry',
    description: 'It grows where the ground hangs. Down here it keeps wanting to go up.',
    soldIn: 'the-dangles',
    price: 46,
    level: 185,
    stats: { lure: 12 },
    coat: { id: 'cloudlit', chance: 0.015 },
  },
];
