/**
 * What lies inside Frostspire Reach (task 5.19). In his heel, the shop of the
 * cobbler who is mending his boot, and behind a very small door in it somebody
 * who has a boot of their own. Behind his breastbone the Rib Hall, and up a
 * plain stair from there his heart, which has not gone cold: the one green room
 * on the mountain. In his arm the marrow: a market in blue light, a bath, and a
 * well that nobody has seen the bottom of, with a lift on to his hand.
 *
 * The outlines are in `frostInsides.json`, which Blender builds the shells
 * from (`tools/models/place_frostspire_insides.py`).
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { FROSTSPIRE_AT } from '../places/frostspireReach/at.ts';
import { frame } from '../places/frostspireReach/frame.ts';
import shapes from './frostInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};
const outside = (x: number, z: number) => ({ x: FROSTSPIRE_AT.x + x, z: FROSTSPIRE_AT.z + z });
const onBoot = (x: number, z: number) => outside(...frame('boot').at(x, z));
const byRibs = (x: number, z: number) => outside(...frame('ribs').at(x, z));
const onHand = (x: number, z: number) => outside(...frame('hand').at(x, z));

/** The floor of every one of these rooms, and what is raised over it. */
export const FROST_FLOOR = 1;
const F = FROST_FLOOR;
const LAST_STEP = 1.4;
const DAIS = 1.7;
const LANDING = 2.6;
const UPPER_BED = 2.2;

/** The beds that somebody has to carry warmth to, round the middle of the Greenheart. */
export const FROST_BEDS = [
  { id: 'bed-left', x: -5.4, z: 1.6 },
  { id: 'bed-front', x: 1.4, z: 4.8 },
  { id: 'bed-right', x: 5.8, z: 0.4 },
] as const;
/** Six cells of the honeycomb that hum, along the back of the market, from left to right. */
export const FROST_CELLS = [
  { id: 'cell-1', x: -5.6, z: -3.6 },
  { id: 'cell-2', x: -3.4, z: -4.4 },
  { id: 'cell-3', x: -1.1, z: -4.8 },
  { id: 'cell-4', x: 1.1, z: -4.8 },
  { id: 'cell-5', x: 3.4, z: -4.4 },
  { id: 'cell-6', x: 5.6, z: -3.6 },
] as const;
/** Where one stands to have them hum the tune through. */
export const FROST_LISTEN = { x: 0, z: -1.6 } as const;

const HEEL_SHOP: InsideRoom = {
  id: 'heel-shop',
  name: "The cobbler's shop",
  shape: shapeOf('heel-shop'),
  look: {
    rules: 0x8a5638,
    breaks: 0x3f5f94,
    wears: 'one blue boot that is nearly ready',
    light: { color: 0xffe6c0, strength: 1.5 },
    soft: { above: 0xe8c8a0, below: 0x7a5648, strength: 1.35 },
    lamps: 0xffb050,
    lampsLit: 0.4,
    dark: 0x1a100c,
    underfoot: 'boards',
    motes: [{ colors: [0xfff0d0, 0xd8b488, 0x9a7a58], rise: -0.08, every: 2, shape: 'dot' }],
    sounds: [{ effect: 'tackHammer', every: [6, 14], at: { x: -1.6, z: -1.4 } }],
  },
  walkways: [['heel-step', 1.4, F, -1.6, -90]],
  things: [
    ['cobbler-bench', -1.8, F, -1.8, 18],
    ['blue-boot', 3.5, LAST_STEP, -2.3, -30],
    ['leather-rolls', -4.1, F, 0.4, 90],
    ['shoe-heap', 3.6, F, 1.4, 20],
    ['heel-stove', -3.8, F, -2.1, 40],
    ['heel-mat', 0, F, 2.75, 0],
    ['thread-reel', 1, F, 1.4, 30],
  ],
  hung: [
    ['last-wall', -0.6, F, -3.75, 0],
    ['tiny-door', 4.95, F, 0.5, -90],
    ['heel-window', -4.95, F, 1.7, 90],
  ],
  blocking: {
    'cobbler-bench': 0.92,
    'blue-boot': 0.8,
    'leather-rolls': 0.95,
    'shoe-heap': 0.85,
    'heel-stove': 0.85,
    'thread-reel': 0.9,
  },
};

