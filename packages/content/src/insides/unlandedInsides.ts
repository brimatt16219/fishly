/**
 * The halls of the Unlanded (task 5.72.2), under the Weighhouse, because nobody would look
 * for them under the one place where weight is true: the Gate, the Hall of Measures, the
 * Telling, the Snapped Lines and the Other Shore. The way in is a crooked stone behind the
 * figure, before which one holds up one's hands (`unlandedTale.ts`).
 *
 * The outlines are in `unlandedInsides.json`, which Blender builds the shells from
 * (`tools/models/unlanded.py`).
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { CROOKED_STONE, WEIGHHOUSE_PLACE } from '../places/weighhouse.ts';
import shapes from './unlandedInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of all five halls. */
export const UNLANDED_FLOOR = 1;
const F = UNLANDED_FLOOR;
/** What the card begins, and what opens the stone once hands were held up before it. */
export const UNLANDED_QUEST = 'this-big';
const { sea: WEIGHHOUSE } = WEIGHHOUSE_PLACE;
/** The crooked stone on the sea's map. */
export const STONE_AT = {
  x: WEIGHHOUSE.x + CROOKED_STONE.x,
  z: WEIGHHOUSE.z + CROOKED_STONE.z,
} as const;

/** The chair in the lamplight, and those round it. */
export const CHAIR = { x: 0, z: 1.5 } as const;
export const LISTENERS = [
  { x: -2.9, z: -2.5, turn: 38 },
  { x: 2.9, z: -2.5, turn: -38 },
  { x: -3.9, z: 2.6, turn: 100 },
  { x: 3.9, z: 2.6, turn: -100 },
] as const;
/** The frames for one's own outlines, on the long wall below those of the members. */
export const FRAMES = Array.from({ length: 12 }, (_, i) => ({
  x: Math.round((-12.1 + i * 2.2) * 100) / 100,
  y: F + 1.25,
  z: -3.4,
}));
/** Over the gate, where a very small one hangs in the end. */
export const OVER_THE_GATE = { x: 0, y: F + 1.76, z: -4.48 } as const;
/** The spool of the oldest member. */
export const THIN_SPOOL = { x: 2.2, z: -2.7 } as const;

const candles = (x: number, z: number, turn: number, variant: 0 | 1): Row => [
  'order-candles',
  x,
  F,
  z,
  turn,
  variant,
];
/** A way on: a curtain that rises, each with its own sign over it. */
const curtain = (x: number, z: number, turn: number, variant: 0 | 1 | 2 | 3): Row => [
  'order-curtain',
  x,
  F,
  z,
  turn,
  variant,
];

const GATE: InsideRoom = {
  id: 'unlanded-gate',
  name: 'The Gate of the Unlanded',
  shape: shapeOf('unlanded-gate'),
  look: {
    rules: 0x5a1c28,
    breaks: 0xffd27a,
    wears: 'two hands of brass on the wall, held apart',
    light: { color: 0xffd8b0, strength: 0.8 },
    soft: { above: 0x9a5848, below: 0x5a2a34, strength: 1.3 },
    lamps: 0xffc070,
    lampsLit: 0.6,
    dark: 0x12060a,
    motes: [{ colors: [0xffe9c4, 0xc88a5a], rise: 0.12, every: 1.1, shape: 'dot' }],
    sounds: [{ effect: 'ropeCreak', every: [20, 40], at: { x: 2.6, z: -4 } }],
  },
  things: [
    ['porter-desk', -2.9, F, -2.4, 0],
    candles(-5.3, -2.7, 30, 0),
    candles(5, 3.1, -40, 1),
    ['order-carpet', 0.8, F, 0.4, 0],
    ['broken-rods', 4.9, F, -3.3, -20],
  ],
  hung: [
    ['order-hands', 0, F + 2.55, -4.5, 0],
    curtain(2.6, -4.5, 0, 0),
    curtain(6.5, 0.4, -90, 1),
    ['order-ladder', -6.5, F, 1.2, 90],
  ],
  blocking: { 'porter-desk': 0.95, 'order-candles': 0.6, 'broken-rods': 0.8 },
};

