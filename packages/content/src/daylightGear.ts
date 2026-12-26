import type { Bait, Rod } from './types.ts';

/**
 * The gear of Old Daylight (task 5.69.4). Cornelius Setting sells two rods: one whose bar
 * stays where it is let go, and Amberline, the twin of the Crown Prong of the Stormcrown
 * Isles: it stands on the same rung of the climb, costs the same, asks for a deed of its
 * own, and nobody needs both. The third is what the place gives at the end of its tale.
 * Names are placeholders.
 */
export const DAYLIGHT_RODS: readonly Rod[] = [
  {
    // A bar that has nothing to do with falling. One taps it over, and taps it back.
    id: 'stand-still-rod',
    name: 'Stand Still',
    description: 'It stays where you leave it. So few things do.',
    path: 'sidegrade',
    soldIn: 'old-daylight',
    price: 850_000,
    level: 130,
    stats: { lure: 70, luck: 204, control: 26, calm: 28, strength: 110_000 },
    gives: { swaps: 3 },
    effect: { kind: 'glint', colors: [0xffffff, 0xe8dcc0, 0x8a7a5c], rate: 1, burst: 12 },
  },
  {
    // A bone of no beast, worn smooth by somebody who was in no hurry.
    id: 'elder-rod',
    name: 'Elder',
    description: 'It has seen everybody slip once. It says nothing, and waits.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 1_500_000,
    level: 140,
    stats: { lure: 68, luck: 226, control: 30, calm: 32, strength: 160_000 },
    gives: { spares: 2 },
    effect: { kind: 'petals', colors: [0xfff6d8, 0xb8d060, 0x5f8a3a], rate: 1.3, burst: 13 },
  },
  {
    id: 'amberline-rod',
    name: 'Amberline',
    description: 'One evening, from end to end. There is somebody in the last piece.',
    path: 'sidegrade',
    twin: 'crown-prong-rod',
    soldIn: 'old-daylight',
    price: 3_500_000,
    level: 150,
    needs: { by: 'page', area: 'old-daylight', share: 0.5 },
    stats: { lure: 90, luck: 260, control: 33, calm: 33, strength: 180_000 },
    coat: { id: 'ambered', chance: 0.05 },
    // Where its twin strikes, it holds: a fish in amber keeps still for a moment.
    gives: {
      home: { area: 'old-daylight', coat: 'ambered', chance: 0.36 },
      hold: { chance: 0.25, seconds: 0.6 },
      heavier: 1.35,
    },
    effect: {
      kind: 'embers',
      colors: [0xffffff, 0xffe49c, 0xf0a030, 0x9a5218],
      rate: 2.8,
      burst: 16,
    },
  },
];

export const DAYLIGHT_BAITS: readonly Bait[] = [
  {
    id: 'amber-fly',
    name: 'Amber Fly',
    description: 'It has been about to land for ages. What takes it may stay as it is.',
    soldIn: 'old-daylight',
    price: 38,
    level: 130,
    coat: { id: 'ambered', chance: 0.03 },
  },
];
