import type { CaveRules } from './caveTypes.ts';
import { CAVE_FLOOR } from './insides/caveInsides.ts';
import { inRoom } from './insides/index.ts';
import type { HiddenPlace } from './types.ts';

/**
 * What is done in the caves under the old islands. One root grows through all
 * of them, and in each it holds a piece of a great boat, which it lets go of
 * once a player has done there what is done nowhere else.
 */
export const CAVES: CaveRules = {
  area: 'one-root',
  doors: [
    {
      door: 'rods-door',
      takes: 'The slot takes your {rod}, holds it a while, and gives it back. The stone moves.',
    },
  ],
  pieces: [
    {
      id: 'stern-lamp',
      name: 'stern lamp',
      ...inRoom('first-rods', 5.7, -1.4),
      reach: 1.6,
      model: 'stern-lamp',
      at: { ...inRoom('first-rods', 6.3, -1.4), y: CAVE_FLOOR + 1.25, turn: 0 },
      held: 'The root holds it fast. Every fish you land here gives it a tug.',
      lines: [
        'The root is tired of being tugged at. It lets go, and the lamp drops into your hands, still lit.',
        'You set it on the water. It drifts off under the rock, as if it knew where the rest of it is.',
      ],
      pay: { coins: 150, xp: 250 },
    },
  ],
  first: { habitat: 'first-water', piece: 'stern-lamp', tugs: 5 },
};

/** The root itself, which points the way from each cave to the next. */
export const CAVE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'root-first-rods',
    island: 'lanternquay',
    name: 'One root, going south',
    hint: 'Something has grown right through the cave of first rods.',
    label: 'Follow the root',
    ...inRoom('first-rods', 5, 3.9),
    y: CAVE_FLOOR,
    reach: 1.5,
    lines: [
      'It comes in at the back, goes round the water and out through the rock again, towards the south.',
      'There is pale sand in its bark, and a chip of pink coral. No tree on this island is half as thick.',
    ],
    prize: { coins: 60, xp: 80 },
  },
];
