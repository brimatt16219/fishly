/**
 * The caves under the old islands (task 5.117.2): one under each, with one
 * great root growing through them all. Outlines are in `caveInsides.json`,
 * which Blender builds the shells from (`tools/models/inside_caves.py`), and
 * what is done in each is in `caves.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { CUT_DOOR, onMoss } from '../maps/highMoss.ts';
import { at } from '../maps/quayPlaces.ts';
import { LAWN } from '../maps/rows.ts';
import shapes from './caveInsides.json' with { type: 'json' };
import { CUTTING_BANKS, CUTTING_HOOKS } from './cuttings.ts';
import { EMBER_AT } from './emberInsides.ts';
import { FEN_AT } from './fenInsides.ts';

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of every cave. */
export const CAVE_FLOOR = 1;

/** The middle of Coral Steps, as `sea.ts` has it: it cannot be read from there without a circle. */
const CORAL = { x: 128, z: 380 } as const;

/** What stands over each way down, out in the world, in the sea's metres. */
export const CAVE_DOORS = {
  rods: { ...at.rodsDoor(), y: LAWN },
  light: { x: CORAL.x - 34.7, z: CORAL.z + 1.9 },
  // Under his chin, where the hem of the mattress shows. It looks straight out to sea.
  springs: { x: EMBER_AT.x - 1.2, z: EMBER_AT.z + 30.9 },
} as const;

/** A spot on the High Moss as that is written, in the sea's metres. */
const onFen = (x: number, z: number) => {
  const spot = onMoss(x, z);
  return { x: FEN_AT.x + spot.x, z: FEN_AT.z + spot.z };
};

const firstRods: InsideRoom = {
  id: 'first-rods',
  name: 'The First Rods',
  shape: shapeOf('first-rods'),
  look: {
    rules: 0xc8963c,
    breaks: 0x5aa0ff,
    wears: 'one flame, in the stern lamp of a boat',
    light: { color: 0xffe2b0, strength: 0.8 },
    soft: { above: 0xc89858, below: 0x74502c, strength: 1.3 },
    lamps: 0xffb84e,
    lampsLit: 0.6,
    dark: 0x120b06,
    motes: [{ colors: [0xfff2c8, 0xffc45a, 0xb8702c], rise: 0.16, every: 1.8, shape: 'dot' }],
    sounds: [
      { effect: 'drip', every: [6, 13], at: { x: 0, z: -1 } },
      { effect: 'ropeCreak', every: [18, 36], at: { x: -5, z: -4 } },
    ],
  },
  pools: [
    {
      area: 'one-root',
      habitat: 'first-water',
      pool: 'great',
      glow: { rim: 0xffe9a4, deep: 0xc07f26, light: 0xfffbe4 },
      shines: [
        { x: -4.8, y: 1.6, z: -2 },
        { x: 0, y: 1.6, z: 2.4 },
        { x: 0.4, y: 1.6, z: -5.2 },
      ],
    },
  ],
  things: [
    ['root-first', 0, CAVE_FLOOR, 0, 0],
    ['rod-bier', -5.9, CAVE_FLOOR, -3.4, 60, 0],
    ['rod-bier', -7.1, CAVE_FLOOR, 0.6, 90, 1],
    ['rod-bier', -1.6, CAVE_FLOOR, -6.1, 0, 1],
    ['rod-bier', 1.7, CAVE_FLOOR, -6.1, 0, 0],
    ['rod-sheaf', -4.4, CAVE_FLOOR, -5.2, 20, 0],
    ['rod-sheaf', -6.9, CAVE_FLOOR, 3, 0, 1],
    ['rod-sheaf', -4.9, CAVE_FLOOR, 5, 40, 0],
    ['cave-candles', -3.9, CAVE_FLOOR, 1.9, 0, 0],
    ['cave-candles', -4.9, CAVE_FLOOR, -1.6, 80, 1],
    ['cave-candles', 0, CAVE_FLOOR, -5.1, 150, 2],
    ['cave-candles', 2.4, CAVE_FLOOR, 2.2, 210, 0],
    ['cave-candles', 7.9, CAVE_FLOOR, 1.6, 30, 2],
    ['cave-candles', -2.4, CAVE_FLOOR, 5.7, 270, 1],
    ['rod-guestbook', 3.2, CAVE_FLOOR, 4.9, -20],
    ['cave-mat', 0, CAVE_FLOOR, 6.3, 0, 0],
  ],
  walls: [
    // Along the root, which nobody steps over.
    [
      [3.6, -7.2],
      [5, -4.8],
      [6.6, -3.4],
      [7, -0.6],
      [6.6, 2.4],
      [5.9, 5.8],
    ],
  ],
  blocking: { 'rod-bier': 0.9, 'rod-sheaf': 0.7, 'cave-candles': 0.6, 'rod-guestbook': 0.8 },
};

