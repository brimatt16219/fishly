import type { Inside, RoomShape } from '../insideTypes.ts';
import shapes from './halfPintLowerInsides.json' with { type: 'json' };

/**
 * Where one gets out of the Half-Pint in the lower two layers (tasks 5.71.3 and 5.71.4): a
 * shore under a ledge that has kept its air, beside a green lake on the sea bed; and the
 * stop at the end of the Road, under a glass roof that has kept its own. Neither has a door:
 * she waits, as in the hall of small change. The outlines are in `halfPintLowerInsides.json`,
 * which Blender builds the shells from (`tools/models/place_half_pint_lower_inside.py`).
 */
export const GREEN_LAKE = 'green-lake';
export const LAST_STOP = 'last-stop';
const rooms = shapes.rooms as unknown as Record<typeof GREEN_LAKE | typeof LAST_STOP, RoomShape>;
const lake = rooms[GREEN_LAKE];
const stop = rooms[LAST_STOP];
export const LAKE_FLOOR = lake.floor;
export const STOP_FLOOR = stop.floor;

/** Where one stands as one climbs out, round the middle of the room. */
export const LAKE_SHORE = { x: 5.4, z: 4.4, facing: 220 } as const;
export const STOP_PORCH = { x: 0, z: 4, facing: 180 } as const;

export const HALF_PINT_LOWER_INSIDES: readonly Inside[] = [
  {
    id: 'green-lake',
    name: 'The Green Lake',
    of: 'half-pint-yard',
    pack: 'half-pint-lower',
    noWayOut: 'half-pint',
    rooms: [
      {
        id: GREEN_LAKE,
        name: 'The Green Lake',
        shape: lake,
        look: {
          rules: 0x2c3c68,
          breaks: 0x5cf0a8,
          wears: 'the lake, and everything it falls on',
          light: { color: 0xc0d4ff, strength: 0.95 },
          soft: { above: 0x7c90d0, below: 0x2f8470, strength: 1.35 },
          lamps: 0xffc864,
          lampsLit: 0.6,
          dark: 0x060a1a,
          underfoot: 'sand',
          motes: [
            { colors: [0xe0fff0, 0x5cf0a8, 0x2c8468], rise: 0.25, every: 3, shape: 'dot' },
            { colors: [0xd8c0ff, 0xa878f0, 0x5c3c94], rise: 0.5, every: 1, shape: 'ring' },
          ],
          sounds: [
            { effect: 'drip', every: [7, 15] },
            { effect: 'pintLap', every: [5, 11], at: { x: -3, z: 0 } },
          ],
        },
        pools: [
          {
            area: 'half-pint',
            habitat: 'the-lamps',
            pool: 'lake',
            glow: { rim: 0xb4ffd8, deep: 0x1c7c64, light: 0xf0fff4 },
            shines: [
              { x: -4.4, y: 1.7, z: -1 },
              { x: 0, y: 1.7, z: 2.6 },
            ],
          },
          {
            area: 'half-pint',
            habitat: 'the-lamps',
            pool: 'berth',
            glow: { rim: 0xa8b8f0, deep: 0x1c2858, light: 0xffffff },
          },
        ],
        things: [
          ['lake-hut', 6, LAKE_FLOOR, -5, -30],
          ['lake-chair', 2.4, LAKE_FLOOR, -5.2, 10],
          ['lake-lamps', 9, LAKE_FLOOR, -0.8, -70],
          ['lake-stove', 3.9, LAKE_FLOOR, -6.8, 0],
          ['lake-reeds', -9.6, LAKE_FLOOR, -3.6, 0, 0],
          ['lake-reeds', -8.6, LAKE_FLOOR, 4.4, 60, 1],
          ['lake-reeds', -3.8, LAKE_FLOOR, 6.8, 120, 0],
          ['lake-reeds', -4.2, LAKE_FLOOR, -7, 200, 1],
        ],
        blocking: {
          'lake-hut': 0.86,
          'lake-chair': 0.6,
          'lake-lamps': 0.9,
          'lake-stove': 0.8,
          'lake-reeds': 0.6,
        },
      },
    ],
    doors: [],
  },
  {
    id: 'last-stop',
    name: 'The Last Stop',
    of: 'half-pint-yard',
    pack: 'half-pint-lower',
    noWayOut: 'half-pint',
    rooms: [
      {
        id: LAST_STOP,
        name: 'The Last Stop',
        shape: stop,
        look: {
          rules: 0x3c4c68,
          breaks: 0xffb040,
          wears: 'one lamp, and the line along the kerb',
          light: { color: 0xe4ecff, strength: 1.05 },
          soft: { above: 0x90a4cc, below: 0x584c40, strength: 1.3 },
          lamps: 0xffb850,
          lampsLit: 0.75,
          dark: 0x080c16,
          underfoot: 'stone',
          motes: [{ colors: [0xffffff, 0xa8bcd8, 0x54688c], rise: -0.3, every: 2, shape: 'dot' }],
          sounds: [
            { effect: 'drip', every: [10, 21] },
            { effect: 'pintTick', every: [4, 9], at: { x: 3.6, z: -4 } },
          ],
        },
        pools: [
          {
            area: 'half-pint',
            habitat: 'the-road',
            pool: 'berth',
            glow: { rim: 0xa8bcdc, deep: 0x1c2c48, light: 0xffffff },
            shines: [{ x: 0, y: 1.6, z: 7 }],
          },
        ],
        things: [
          ['stop-bench', -1.2, STOP_FLOOR, -3.6, 0],
          ['stop-lamp', 1.6, STOP_FLOOR, -4, 0],
          ['stop-timetable', 3.6, STOP_FLOOR, -4, -12],
          ['stop-machine', -5.4, STOP_FLOOR, -3.4, 30],
          ['stop-bags', -3.5, STOP_FLOOR, -3.4, 14],
          ['stop-post', 5.2, STOP_FLOOR, 1.8, 0],
          ['stop-bin', 5.6, STOP_FLOOR, -2, 0],
        ],
        blocking: {
          'stop-bench': 0.9,
          'stop-lamp': 0.5,
          'stop-timetable': 0.85,
          'stop-machine': 0.85,
          'stop-bags': 0.8,
          'stop-post': 0.5,
          'stop-bin': 0.8,
        },
      },
    ],
    doors: [],
  },
];
