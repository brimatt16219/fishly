import type { Rod } from './types.ts';

/**
 * Lanternquay sells three rods, each simply better than the last. Coral Steps
 * sells five: three specialists, each the best at one thing and poor at
 * another, and two all-round ones on the main path. The dearest shows what
 * later rods bring: a coat of its own for the fish it lands, and more light.
 * Quest and boss rods come later. Each is a Blender model of the same name as
 * its id (`tools/models/rods.py`). Names are placeholders.
 */
export const RODS: readonly Rod[] = [
  {
    id: 'driftwood-rod',
    name: 'Driftwood Rod',
    description: 'Whittled from something the tide left. It will do.',
    path: 'main',
    soldIn: null,
    price: 0,
    level: 1,
    stats: { lure: 0, luck: 0, control: 0, calm: 0, strength: 10 },
  },
  {
    id: 'quayside-rod',
    name: 'Quayside Rod',
    description: 'Straight ash and a proper reel. The harbour standard.',
    path: 'main',
    soldIn: 'lanternquay',
    price: 500,
    level: 1,
    stats: { lure: 10, luck: 10, control: 5, calm: 5, strength: 100 },
  },
  {
    id: 'lamplighter-rod',
    name: 'Lamplighter Rod',
    description: 'Long enough to reach a lantern, strong enough for what swims under one.',
    path: 'main',
    soldIn: 'lanternquay',
    price: 2500,
    level: 1,
    stats: { lure: 20, luck: 25, control: 10, calm: 10, strength: 600 },
  },
  {
    id: 'buttress-rod',
    name: 'Buttress Rod',
    description: 'Cut from one block with the stair still in it. Nothing at sea will bend it far.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 7000,
    level: 1,
    stats: { lure: -20, luck: 25, control: 20, calm: 25, strength: 10_000 },
  },
  {
    id: 'stairwright-rod',
    name: 'Stairwright Rod',
    description: 'Every joint is cut to fit the next. Corin makes one a month.',
    path: 'main',
    soldIn: 'coral-steps',
    price: 10_000,
    level: 1,
    stats: { lure: 30, luck: 35, control: 14, calm: 14, strength: 900 },
  },
  {
    id: 'wishribbon-rod',
    name: 'Wishribbon Rod',
    description: 'Each ribbon is a wish someone left at the shrine. It wanders in the hand.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 11_000,
    level: 1,
    stats: { lure: 20, luck: 90, control: -10, calm: 10, strength: 600 },
    effect: { kind: 'petals', colors: [0xf7b4c8, 0xf0c25a], rate: 0.8, burst: 6 },
  },
  {
    id: 'spillway-rod',
    name: 'Spillway Rod',
    description: 'As thin as falling water, and as quick. Not for anything heavy.',
    path: 'sidegrade',
    soldIn: 'coral-steps',
    price: 12_000,
    level: 1,
    stats: { lure: 55, luck: 25, control: 10, calm: 5, strength: 120 },
    effect: { kind: 'drip', colors: [0xd8f6f2, 0x6fd3d6], rate: 1.2, burst: 6 },
  },
  {
    id: 'reefheart-rod',
    name: 'Reefheart Rod',
    description: 'It was never made. It grew, and it is growing still.',
    path: 'main',
    soldIn: 'coral-steps',
    price: 30_000,
    level: 1,
    needs: { by: 'page', area: 'coral-steps', share: 0.5 },
    stats: { lure: 42, luck: 60, control: 20, calm: 20, strength: 2500 },
    coat: { id: 'reefgrown', chance: 0.2 },
    effect: { kind: 'bubbles', colors: [0xffd9a0, 0xff8f86, 0x6fd3d6], rate: 1.6, burst: 10 },
  },
  {
    // From the guild clerk, for the price in `GUILDS.gear`. No shop sells it and nobody owns it from the start.
    id: 'manyhands-rod',
    name: 'Manyhands Rod',
    description: 'Every length was bound by a different hand, and it forgives all of yours.',
    path: 'guild',
    soldIn: null,
    price: 0,
    level: 40,
    stats: { lure: 60, luck: 62, control: 30, calm: 30, strength: 4_000 },
  },
];