/** The corals that lend their light, round the middle of the room. */
export const LENDERS = {
  rose: { x: -6.8, z: -2.4 },
  gold: { x: -2.9, z: -6.1 },
  green: { x: 3.5, z: -6 },
  blue: { x: 7.1, z: -2.2 },
} as const;

const borrowedLight: InsideRoom = {
  id: 'borrowed-light',
  name: 'The Borrowed Light',
  shape: shapeOf('borrowed-light'),
  look: {
    rules: 0x767c86,
    breaks: 0xff9ab0,
    wears: 'corals of every colour, low round one pool',
    light: { color: 0xdce6f0, strength: 0.6 },
    soft: { above: 0x8a94a6, below: 0x4e5564, strength: 1.35 },
    lamps: 0xe8f0ff,
    lampsLit: 0.6,
    dark: 0x0a0c12,
    motes: [{ colors: [0xffffff, 0xc8d4e4, 0x767c86], rise: 0.05, every: 1.2, shape: 'dot' }],
    sounds: [
      { effect: 'drip', every: [5, 12] },
      { effect: 'farTown', every: [20, 44], at: { x: 0, z: 7 } },
    ],
  },
  pools: [
    {
      area: 'one-root',
      habitat: 'dull-light',
      pool: 'dull',
      // What falls on the floor is the light of the corals, and none of its own.
      glow: { rim: 0xccd8e2, deep: 0x546a7c, light: 0xf4fbff },
    },
  ],
  things: [
    ['root-borrowed', 0, CAVE_FLOOR, 0, 0],
    ['lending-coral', LENDERS.rose.x, CAVE_FLOOR, LENDERS.rose.z, 60, 0],
    ['lending-coral', LENDERS.gold.x, CAVE_FLOOR, LENDERS.gold.z, 10, 1],
    ['lending-coral', LENDERS.green.x, CAVE_FLOOR, LENDERS.green.z, -20, 2],
    ['lending-coral', LENDERS.blue.x, CAVE_FLOOR, LENDERS.blue.z, -60, 3],
    ['coral-tuft', -5, CAVE_FLOOR, -3.2, 20, 0],
    ['coral-tuft', -5.6, CAVE_FLOOR, 0.6, 80, 3],
    ['coral-tuft', -4, CAVE_FLOOR, 2.7, 140, 1],
    ['coral-tuft', -0.8, CAVE_FLOOR, 3.5, 0, 2],
    ['coral-tuft', 2.6, CAVE_FLOOR, 3.2, 50, 0],
    ['coral-tuft', 4.9, CAVE_FLOOR, 2, 200, 1],
    ['coral-tuft', 5.6, CAVE_FLOOR, -0.4, 260, 2],
    ['coral-tuft', 5, CAVE_FLOOR, -3.4, 300, 3],
    ['coral-tuft', 0.4, CAVE_FLOOR, -5.2, 330, 0],
    ['dull-stones', -8, CAVE_FLOOR, 2.4, 0, 0],
    ['dull-stones', 7.8, CAVE_FLOOR, 3.4, 90, 1],
    ['dull-stones', 5, CAVE_FLOOR, 6.2, 30, 0],
    ['dull-stones', -3.6, CAVE_FLOOR, 6.8, 200, 1],
    ['light-mat', 0, CAVE_FLOOR, 7.3, 0],
  ],
  walls: [
    [
      [6.8, -6.8],
      [3, -6.9],
      [-2.4, -6.95],
      [-5.6, -6.1],
      [-7.9, -4.7],
      [-9.4, -3.4],
    ],
  ],
  blocking: { 'lending-coral': 0.7, 'coral-tuft': 0.5, 'dull-stones': 0.7 },
};

