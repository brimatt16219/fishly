/**
 * The caves under the old islands (task 5.117.2): one under each, with one
 * great root growing through them all. Outlines are in `caveInsides.json`,
 * which Blender builds the shells from (`tools/models/inside_caves.py`), and
 * what is done in each is in `caves.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { LAWN } from '../maps/rows.ts';
import shapes from './caveInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of every cave. */
export const CAVE_FLOOR = 1;

/** What stands over each way down, out in the world, in the sea's metres. */
export const CAVE_DOORS = {
  rods: { x: -13.4, y: LAWN, z: 4.1 },
} as const;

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

export const CAVE_INSIDES: readonly Inside[] = [
  {
    id: 'under-the-quay',
    name: 'Under the old quay',
    of: 'lanternquay',
    pack: 'first-rods',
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
];