const MOUSE_PARLOUR: InsideRoom = {
  id: 'mouse-parlour',
  name: 'Behind the very small door',
  shape: shapeOf('mouse-parlour'),
  // Everything as large as it is to whoever lives here.
  look: {
    rules: 0xd8a870,
    breaks: 0xd8483a,
    wears: 'a spool of red thread that does for a table',
    light: { color: 0xffe2b4, strength: 1.4 },
    soft: { above: 0xf0d0a0, below: 0x8a6850, strength: 1.3 },
    lamps: 0xffc060,
    lampsLit: 0.5,
    dark: 0x180f0a,
    underfoot: 'boards',
    motes: [{ colors: [0xfff4d8, 0xe0c090], rise: 0.05, every: 1.5, shape: 'dot' }],
    sounds: [{ effect: 'squeak', every: [9, 20], at: { x: -2.6, z: -1.4 } }],
  },
  things: [
    ['spool-table', 0.2, F, -0.4, 0],
    ['matchbox-bed', -2.5, F, -1.6, 14],
    ['cheese-wheel', 2.7, F, -1.5, -20],
    ['thimble-stove', 2.7, F, 1.1, 0],
    ['heel-mat', 0, F, 2.1, 0],
  ],
  hung: [['stamp-gallery', 0, F, -2.75, 0]],
  blocking: {
    'spool-table': 0.9,
    'matchbox-bed': 0.95,
    'cheese-wheel': 0.9,
    'thimble-stove': 0.9,
  },
};

const RIB_HALL: InsideRoom = {
  id: 'rib-hall',
  name: 'The Rib Hall',
  shape: shapeOf('rib-hall'),
  look: {
    rules: 0xc07038,
    breaks: 0x8fc4de,
    wears: 'a window of ice over the high seat',
    light: { color: 0xffdcae, strength: 1.45 },
    soft: { above: 0xe8b47c, below: 0x7a4e40, strength: 1.35 },
    lamps: 0xff9a40,
    lampsLit: 0.45,
    dark: 0x1c0f0a,
    underfoot: 'boards',
    motes: [
      {
        colors: [0xffe0a0, 0xf79a3e, 0xb8502e],
        rise: 0.7,
        every: 3,
        shape: 'dot',
        from: { x: 0, y: 1.6, z: 0.4, within: 0.8 },
      },
    ],
    sounds: [{ effect: 'kilnTick', every: [5, 12], at: { x: 0, z: 0.4 } }],
  },
  walkways: [['hall-steps', 0, F, -3.4]],
  things: [
    ['long-fire', 0, F, 0.6, 0],
    ['hall-table', -5.2, F, 0.6, 90, 0],
    ['hall-table', 5.2, F, 0.6, 90, 1],
    ['high-seat', 0, DAIS, -5.2, 0],
    ['soup-pot', -7.2, F, -3, 0],
    ['hall-bunks', 7.7, F, -3, -60],
    ['snow-shoes', 7.2, F, 4.6, -140],
    ['ribs-mat', 0, F, 5.7, 0],
  ],
  hung: [
    ['ice-window', 0, F, -6.35, 0],
    ['rib-arch', -5.8, F, -6.35, 0],
    ['rib-arch', 5.8, F, -6.35, 0],
    ['heart-arch', -9.55, F, 1.6, 90],
    ['climber-wall', 9.55, F, 1.4, -90],
  ],
  blocking: {
    'long-fire': 0.92,
    'hall-table': 0.95,
    'high-seat': 0.9,
    'soup-pot': 0.85,
    'hall-bunks': 0.9,
    'snow-shoes': 0.8,
  },
};

const HEART_STAIR: InsideRoom = {
  id: 'heart-stair',
  name: 'The bare stair',
  shape: shapeOf('heart-stair'),
  // Nothing to see, on purpose, and a green light at the top of it.
  look: {
    rules: 0x8a8078,
    breaks: 0xa6d678,
    wears: 'the light from above',
    light: { color: 0xe4e8d8, strength: 0.85 },
    soft: { above: 0xa0b090, below: 0x6a6460, strength: 1.2 },
    lampsLit: 0.3,
    dark: 0x12120f,
    sounds: [{ effect: 'heartBeat', every: [4, 7], at: { x: 0, z: -5 } }],
  },
  walkways: [['bare-flight', 0, F, -1.6]],
  things: [
    ['ribs-mat', 0, F, 4.1, 0],
    ['green-fall', 0, LANDING, -3.6, 0],
  ],
  hung: [
    ['green-arch', 0, LANDING, -4.95, 0],
    ['creeper', -1.65, LANDING, -3, 90],
  ],
  walls: [
    [
      [-1.1, -1.6],
      [-1.1, 1.9],
    ],
    [
      [1.1, -1.6],
      [1.1, 1.9],
    ],
  ],
};