const theCuttings: InsideRoom = {
  id: 'the-cuttings',
  name: 'The Cuttings',
  shape: shapeOf('the-cuttings'),
  // Peat drinks light: past the rings of a lamp there is nothing but where the foxfire is.
  look: {
    rules: 0x3a2c1e,
    breaks: 0xffc870,
    wears: 'a lamp, and whatever lamp somebody has left',
    light: { color: 0xa89a88, strength: 0.08 },
    soft: { above: 0x5c4a38, below: 0x2c2016, strength: 0.26 },
    lamps: 0xffc880,
    lampsLit: 1,
    dark: 0x080604,
    ownLamp: true,
    underfoot: 'grass',
    motes: [{ colors: [0xffe4a8, 0xa8885c, 0x4a3828], rise: 0.04, every: 0.8, shape: 'dot' }],
    sounds: [
      { effect: 'drip', every: [6, 14] },
      { effect: 'ropeCreak', every: [22, 48] },
    ],
  },
  pools: [
    {
      area: 'one-root',
      habitat: 'peat-heart',
      pool: 'heart',
      glow: { rim: 0xffd98c, deep: 0x8e5a1c, light: 0xfff4d0 },
      shines: [
        { x: 5, y: 1.5, z: -5.4 },
        { x: 10.6, y: 1.5, z: -5.4 },
      ],
    },
  ],
  things: [
    ...CUTTING_BANKS(CAVE_FLOOR),
    ...CUTTING_HOOKS.map(({ x, z }) => ['lamp-hook', x, CAVE_FLOOR, z, 0] as const),
    ['root-cuttings', 0, CAVE_FLOOR, 0, 0],
    ['turf-barrow', -6.8, CAVE_FLOOR, 11, 20],
    ['peat-heap', 2.6, CAVE_FLOOR, -10.8, 0],
    ['cut-mat', -12, CAVE_FLOOR, 11.9, 0],
  ],
  walls: [
    [
      [14, -4],
      [12.7, -4.3],
      [12.8, -8.4],
      [14, -10.4],
    ],
  ],
  blocking: { 'peat-bank': 1, 'lamp-hook': 0.6, 'turf-barrow': 0.8, 'peat-heap': 0.8 },
};

/** Where one hauls at the chain of the rudder iron, and the bottom of the pool that this lies in. */
export const CHAIN = { x: -6.2, z: 4 } as const;
export const SPRING_BED = -0.72;

/** The great springs along the wall, each before the piece of wall it goes with: x, z, the way that looks, and which. */
const TOWERS = [
  [-10.2, -6.6, 59, 0],
  [-7, -8, 21, 1],
  [-2.4, -8.7, 0, 0],
  [2.6, -8.7, 0, 2],
  [7.2, -8, -21, 1],
  [10.6, -6.2, -59, 0],
  [12.1, -0.6, -90, 2],
  [10.7, 5.4, -126, 1],
  [6.4, 7.6, -161, 0],
  [-7.2, 7.4, 161, 2],
] as const;
/** How far round the middle of one nobody walks. */
const TOWER_ROOM = 0.8;

const theSprings: InsideRoom = {
  id: 'the-springs',
  name: 'The Springs',
  shape: shapeOf('the-springs'),
  look: {
    rules: 0xa4502e,
    breaks: 0x5fe0d8,
    wears: 'the hot water, on whichever side he is not lying',
    light: { color: 0xffd8b8, strength: 0.7 },
    soft: { above: 0xb87850, below: 0x6a3420, strength: 1.35 },
    lamps: 0x9ff4ec,
    lampsLit: 0.5,
    dark: 0x140805,
    underfoot: 'sand',
    motes: [{ colors: [0xffffff, 0xe8c8b0, 0xa4502e], rise: 0.3, every: 1.6, shape: 'dot' }],
    sounds: [
      { effect: 'twang', every: [7, 18] },
      { effect: 'mumble', every: [30, 60], at: { x: 0, z: -9 } },
    ],
  },
  pools: [
    {
      area: 'one-root',
      habitat: 'left-spring',
      pool: 'left',
      moves: true,
      glow: { rim: 0xb8fff6, deep: 0x1c98a4, light: 0xffffff },
    },
    {
      area: 'one-root',
      habitat: 'right-spring',
      pool: 'right',
      moves: true,
      glow: { rim: 0xb8fff6, deep: 0x1c98a4, light: 0xffffff },
    },
  ],
  things: [
    ['root-springs', 0, CAVE_FLOOR, 0, 0],
    ['spring-bed', 0, CAVE_FLOOR - 1, 0, 0, 0],
    ['spring-bed', 0, CAVE_FLOOR - 1, 0, 0, 1],
    ['chain-post', CHAIN.x, CAVE_FLOOR, CHAIN.z - 0.75, 0],
    ['spring-tuft', 0.3, CAVE_FLOOR, -5.6, 0, 0],
    ['spring-tuft', -10.6, CAVE_FLOOR, 4.6, 40, 1],
    ['spring-tuft', 2.9, CAVE_FLOOR, 5.6, 120, 1],
    ['spring-tuft', 11, CAVE_FLOOR, 2.6, 200, 0],
    ['lost-in-bed', 4.6, CAVE_FLOOR, -6.7, -20, 0],
    ['lost-in-bed', -2.9, CAVE_FLOOR, 7.4, 30, 1],
    ['spring-mat', 0, CAVE_FLOOR, 8.9, 0],
  ],
  hung: TOWERS.map(
    ([x, z, turn, variant]) => ['spring-tower', x, CAVE_FLOOR, z, turn, variant] as const,
  ),
  walls: [
    ...TOWERS.map(([x, z]) =>
      [0, 1, 2, 3, 4, 5, 6].map(
        (i) =>
          [
            x + TOWER_ROOM * Math.cos((i / 6) * Math.PI * 2),
            z + TOWER_ROOM * Math.sin((i / 6) * Math.PI * 2),
          ] as const,
      ),
    ),
    // Along the root.
    [
      [-12.2, 5],
      [-11.5, 3.6],
      [-11.3, -2.6],
      [-12, -5.2],
    ],
  ],
  blocking: { 'chain-post': 0.5, 'spring-tuft': 0.7, 'lost-in-bed': 0.8 },
};