const MEASURES: InsideRoom = {
  id: 'hall-of-measures',
  name: 'The Hall of Measures',
  shape: shapeOf('hall-of-measures'),
  look: {
    rules: 0x6e1a26,
    breaks: 0xfff0c8,
    wears: 'the one light at the far end',
    light: { color: 0xffc8a8, strength: 0.7 },
    soft: { above: 0x94404a, below: 0x521822, strength: 1.25 },
    lamps: 0xffd890,
    lampsLit: 0.6,
    dark: 0x120407,
    motes: [
      {
        colors: [0xfff0c8, 0xffc878, 0x9a4a3a],
        rise: 0.1,
        every: 1.6,
        shape: 'dot',
        from: { x: 13, y: 2.4, z: 0, within: 4 },
      },
    ],
  },
  things: [
    ['long-carpet', 0, F, 0.6, 0],
    ['far-light', 13.7, F, -2, 0],
    candles(-13.8, 2.6, 60, 0),
    candles(-4.4, 2.8, 10, 1),
    candles(4.4, 2.8, -20, 0),
  ],
  hung: [
    ['told-outlines', -7.4, F + 2.35, -3.4, 0, 0],
    ['told-outlines', 6.6, F + 2.35, -3.4, 0, 1],
    ...FRAMES.map(({ x, y, z }): Row => ['empty-frame', x, y - 0.53, z, 0]),
    curtain(-15, 0.6, 90, 0),
    curtain(15, 0.6, -90, 2),
  ],
  blocking: { 'order-candles': 0.6, 'far-light': 0.7 },
};

const TELLING: InsideRoom = {
  id: 'the-telling',
  name: 'The Telling',
  shape: shapeOf('the-telling'),
  look: {
    rules: 0x2e2238,
    breaks: 0xffc860,
    wears: 'the pool of lamplight that the chair stands in',
    light: { color: 0xe0c8ff, strength: 0.6 },
    soft: { above: 0x5e4a74, below: 0x3a2a3e, strength: 1.2 },
    lamps: 0xffd070,
    lampsLit: 0.8,
    dark: 0x0a0710,
    motes: [
      {
        colors: [0xffe9a8, 0xffc050],
        rise: 0.16,
        every: 2,
        shape: 'dot',
        from: { x: 0, y: 1.8, z: 1.5, within: 1.8 },
      },
    ],
  },
  things: [
    ['telling-chair', CHAIR.x, F, CHAIR.z, 180],
    ['telling-lamp', CHAIR.x + 1.6, F, CHAIR.z + 1, 0],
    ['lamp-pool', CHAIR.x, F, CHAIR.z - 0.4, 0],
    ...LISTENERS.map(({ x, z, turn }): Row => ['order-stool', x, F, z, turn]),
  ],
  hung: [curtain(-5.6, 0, 90, 0), curtain(5.6, 0, -90, 3)],
  // One sits down in the chair, so it stands in nobody's way.
  blocking: { 'telling-lamp': 0.5, 'order-stool': 0.9 },
};

const LINES: InsideRoom = {
  id: 'snapped-lines',
  name: 'The Snapped Lines',
  shape: shapeOf('snapped-lines'),
  look: {
    rules: 0x24406e,
    breaks: 0xf4e2b0,
    wears: 'the labels, one on every spool',
    light: { color: 0xc4dcff, strength: 0.8 },
    soft: { above: 0x5476a8, below: 0x2a3a5c, strength: 1.35 },
    lamps: 0xffe0a0,
    lampsLit: 0.5,
    dark: 0x060c18,
    motes: [{ colors: [0xdcecff, 0x7a9ac8], rise: -0.06, every: 0.9, shape: 'dot' }],
  },
  things: [
    ['spool-shelf', -4.8, F, -4, 0, 0],
    ['spool-shelf', -1.4, F, -4, 0, 1],
    ['spool-shelf', 5.4, F, -4, 0, 2],
    ['thin-spool', THIN_SPOOL.x, F, THIN_SPOOL.z - 1, 0],
    ['reading-table', 0.4, F, 1.2, 0],
    candles(6.5, 3.9, -30, 1),
  ],
  hung: [curtain(-7.4, 2.2, 90, 2), curtain(7.4, 0.4, -90, 1)],
  blocking: {
    'spool-shelf': 0.95,
    'thin-spool': 0.7,
    'reading-table': 0.9,
    'order-candles': 0.6,
  },
};