const GREENHEART: InsideRoom = {
  id: 'greenheart',
  name: 'The Greenheart',
  shape: shapeOf('greenheart'),
  // It is as warm in here as it was the evening he set out.
  look: {
    rules: 0x5fa060,
    breaks: 0xff7a6a,
    wears: 'his heart, which beats once in a long while',
    light: { color: 0xfff0cc, strength: 1.45 },
    soft: { above: 0xc0e0a0, below: 0x5a7a58, strength: 1.4 },
    lamps: 0xff9a7a,
    lampsLit: 0.5,
    dark: 0x0c160e,
    underfoot: 'grass',
    motes: [
      {
        colors: [0xfffbe0, 0xffd0c0, 0xff8a7a],
        rise: 0.32,
        every: 2.6,
        shape: 'dot',
        from: { x: 0, y: 1.6, z: 0.2, within: 1.6 },
      },
      { colors: [0xf0ffd8, 0xb8e090, 0x7ab068], rise: -0.12, every: 2, shape: 'dot' },
    ],
    sounds: [
      { effect: 'heartBeat', every: [7, 11], at: { x: 0, z: 0 } },
      { effect: 'drip', every: [9, 20] },
    ],
  },
  turns: [
    {
      once: { quest: { id: 'something-green' } },
      look: {
        light: { color: 0xfff6dc, strength: 1.6 },
        soft: { above: 0xd8f0b0, below: 0x6a8a60, strength: 1.5 },
      },
      shines: FROST_BEDS.map(({ x, z }) => ({ x, y: F + 1.4, z, color: 0xffa0c0 })),
    },
  ],
  walkways: [['root-step', 0, F, -3.4]],
  things: [
    ['warm-heart', 0, F, 0.1, 0],
    ['orange-tree', -6.4, UPPER_BED, -5, 0, 0],
    ['orange-tree', 6.2, UPPER_BED, -5.1, 40, 1],
    ['heart-fern', -3.4, UPPER_BED, -5.4, 0, 0],
    ['heart-fern', 3.2, UPPER_BED, -5.2, 60, 1],
    ['heart-fern', -8, F, -1.8, 20, 1],
    ['heart-fern', 8, F, -2, 0, 0],
    ['heart-fern', -3.6, F, 5.8, 90, 2],
    ['heart-fern', 7, F, 3.4, 120, 2],
    ['gardener-bench', -7, F, 3.4, 60],
    ['bean-row', 4, F, -2.7, 10],
    ['bean-row', -4, F, -2.7, -10],
    ['moss-seat', 4.4, F, 5, -140],
    ['moss-seat', -1.6, F, 6.2, 170],
  ],
  hung: [
    ['vine-wall', -6.3, F, -6.35, 28],
    ['vine-wall', 6.3, F, -6.35, -28],
    ['snow-crack', 9, F, 0.4, -75],
    ['stair-mouth', -9, F, 0.4, 75],
  ],
  blocking: {
    'warm-heart': 0.86,
    'orange-tree': 0.35,
    'gardener-bench': 0.92,
    'bean-row': 0.9,
    'moss-seat': 0.8,
    'heart-fern': 0.4,
  },
};

const MARROW_MARKET: InsideRoom = {
  id: 'marrow-market',
  name: 'The Marrow Market',
  shape: shapeOf('marrow-market'),
  look: {
    rules: 0x3fa0d0,
    breaks: 0xf2c14e,
    wears: 'the carvers, their combs and their lamps',
    light: { color: 0xd4f0ff, strength: 1.15 },
    soft: { above: 0x7fc8ec, below: 0x3a6a94, strength: 1.4 },
    lamps: 0xffc870,
    lampsLit: 0.5,
    dark: 0x071420,
    motes: [{ colors: [0xffffff, 0x8ff2ff, 0x3fb4e0], rise: 0.2, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'marrowHum', every: [7, 15], at: { x: 0, z: -5 } }],
  },
  things: [
    ['carver-stall', -4.8, F, 0.8, 30, 0],
    ['carver-stall', 4.8, F, 0.8, -30, 1],
    ['great-comb', -6.4, F, 3.6, 70],
    ['bone-pillar', -2.6, F, 2.6, 0],
    ['bone-pillar', 2.6, F, 2.6, 0],
    ['listening-stone', FROST_LISTEN.x, F, FROST_LISTEN.z, 0],
    ['comb-basket', 6.2, F, 3.4, 0],
    ['marrow-mat', 0, F, 5.3, 0],
  ],
  hung: [
    ['cell-wall', -3.2, F, -5.75, 0, 0],
    ['cell-wall', 3.2, F, -5.75, 0, 1],
    ['bath-arch', -8.15, F, 0.2, 90],
    ['well-arch', 8.15, F, 0.2, -90],
  ],
  blocking: {
    'carver-stall': 0.95,
    'great-comb': 0.9,
    'bone-pillar': 0.7,
    'listening-stone': 0.8,
    'comb-basket': 0.85,
  },
};

