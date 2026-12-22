import type { Rod } from './types.ts';

/**
 * Milestone 1 has three rods, each simply better than the last. Sidegrades,
 * quest rods and boss rods come later. Names are placeholders.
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
];
