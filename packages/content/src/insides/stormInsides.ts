import type { Inside, InsideDoor, InsideRoom, RoomShape } from '../insideTypes.ts';
import { onCrown } from '../places/stormcrown/at.ts';
import shapes from './stormInsides.json' with { type: 'json' };

/**
 * What lies indoors in Lee Harbour (task 5.22): the room of the candle that has never
 * gone out, the parlour of the inn where everything is screwed down, and what is behind
 * the door under the breakwater, which is dry only for a few seconds after each seventh
 * wave: the inner side of the crown's own rim. The outlines are in `stormInsides.json`,
 * which Blender builds the shells from (`tools/models/place_storm_insides.py`).
 */

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};
/** The floor of every one of these rooms. */
const F = 1;

const CANDLE: InsideRoom = {
  id: 'candle-room',
  name: 'The Candle Room',
  shape: shapeOf('candle-room'),
  look: {
    rules: 0x4a5c94,
    breaks: 0xf6c84a,
    wears: 'the candle',
    light: { color: 0xffe2a8, strength: 1.1 },
    soft: { above: 0x8c9cd0, below: 0x3c3a60, strength: 1.35 },
    lamps: 0xffc860,
    lampsLit: 0.6,
    dark: 0x0a0c1c,
    rain: 0.5,
    motes: [{ colors: [0xfff0c0, 0xf6c84a, 0xb87838], rise: 0.35, every: 2, shape: 'dot' }],
    sounds: [{ effect: 'clockTick', every: [12, 22] }],
  },
  things: [
    ['first-candle', 0, F, -1.3, 0],
    ['candle-chair', 2.5, F, -0.9, -60],
    ['candle-ends', -2.7, F, 0.2, 90],
    ['quay-boots', 2.9, F, 2.2, -90],
    ['storm-mat', 0, F, 2.6, 0, 0],
  ],
  blocking: { 'first-candle': 0.9, 'candle-chair': 0.9, 'candle-ends': 1 },
};

const BATTENED: InsideRoom = {
  id: 'battened-room',
  name: 'The Battened Hatch',
  shape: shapeOf('battened-room'),
  look: {
    rules: 0x4f8a80,
    breaks: 0xc8463c,
    wears: 'the cloths, nailed to the tables',
    light: { color: 0xffe8c8, strength: 1.15 },
    soft: { above: 0xa8d0c4, below: 0x4a5a58, strength: 1.3 },
    lamps: 0xffb860,
    lampsLit: 0.35,
    dark: 0x0a1614,
    underfoot: 'boards',
    rain: 0.55,
    motes: [{ colors: [0xffffff, 0xd8e4dc, 0x9ab0a8], rise: 0.3, every: 1.5, shape: 'dot' }],
    sounds: [
      { effect: 'chainsPull', every: [9, 18] },
      { effect: 'clockTick', every: [11, 19] },
    ],
  },
  things: [
    ['battened-table', -2.7, F, -0.4, 0, 0],
    ['battened-table', 2.3, F, 0.3, 0, 1],
    ['battened-stove', -4.1, F, -2.4, 40],
    ['guest-chair', 3.9, F, -2.3, -35],
    ['storm-mat', 0, F, 3, 0, 1],
  ],
  hung: [['battened-wall', 0.4, F, -3.4, 0]],
  blocking: { 'battened-table': 1, 'battened-stove': 0.9, 'guest-chair': 0.9 },
};

const UNDER: InsideRoom = {
  id: 'under-the-wall',
  name: 'Under the Wall',
  shape: shapeOf('under-the-wall'),
  look: {
    rules: 0xc89a34,
    breaks: 0x58b8d0,
    wears: 'the sea, in the one chink',
    light: { color: 0xffe8b0, strength: 1.15 },
    soft: { above: 0xf0cc78, below: 0x5c4a34, strength: 1.35 },
    lamps: 0x8ce0f0,
    lampsLit: 0.4,
    dark: 0x140e08,
    motes: [{ colors: [0xffffff, 0xb8ecf0, 0x58b8d0], rise: -2.2, every: 3, shape: 'dot' }],
    sounds: [
      { effect: 'drip', every: [3, 7] },
      { effect: 'crownRings', every: [16, 30] },
    ],
  },
  things: [
    ['rim-stone', -5.4, F, 0.1, 0, 0],
    ['rim-stone', 5.3, F, 0, 0, 1],
    ['rim-shells', 3.4, F, -1.7, 0],
    ['storm-mat', 0, F, 2.4, 0, 0],
  ],
  // What it is lined with: felt, folded over, and a frill on it.
  hung: [['rim-lining', 0, F, -3.3, 0]],
  blocking: { 'rim-stone': 0.9 },
};

/** A door out in the harbour and the one behind it, which is in the middle of the near wall. */
const door = (
  room: string,
  z: number,
  out: { x: number; z: number; label: string; stand: { x: number; z: number; facing: number } },
  more: Partial<InsideDoor> = {},
): InsideDoor => ({
  id: `${room}-door`,
  kind: 'door',
  a: {
    ...onCrown(out.x, out.z),
    reach: 1.7,
    label: out.label,
    stand: { ...onCrown(out.stand.x, out.stand.z), facing: out.stand.facing },
  },
  b: {
    room,
    x: 0,
    z,
    reach: 0.75,
    label: 'Go out',
    stand: { x: 0, z: z - 1.2, facing: 180 },
  },
  ...more,
});

/** Where the door under the breakwater is, round the middle of the isles. */
export const WAVE_DOOR = { x: -41.8, z: 157.4 } as const;

export const STORM_INSIDES: readonly Inside[] = [
  {
    id: 'the-candle-room',
    name: 'The Candle Room',
    of: 'stormcrown-isles',
    pack: 'storm',
    rooms: [CANDLE],
    doors: [
      door('candle-room', 2.6, {
        x: -30.6,
        z: 128.1,
        label: 'Go in',
        stand: { x: -30, z: 129.2, facing: 30 },
      }),
    ],
  },
  {
    id: 'the-battened-hatch',
    name: 'The Battened Hatch',
    of: 'stormcrown-isles',
    pack: 'storm',
    rooms: [BATTENED],
    doors: [
      door('battened-room', 3, {
        x: -27.5,
        z: 137.4,
        label: 'Go in',
        stand: { x: -26.4, z: 138, facing: 60 },
      }),
    ],
  },
  {
    id: 'under-the-breakwater',
    name: 'Under the Wall',
    of: 'stormcrown-isles',
    pack: 'storm',
    rooms: [UNDER],
    doors: [
      door(
        'under-the-wall',
        2.4,
        {
          ...WAVE_DOOR,
          label: 'Pull it open, quickly',
          stand: { x: -40.6, z: 155.8, facing: 120 },
        },
        {
          opens: { wave: true },
          shut: 'The sea stands in it up to the handle. Only the seventh sucks it dry, for a few seconds.',
        },
      ),
    ],
  },
];