const BATH_ROOM: InsideRoom = {
  id: 'bath-room',
  name: 'The Bath',
  shape: shapeOf('bath-room'),
  look: {
    rules: 0xe8947a,
    breaks: 0xffffff,
    wears: 'eleven towels, folded',
    light: { color: 0xffe8d4, strength: 1.35 },
    soft: { above: 0xf8c8a8, below: 0xa86a60, strength: 1.4 },
    lamps: 0xffb080,
    dark: 0x201012,
    motes: [
      {
        colors: [0xffffff, 0xffe8dc, 0xf0c0b0],
        rise: 0.5,
        every: 4,
        shape: 'ring',
        from: { x: 0, y: 0.9, z: -0.8, within: 4 },
      },
    ],
    sounds: [{ effect: 'drip', every: [3, 8] }],
  },
  pools: [
    {
      area: 'frostspire-reach',
      habitat: 'warm-spring',
      pool: 'spring',
      glow: { rim: 0xf0c49c, deep: 0xc0603c, light: 0xffe4c4 },
      shines: [
        { x: -3, y: 1.5, z: -2 },
        { x: 2.4, y: 1.5, z: -2.2 },
        { x: 0, y: 1.5, z: 1.4 },
      ],
      shapes: 4,
    },
  ],
  falls: [{ x: -0.6, z: -4.1, out: 0.4, from: 2.4, to: 0.76, width: 0.8 }],
  things: [
    ['spring-spout', -0.6, F, -4.7, 0],
    ['towel-rack', 5.9, F, 1.8, -60],
    ['wet-boots', -5.8, F, 2.4, 60],
    ['steam-stones', -5.8, F, -2.2, 0],
    ['steam-stones', 5.8, F, -2.6, 60],
    ['marrow-mat', 0, F, 4.75, 0],
  ],
  hung: [
    ['bath-tiles', 3.4, F, -5.35, 0],
    ['bath-tiles', -4, F, -5.35, 0],
  ],
  blocking: {
    'spring-spout': 0.85,
    'towel-rack': 0.9,
    'wet-boots': 0.9,
    'steam-stones': 0.8,
  },
};

const BLACK_WELL: InsideRoom = {
  id: 'black-well-room',
  name: 'The Black Well',
  shape: shapeOf('black-well-room'),
  // Nearly bare, on purpose: the water, one lamp, and a rope that goes down.
  look: {
    rules: 0x4a4478,
    breaks: 0x8ff2ff,
    wears: 'the rim of the water, and nothing else',
    light: { color: 0xc8c8f4, strength: 0.85 },
    soft: { above: 0x8a86c4, below: 0x3c3868, strength: 1.35 },
    lamps: 0xffd08a,
    lampsLit: 0.5,
    dark: 0x080714,
    motes: [{ colors: [0xd8f8ff, 0x8ff2ff, 0x4a6ac0], rise: 0.24, every: 1.6, shape: 'dot' }],
    sounds: [{ effect: 'deepDrop', every: [8, 18], at: { x: 0, z: -1 } }],
  },
  pools: [
    {
      area: 'frostspire-reach',
      habitat: 'black-well',
      pool: 'well',
      glow: { rim: 0xa0f4ff, deep: 0x10244c, light: 0xe0fcff },
      shines: [
        { x: -3, y: 1.4, z: -2.6 },
        { x: 3, y: 1.4, z: -2.6 },
        { x: 0, y: 1.4, z: 1.8 },
      ],
      shapes: 2,
    },
  ],
  things: [
    ['well-rope', 0.4, F, -5.4, 0],
    ['well-lamp', -5.4, F, 0.6, 0],
    ['bone-lift', 5.6, F, -3.2, -40],
    ['marrow-mat', 0, F, 5.3, 0],
  ],
  hung: [['name-scratches', -5, F, -5.55, 26]],
  blocking: { 'well-rope': 0.85, 'well-lamp': 0.8, 'bone-lift': 0.8 },
};

/** A side of a door in a room, and where one stands having come in by it. */
const side = (
  room: string,
  [x, z, reach]: readonly [number, number, number],
  label: string,
  [standX, standZ, facing]: readonly [number, number, number],
) => ({ room, x, z, reach, label, stand: { x: standX, z: standZ, facing } });

