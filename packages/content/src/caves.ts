import type { CaveRules, CuttingSpot, LendingCoral, LentColour } from './caveTypes.ts';
import { CAVE_FLOOR, CHAIN, LENDERS, SPRING_BED } from './insides/caveInsides.ts';
import { CUTTING_GLOWS, CUTTING_HOOKS, CUTTING_KNOTS } from './insides/cuttings.ts';
import { inRoom } from './insides/index.ts';
import { BOAT_BOW, LARDER, LARDER_HIDDEN } from './larder.ts';
import { placements } from './maps/rows.ts';
import { TURTLE, TURTLE_HIDDEN } from './turtle.ts';
import type { HiddenPlace, Placement } from './types.ts';

/** A coral of the Borrowed Light, and the water its colour makes of the pool. */
const lender = (id: LentColour, color: number, habitat: string): LendingCoral => ({
  id,
  label: `Borrow the ${id} light`,
  color,
  habitat,
  ...inRoom('borrowed-light', LENDERS[id].x, LENDERS[id].z),
  reach: 2.2,
});

const inCuttings = ({ id, x, z }: CuttingSpot): CuttingSpot => ({
  id,
  ...inRoom('the-cuttings', x, z),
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
    {
      door: 'cut-door',
      takes:
        'Something in the peat runs a thumb along your {rod}. "Jory\'s," it says, and pushes it back to you.',
    },
    {
      door: 'spring-door',
      takes:
        'You put your {rod} in the slit. The seam gives way, lets you by, and pushes the rod out after you.',
    },
    {
      door: LARDER.door,
      takes:
        'Somebody behind the hatch feels your {rod} between two fingers. "Well, wipe your feet," they say.',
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
    {
      id: 'great-rope',
      name: 'rope',
      ...inRoom('the-cuttings', 12.1, -7),
      reach: 1.5,
      model: 'great-rope',
      at: { ...inRoom('the-cuttings', 13.3, -7), y: CAVE_FLOOR, turn: 0 },
      held: 'It is made fast in three corners of the maze, all of them dark. Untie it there first.',
      lines: [
        'The last of it runs in out of the dark by itself, a hundred metres of rope as thick as your leg.',
        'The root lets it go. It slides into the water without a splash, end after end, and is gone.',
      ],
      pay: { coins: 1_600, xp: 1_800 },
    },
    {
      id: 'rudder-iron',
      name: 'rudder iron',
      ...inRoom('the-springs', CHAIN.x, CHAIN.z),
      reach: 1.8,
      model: 'rudder-iron',
      at: { ...inRoom('the-springs', -6, -0.9), y: SPRING_BED, turn: 30 },
      held: 'It lies at the bottom, and there is a pool on top of it. He will turn over by and by.',
      lines: [
        'It comes up over the edge with the root still round it, and the root thinks better of it and lets go.',
        'It is as long as a door is high. It slides off between two springs, and somewhere below it goes: twang.',
      ],
      pay: { coins: 2_800, xp: 3_000 },
    },
    BOAT_BOW,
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
  cuttings: {
    room: 'the-cuttings',
    habitat: 'peat-heart',
    piece: 'great-rope',
    hooks: CUTTING_HOOKS.map(inCuttings),
    knots: CUTTING_KNOTS.map(inCuttings),
    reach: 1.6,
    wait: { dark: 1, lit: 0.7 },
  },
  springs: {
    piece: 'rudder-iron',
    waters: ['left-spring', 'right-spring'],
    every: 3,
    turns: 0.3,
    warns: 0.25,
    level: { low: -0.6, high: 0.7 },
    sunk: 'That pool has sunk. The other one has filled: over there.',
    drained: 'He turned over, and the water went from under your bobber. Your bait is still on it.',
    chain: { ...inRoom('the-springs', CHAIN.x, CHAIN.z), reach: 1.8, seconds: 12 },
  },
  larder: LARDER,
  turtle: TURTLE,
};

/** The foxfire along the way through the Cuttings, in the sea's metres, for the page. */
export const FOXFIRE: readonly Placement[] = placements(CUTTING_GLOWS(CAVE_FLOOR)).map((spot) => ({
  ...spot,
  ...inRoom('the-cuttings', spot.x, spot.z),
}));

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
  {
    id: 'root-cuttings',
    island: 'mistmere-fen',
    name: 'The root again',
    hint: 'In the heart of the peat something is thicker than the peat.',
    label: 'Follow the root',
    ...inRoom('the-cuttings', 12.1, -4.9),
    y: CAVE_FLOOR,
    reach: 1.3,
    lines: [
      'Nobody who dug here ever cut it. There is one mark of a spade in it, and beside that a spade, bent.',
      'It goes over your head and on to the east. The bark is warm on that side, and a little rusty.',
    ],
    prize: { coins: 400, xp: 500 },
  },
  {
    id: 'root-springs',
    island: 'emberjaw-caldera',
    name: 'The root, warm',
    hint: 'Among his springs is one thing that does not give.',
    label: 'Follow the root',
    ...inRoom('the-springs', -11.1, -3.6),
    y: CAVE_FLOOR,
    reach: 1.5,
    lines: [
      'It has grown through the middle of a spring, and holds that up now, or is held up by it.',
      'It goes out to the north-west. You lay your hand on that end, and take it away again: it is as cold as ice.',
    ],
    prize: { coins: 700, xp: 800 },
  },
  ...LARDER_HIDDEN,
  ...TURTLE_HIDDEN,
];
