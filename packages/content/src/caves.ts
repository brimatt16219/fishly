import type { CaveRules, LendingCoral, LentColour } from './caveTypes.ts';
import { CAVE_FLOOR, LENDERS } from './insides/caveInsides.ts';
import { inRoom } from './insides/index.ts';
import type { HiddenPlace } from './types.ts';

/** A coral of the Borrowed Light, and the water its colour makes of the pool. */
const lender = (id: LentColour, color: number, habitat: string): LendingCoral => ({
  id,
  label: `Borrow the ${id} light`,
  color,
  habitat,
  ...inRoom('borrowed-light', LENDERS[id].x, LENDERS[id].z),
  reach: 2.2,
});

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
    {
      door: 'light-door',
      takes:
        'The niche turns your {rod} over, finds the mark of the stall on it, and hands it back.',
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
    {
      id: 'bung',
      name: 'bung',
      ...inRoom('borrowed-light', -5.5, 4.6),
      reach: 1.6,
      model: 'boat-bung',
      at: { ...inRoom('borrowed-light', -6.3, 4.3), y: CAVE_FLOOR, turn: 40 },
      held: 'The root lets go for all four colours. Land a fish by the light of each.',
      lines: [
        'The root has seen every colour there is down here, and opens. It is a bung, as wide as a cartwheel.',
        'You brace yourself for all the water in the sea. Nothing happens. It rolls off into the dark, quite pleased.',
      ],
      pay: { coins: 700, xp: 900 },
    },
  ],
  first: { habitat: 'first-water', piece: 'stern-lamp', tugs: 5 },
  lent: {
    habitat: 'dull-light',
    piece: 'bung',
    lasts: 600,
    corals: [
      lender('rose', 0xff6f8c, 'rose-light'),
      lender('gold', 0xffc83c, 'gold-light'),
      lender('green', 0x4fe08c, 'green-light'),
      lender('blue', 0x5a9cff, 'blue-light'),
    ],
  },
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
  {
    id: 'root-borrowed-light',
    island: 'coral-steps',
    name: 'The same root',
    hint: 'Under the steps is one thing that has no colour to lend.',
    label: 'Follow the root',
    ...inRoom('borrowed-light', -5.8, -5.1),
    y: CAVE_FLOOR,
    reach: 1.5,
    lines: [
      'You know it by its bark. There is candle wax on it here, from the last cave, and nobody carried that.',
      'It goes out to the north-west, and that end of it is wet and black, and smells of peat.',
    ],
    prize: { coins: 200, xp: 250 },
  },
];