const SHORE: InsideRoom = {
  id: 'other-shore',
  name: 'The Other Shore',
  shape: shapeOf('other-shore'),
  look: {
    rules: 0x1a1e26,
    breaks: 0xd8f0f0,
    wears: 'the water, which is paler than anything that was ever in it',
    light: { color: 0xc8e0f0, strength: 0.7 },
    soft: { above: 0x5a7488, below: 0x2a3440, strength: 1.35 },
    lamps: 0xd8f0ff,
    lampsLit: 0.5,
    dark: 0x05070a,
    motes: [
      {
        colors: [0xffffff, 0xb8e0e0, 0x5a8090],
        rise: 0.28,
        every: 2.4,
        shape: 'ring',
        from: { x: 0, y: 0.9, z: -0.6, within: 5 },
      },
    ],
    sounds: [{ effect: 'deepDrop', every: [7, 15], at: { x: 0, z: -1 } }],
  },
  pools: [
    {
      area: 'hearsay',
      habitat: 'other-shore',
      pool: 'pale',
      glow: { rim: 0xd8f4f0, deep: 0x4a7a8c, light: 0xffffff },
      shines: [
        { x: -4.6, y: 1.6, z: -0.6 },
        { x: 0, y: 1.6, z: -3 },
        { x: 4.6, y: 1.6, z: -0.6 },
        { x: 0, y: 1.6, z: 2.6 },
      ],
    },
  ],
  things: [
    ['shore-stones', -8.6, F, -4.6, 20, 0],
    ['shore-stones', 8.8, F, -4.4, -30, 1],
    ['shore-stones', -8.2, F, 5, 100, 1],
    candles(-3.2, 6.3, 20, 0),
    candles(8.4, 4.8, -30, 1),
  ],
  hung: [curtain(-11, 0.4, 90, 3), curtain(11, 0.4, -90, 0)],
  blocking: { 'shore-stones': 0.85, 'order-candles': 0.6 },
};

const side = (
  room: string,
  [x, z, reach]: readonly [number, number, number],
  label: string,
  [standX, standZ, facing]: readonly [number, number, number],
) => ({ room, x, z, reach, label, stand: { x: standX, z: standZ, facing } });

export const UNLANDED_INSIDES: readonly Inside[] = [
  {
    id: 'unlanded',
    name: 'The Unlanded',
    of: 'weighhouse',
    pack: 'unlanded',
    rooms: [GATE, MEASURES, TELLING, LINES, SHORE],
    doors: [
      {
        id: 'crooked-stone',
        kind: 'ladder',
        opens: { quest: { id: UNLANDED_QUEST, from: 1 } },
        shut: 'A crooked stone. Two hands are cut into it, held apart. It has nothing to say to you, and says so.',
        a: {
          ...STONE_AT,
          reach: 1.9,
          label: 'Down past the stone',
          stand: { x: STONE_AT.x + 0.9, z: STONE_AT.z + 0.5, facing: 45 },
        },
        b: side('unlanded-gate', [-5.8, 1.2, 0.8], 'Up to the Weighhouse', [-4.5, 1.2, 90]),
      },
      {
        id: 'measures-lift',
        kind: 'lift',
        a: side('unlanded-gate', [2.6, -3.8, 0.8], 'Down to the halls', [2.6, -2.4, 0]),
        b: side('hall-of-measures', [-14.3, 0.6, 0.8], 'Up to the gate', [-12.9, 0.6, 90]),
      },
      {
        id: 'telling-door',
        kind: 'door',
        a: side('hall-of-measures', [14.3, 0.6, 0.8], 'On, to the Telling', [12.9, 0.6, -90]),
        b: side('the-telling', [-4.9, 0, 0.7], 'Back to the long hall', [-3.6, 0, 90]),
      },
      {
        id: 'lines-door',
        kind: 'door',
        a: side('the-telling', [4.9, 0, 0.7], 'On, to the Snapped Lines', [3.6, 0, -90]),
        b: side('snapped-lines', [-6.7, 2.2, 0.8], 'Back to the Telling', [-5.4, 2.2, 90]),
      },
      {
        id: 'shore-lift',
        kind: 'lift',
        a: side('snapped-lines', [6.7, 0.4, 0.8], 'Down to the water', [5.4, 0.4, -90]),
        b: side('other-shore', [-10.3, 0.4, 0.8], 'Up to the Snapped Lines', [-8.9, 0.4, 90]),
      },
      {
        id: 'gate-lift',
        kind: 'lift',
        a: side('unlanded-gate', [5.8, 0.4, 0.8], 'Straight to the water', [4.5, 0.4, -90]),
        b: side('other-shore', [10.3, 0.4, 0.8], 'Up to the gate', [8.9, 0.4, -90]),
      },
    ],
  },
];