export const CAVE_INSIDES: readonly Inside[] = [
  {
    id: 'under-the-quay',
    name: 'Under the old quay',
    of: 'lanternquay',
    pack: 'first-rods',
    // Nobody who is only learning to cast on the pier has to wait for it.
    sentWithin: 12,
    rooms: [firstRods],
    doors: [
      {
        id: 'rods-door',
        kind: 'crawl',
        opens: { shows: { rods: ['driftwood-rod'] } },
        shut: 'There is a slot in the stone, as long as a rod. It would like to see your first one.',
        a: {
          x: CAVE_DOORS.rods.x,
          z: CAVE_DOORS.rods.z + 1.3,
          reach: 1.6,
          label: 'Show your first rod',
          stand: { x: CAVE_DOORS.rods.x, z: CAVE_DOORS.rods.z + 2.2, facing: 0 },
        },
        b: {
          room: 'first-rods',
          x: 0,
          z: 6.4,
          reach: 1,
          label: 'Up to the quay',
          stand: { x: 0, z: 5, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'under-the-steps',
    name: 'Under the steps',
    of: 'coral-steps',
    pack: 'borrowed-light',
    // Nor whoever only walks about the village.
    sentWithin: 12,
    rooms: [borrowedLight],
    doors: [
      {
        id: 'light-door',
        kind: 'crawl',
        opens: { shows: { soldIn: 'coral-steps' } },
        shut: 'A niche in the riser, as long as a rod. Over it somebody has cut: "One of Corin\'s, please."',
        a: {
          x: CAVE_DOORS.light.x,
          z: CAVE_DOORS.light.z + 1.2,
          reach: 1.6,
          label: "Show a rod of Corin's",
          stand: { x: CAVE_DOORS.light.x, z: CAVE_DOORS.light.z + 2.2, facing: 0 },
        },
        b: {
          room: 'borrowed-light',
          x: 0,
          z: 7.4,
          reach: 1,
          label: 'Up to the steps',
          stand: { x: 0, z: 5.9, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'under-the-moss',
    name: 'Under the moss',
    of: 'mistmere-fen',
    pack: 'the-cuttings',
    rooms: [theCuttings],
    doors: [
      {
        id: 'cut-door',
        kind: 'crawl',
        opens: { shows: { soldIn: 'mistmere-fen' } },
        shut: "The peat has grown over it but for a slit, as long as a rod. It feels for something of Jory's make.",
        a: {
          ...onFen(CUT_DOOR.x, CUT_DOOR.z + 1.4),
          reach: 1.6,
          label: "Show a rod of Jory's",
          stand: { ...onFen(CUT_DOOR.x, CUT_DOOR.z + 2.4), facing: 45 },
        },
        b: {
          room: 'the-cuttings',
          x: -12,
          z: 12,
          reach: 1,
          label: 'Up to the moss',
          stand: { x: -12, z: 10.6, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'under-his-back',
    name: 'Under his back',
    of: 'emberjaw-caldera',
    pack: 'the-springs',
    rooms: [theSprings],
    doors: [
      {
        id: 'spring-door',
        kind: 'crawl',
        opens: { shows: { soldIn: 'emberjaw-caldera', rods: ['pothook-rod'] } },
        shut: 'The hem of a mattress. There is a slit in the seam, hot at the edges. A rod that fears heat will not do.',
        a: {
          x: CAVE_DOORS.springs.x,
          z: CAVE_DOORS.springs.z + 1.2,
          reach: 1.6,
          label: 'Show a rod of the forge',
          stand: { x: CAVE_DOORS.springs.x, z: CAVE_DOORS.springs.z + 2.2, facing: 0 },
        },
        b: {
          room: 'the-springs',
          x: 0,
          z: 9,
          reach: 1,
          label: 'Out from under him',
          stand: { x: 0, z: 7.6, facing: 180 },
        },
      },
    ],
  },
];