export const FROST_INSIDES: readonly Inside[] = [
  {
    id: 'in-the-heel',
    name: 'In the heel of the Boot',
    of: 'frostspire-reach',
    pack: 'frost-boot',
    rooms: [HEEL_SHOP, MOUSE_PARLOUR],
    doors: [
      {
        id: 'heel-door',
        kind: 'door',
        a: {
          ...onBoot(5.6, -6.9),
          reach: 1.6,
          label: 'Go in',
          stand: { ...onBoot(5.6, -5.4), facing: 45 },
        },
        b: side('heel-shop', [0, 2.9, 0.75], 'Go out', [0, 1.7, 180]),
      },
      {
        id: 'tiny-door',
        kind: 'crawl',
        a: side('heel-shop', [4.4, 0.5, 1.1], 'Knock, very softly', [3.2, 0.1, -90]),
        b: side('mouse-parlour', [0, 2.2, 0.9], 'Back to your own size', [0, 1.3, 180]),
      },
    ],
  },
  {
    id: 'behind-the-breastbone',
    name: 'Behind his breastbone',
    of: 'frostspire-reach',
    pack: 'frost-ribs',
    rooms: [RIB_HALL, HEART_STAIR, GREENHEART],
    doors: [
      {
        id: 'rib-hall-doors',
        kind: 'door',
        a: {
          ...byRibs(0, -24.4),
          reach: 1.9,
          label: 'Go in, it is warm',
          stand: { ...byRibs(0, -22.6), facing: 45 },
        },
        b: side('rib-hall', [0, 5.8, 0.8], 'Go out', [0, 4.4, 180]),
      },
      {
        id: 'heart-stair-foot',
        kind: 'door',
        a: side('rib-hall', [-9, 1.6, 0.8], 'Up the bare stair', [-7.4, 3.4, 90]),
        b: side('heart-stair', [0, 4.2, 0.6], 'Down to the hall', [0, 3.1, 180]),
      },
      {
        id: 'heart-stair-top',
        kind: 'stairs',
        a: side('heart-stair', [0, -4.6, 0.6], 'Into the green', [0, -3.2, 0]),
        b: side('greenheart', [-8.7, 0.4, 0.8], 'Down the stair', [-7.2, 0.4, 90]),
      },
      {
        id: 'green-crack',
        kind: 'door',
        a: {
          ...outside(-70.2, -61.2),
          reach: 1.7,
          label: 'In, where it is green',
          stand: { ...outside(-69.8, -59.6), facing: 20 },
        },
        b: side('greenheart', [8.7, 0.4, 0.8], 'Out into the snow', [7.2, 1.6, -90]),
      },
    ],
  },
  {
    id: 'the-marrow',
    name: 'The Marrow',
    of: 'frostspire-reach',
    pack: 'frost-marrow',
    rooms: [MARROW_MARKET, BATH_ROOM, BLACK_WELL],
    doors: [
      {
        id: 'marrow-mouth',
        kind: 'door',
        a: {
          ...outside(-89.4, -57.8),
          reach: 2.1,
          label: 'Into the bone',
          stand: { ...outside(-88, -56.4), facing: 45 },
        },
        b: side('marrow-market', [0, 5.4, 0.8], 'Out into the snow', [0, 4, 180]),
      },
      {
        id: 'bath-way',
        kind: 'door',
        a: side('marrow-market', [-7.6, 0.2, 0.8], 'To the bath', [-6.4, -1.2, 90]),
        b: side('bath-room', [0, 4.8, 0.7], 'Back to the market', [0, 3.5, 180]),
      },
      {
        id: 'well-way',
        kind: 'door',
        a: side('marrow-market', [7.6, 0.2, 0.8], 'To the well', [6.4, -1.2, -90]),
        b: side('black-well-room', [0, 5.4, 0.7], 'Back to the market', [0, 4, 180]),
      },
      {
        // From the well up to his hand, once the cells have been answered.
        id: 'bone-lift',
        kind: 'lift',
        opens: { quest: { id: 'what-the-marrow-hums' } },
        shut: 'A lift of bone on a rope of hair. It hums one note, and waits for the next.',
        a: side('black-well-room', [5.2, -2.4, 1.3], 'Ride up to his hand', [5.2, 2, -60]),
        b: {
          ...onHand(-15.4, 17.8),
          reach: 1.6,
          label: 'Ride down to the well',
          stand: { ...onHand(-14.3, 18.8), facing: 100 },
        },
      },
    ],
  },
];
