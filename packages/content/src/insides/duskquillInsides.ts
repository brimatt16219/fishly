import type { Inside, InsideDoor, InsideRoom, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { CASTLE_DOOR, onDuskquill, WING_DOOR } from '../places/duskquill/at.ts';
import shapes from './duskquillInsides.json' with { type: 'json' };

/**
 * Within the castle of Duskquill (task 5.143): twelve rooms on five levels, all of them joined.
 * Everything meets in the Stairwell, where two flights swing between landings by themselves and
 * wait while anybody stands on them (`packages/shared/src/duskquill.ts`). Outlines are in
 * `duskquillInsides.json`, which Blender reads too (`tools/models/inside_duskquill.py`).
 */
const shapeOf = (id: keyof typeof shapes.rooms) => shapes.rooms[id] as unknown as RoomShape;
export const STAIRWELL = 'the-stairwell';
export const GREAT_HALL = 'the-great-hall';
export const UNDERCROFT = 'the-undercroft';
export const STILLROOM = 'the-stillroom';
export const LIBRARY = 'the-library';
export const HIGH_STACKS = 'the-high-stacks';
export const SCHOOLROOM = 'the-long-schoolroom';
export const SCRIPTORIUM = 'the-scriptorium';
export const HEADS_STUDY = 'the-heads-study';
export const DOME_ROOM = 'the-dome';
export const LOST_WING = 'the-lost-wing-within';
export const LEFT_OUT = 'the-place-left-out';

/** The floors of the Stairwell, from the lowest. */
const [GROUND, FIRST, NEWEL, TOP] = [1, 4.2, 7.4, 10.6] as const;

const candles = (rows: readonly (readonly [number, number, number])[]): Row[] =>
  rows.map(([x, y, z], i): Row => ['castle-candle', x, y, z, i * 70, i % 3]);
const DUST = [
  { colors: [0xfff0c0, 0xe8c878, 0xb08c50], rise: 0.05, every: 3, shape: 'dot' },
] as const;

/**
 * The two flights that swing, each with the two ways it can lie: where its head is, which way it
 * goes down, and what bars its ends while it lies the other way.
 */
export const SWINGS = {
  upper: {
    long: 6.93,
    lies: {
      dome: {
        head: { x: -3.6, y: NEWEL, z: -10.4, turn: 27.6 },
        sides: [
          [
            [-4.66, -9.84],
            [-1.45, -3.7],
          ],
          [
            [-2.54, -10.96],
            [0.67, -4.81],
          ],
        ],
        bars: [
          [
            [-4.8, -9.77],
            [-2.4, -11.03],
          ],
          [
            [-1.59, -3.63],
            [0.81, -4.88],
          ],
        ],
      },
      study: {
        head: { x: 5.6, y: NEWEL, z: -10.4, turn: -27.6 },
        sides: [
          [
            [4.54, -10.96],
            [1.33, -4.81],
          ],
          [
            [6.66, -9.84],
            [3.45, -3.7],
          ],
        ],
        bars: [
          [
            [4.4, -11.03],
            [6.8, -9.77],
          ],
          [
            [1.19, -4.88],
            [3.59, -3.63],
          ],
        ],
      },
    },
  },
  lower: {
    long: 7.63,
    lies: {
      west: {
        head: { x: -1.82, y: FIRST, z: -0.58, turn: -70.2 },
        sides: [
          [
            [-2.23, -1.71],
            [-9.41, 0.87],
          ],
          [
            [-1.42, 0.55],
            [-8.59, 3.13],
          ],
        ],
        bars: [
          [
            [-2.28, -1.85],
            [-1.37, 0.69],
          ],
          [
            [-9.46, 0.73],
            [-8.54, 3.27],
          ],
        ],
      },
      east: {
        head: { x: 3.82, y: FIRST, z: -0.58, turn: 70.2 },
        sides: [
          [
            [3.42, 0.55],
            [10.59, 3.13],
          ],
          [
            [4.23, -1.71],
            [11.41, 0.87],
          ],
        ],
        bars: [
          [
            [3.37, 0.69],
            [4.28, -1.85],
          ],
          [
            [10.54, 3.27],
            [11.46, 0.73],
          ],
        ],
      },
    },
  },
} as const;
type Way = NonNullable<InsideRoom['ways']>[number];
/** Each way a flight can lie, as a way that is open while it lies so. Its id is what the room says. */
export const swingWay = (flight: string, lie: string): string => `swing-${flight}-${lie}`;
const swings: Way[] = Object.entries(SWINGS).flatMap(([flight, { lies }], variant) =>
  Object.entries(lies).map(([lie, { head, bars }]): Way => {
    const id = swingWay(flight, lie);
    return {
      id,
      open: [{ by: 'drained', ledge: id }],
      walkways: [['castle-swing', head.x, head.y, head.z, head.turn, variant]],
      walls: bars as unknown as Way['walls'],
    };
  }),
);
/** The rails of a straight flight that goes down from `x, z` for `long` metres, towards +x or +z. */
const rails = (x: number, z: number, long: number, way: 'x' | 'z') =>
  [-1.15, 1.15].map((side) =>
    way === 'x'
      ? ([
          [x, z + side],
          [x + long, z + side],
        ] as const)
      : ([
          [x + side, z],
          [x + side, z + long],
        ] as const),
  );

const stairwell: InsideRoom = {
  id: STAIRWELL,
  name: 'The Stairwell',
  shape: shapeOf(STAIRWELL),
  look: {
    rules: 0x566079,
    breaks: 0xffc861,
    wears: 'the windows, the lanterns and the edges of the stairs',
    light: { color: 0xfff0d8, strength: 1.2 },
    soft: { above: 0xa8b4d8, below: 0x4c4664, strength: 1.35 },
    lamps: 0xffc870,
    lampsLit: 0.7,
    dark: 0x141726,
    underfoot: 'stone',
    motes: DUST,
    sounds: [{ effect: 'stepWood', every: [7, 15], at: { x: 1, z: -2 } }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'unlit-lake',
      pool: 'well',
      glow: { rim: 0xc0fff0, deep: 0x0c3448, light: 0x6ce0d8, from: 'thin' },
      shines: [
        { x: -4, y: 1.8, z: 1 },
        { x: 6, y: 1.8, z: 2 },
        { x: 12.6, y: 1.8, z: -9 },
      ],
    },
  ],
  things: [
    ['castle-front', -9, GROUND, 2, 90, 0],
    ['castle-front', -13, GROUND, 8, 0, 1],
    ['castle-front', -11.95, GROUND, -10.4, 0, 2],
    ['castle-front', -3.7, GROUND, -10.4, 0, 3],
    ['castle-front', 5.7, GROUND, -10.4, 0, 3],
    ['castle-front', 14, GROUND, 5.6, 0, 4],
    ['castle-front', 11, GROUND, 1.6, -90, 5],
    ['castle-front', -0.6, GROUND, -13.7, 90, 6],
    ['castle-front', 9, GROUND, -13.7, 90, 6],
    ['castle-newel', 1, GROUND, -1.6, 0],
    ['castle-founder', -5.6, GROUND, 9.6, 20],
    ['castle-globe', 9, GROUND, 10.4, 0],
    ['castle-arch', -8.9, GROUND, 5.6, 90, 0],
    ['castle-mat', 4, GROUND, 15.8, 0],
    ['castle-mat', 15.6, GROUND, 9.2, 90],
    ['castle-mat', 15.8, FIRST, 1.6, 90],
    ['castle-candelabra', 0.6, GROUND, 16.2, 0, 0],
    ['castle-candelabra', 7.4, GROUND, 16.2, 0, 0],
    ['castle-candelabra', 16.2, GROUND, 6.7, 0, 0],
    ['castle-candelabra', 16.2, FIRST, -1.4, 0, 0],
    ['castle-chandelier', 3, 10.4, 11, 0, 0],
    ['castle-seat', -2.6, GROUND, 13.6, 180],
    ['castle-seat', 10.8, GROUND, 14, 220],
    ...candles([
      [-6, 9, 6],
      [-2, 11, 9],
      [3, 10, 6],
      [8, 11.4, 4],
      [6, 9.4, 11],
      [-7, 12, 0],
      [12, 11.6, -6],
      [9, 13, -8],
      [1, 13.4, -7],
      [-11, 12.6, -7],
    ]),
  ],
  hung: [
    ['castle-window', 0.9, 8.6, -16.9, 0, 0],
    ['castle-sconce', -1.7, 12.4, -16.9, 0, 0],
    ['castle-sconce', 3.5, 12.4, -16.9, 0, 0],
    ['castle-sconce', -12, 9.4, -16.9, 0, 0],
    ['castle-sconce', -16.9, 6.4, 4, 90, 0],
    ['castle-sconce', -16.9, 3.4, 11, 90, 1],
    ['castle-sconce', -16.9, 3.4, 14.6, 90, 1],
    ['castle-window', 13, 5, -16.9, 0, 1],
    ['castle-window', -16.9, 9, 2, 90, 1],
    ['castle-window', -16.9, 9, -13, 90, 0],
    ['castle-banner', 10.4, 9.6, -16.9, 0, 0],
    ['castle-banner', 15.6, 9.6, -16.9, 0, 1],
    ['castle-banner', -16.9, 10, -5, 90, 2],
    ['castle-banner', -16.9, 10, 9, 90, 0],
    ['castle-picture', -16.9, 5.6, 5.6, 90, 0],
    ['castle-picture', -16.9, 5.8, -2, 90, 1],
    ['castle-picture', -15.4, 8.8, -16.9, 0, 2],
    ['castle-door', -10, NEWEL, -16.9, 0, 0],
    ['castle-door', -3.7, TOP, -16.9, 0, 1],
    ['castle-door', 5.7, TOP, -16.9, 0, 2],
    ['castle-door', -16.9, FIRST, 2, 90, 0],
  ],
  walkways: [
    ['castle-flight', -13, GROUND, 8, 0, 0],
    ['castle-flight', -13, FIRST, -10.4, 0, 1],
  ],
  ways: swings,
  walls: [
    ...rails(-13, 8, 5.6, 'z'),
    ...rails(-13, -10.4, 6.4, 'z'),
    ...Object.values(SWINGS).flatMap(({ lies }) =>
      Object.values(lies).flatMap(({ sides }) => sides),
    ),
  ],
  blocking: { 'castle-candelabra': 0.4, 'castle-seat': 0.8 },
};

/** Who eats in the Great Hall at any hour: along a table, at which one, and on which side of it. */
const EATING: readonly (readonly [number, number, 1 | -1])[] = [
  [-9.4, -5, 1],
  [-8.3, -5, 1],
  [-8.8, -5, -1],
  [-1.6, -5, 1],
  [3.2, -5, -1],
  [4.4, -5, -1],
  [3.8, -5, 1],
  [-6.2, 0, 1],
  [-5.1, 0, -1],
  [0.6, 0, 1],
  [1.8, 0, 1],
  [7.6, 0, -1],
  [-10, 5, 1],
  [-3.2, 5, -1],
  [-2.1, 5, 1],
  [-1, 5, 1],
  [8.4, 5, 1],
  [9.3, 5, -1],
];
const hall: InsideRoom = {
  id: GREAT_HALL,
  name: 'The Great Hall',
  shape: shapeOf(GREAT_HALL),
  look: {
    rules: 0xb4824c,
    breaks: 0x7c2c3c,
    wears: 'the long cloths, the banners and the fire',
    light: { color: 0xffe8c4, strength: 1.25 },
    soft: { above: 0xe8c498, below: 0x5c4458, strength: 1.3 },
    lamps: 0xffb860,
    lampsLit: 0.75,
    dark: 0x1c1420,
    underfoot: 'stone',
    motes: DUST,
    sounds: [{ effect: 'emberCrackle', every: [3, 7], at: { x: 4, z: -9 } }],
  },
  things: [
    ['castle-table', 0.4, GROUND, -5, 0, 0],
    ['castle-table', 0.4, GROUND, 0, 0, 1],
    ['castle-table', 0.4, GROUND, 5, 0, 2],
    ['hall-chair', 13.1, GROUND, 0, 90],
    ...EATING.map(
      ([x, z, side], i): Row => [
        'castle-student',
        x,
        GROUND + 0.5,
        z + side * 1.14,
        side > 0 ? 180 : 0,
        (i * 3) % 4,
      ],
    ),
    // Two of the academics, at the high table.
    ['castle-student', -20.9, 2.14, 1.8, 90, 4],
    ['castle-student', -20.9, 2.14, -3.6, 90, 5],
    ['castle-high-table', -20, 1.6, 0, 90],
    ['castle-steps', -16, GROUND, 0, 90],
    ['castle-hearth', 17.4, GROUND, -9.2, 0, 2],
    ['castle-seat', 14.7, GROUND, -3.6, 160],
    ['castle-seat', 20.6, GROUND, -3.6, 200],
    ['hall-sideboard', -8.6, GROUND, 9.2, 180, 0],
    ['hall-sideboard', 1, GROUND, 9.2, 180, 1],
    ['hall-sideboard', 10.6, GROUND, 9.2, 180, 0],
    ['castle-candelabra', -3.8, GROUND, 9.2, 0, 0],
    ['castle-candelabra', 5.8, GROUND, 9.2, 0, 0],
    ['castle-candelabra', 22.2, GROUND, 1.6, 0, 0],
    ['castle-candelabra', 22.2, GROUND, 6.4, 0, 0],
    ['castle-candelabra', -14.5, GROUND, -9.2, 0, 0],
    ['castle-candelabra', -0.5, GROUND, -9.2, 0, 0],
    ['castle-candelabra', -21.6, 1.6, 8.6, 0, 0],
    ['castle-candelabra', -21.6, 1.6, -8.6, 0, 0],
    ['castle-mat', 21.6, GROUND, 4, 90],
    // In three long clouds over the tables, and a few that have strayed.
    ...Array.from({ length: 66 }, (_, i): Row => {
      const row = i % 3;
      const n = Math.floor(i / 3);
      return [
        'hall-candle',
        -11.6 + n * 1.12 + ((i * 7) % 5) * 0.14,
        5.6 + ((i * 11) % 9) * 0.42,
        -5 + row * 5 + (((i * 13) % 7) - 3) * 0.42,
        i * 50,
        i % 3,
      ];
    }),
  ],
  hung: [
    ...[-18, -11, -4, 3].map((x): Row => ['castle-window', x, 3.4, -9.9, 0, 2]),
    ...[-14.5, -7.5, -0.5, 6.4].map((x, i): Row => ['hall-banner', x, 4.4, -9.9, 0, i % 3]),
    ['castle-window', 22.9, 5, -4, -90, 2],
    ['castle-window', -22.9, 5.6, 0, 90, 3],
    ['hall-banner', -22.9, 4.8, -6.4, 90, 0],
    ['hall-banner', -22.9, 4.8, 6.4, 90, 2],
    ['castle-door', 9.6, GROUND, -9.9, 0, 1],
  ],
  blocking: { 'castle-candelabra': 0.4, 'castle-seat': 0.8 },
};

const undercroft: InsideRoom = {
  id: UNDERCROFT,
  name: 'The Unlit Lake',
  shape: shapeOf(UNDERCROFT),
  look: {
    rules: 0x1c5468,
    breaks: 0x9cf4e4,
    wears: 'what glows in the water, and the moss that learnt it there',
    light: { color: 0xb8e4f0, strength: 1.05 },
    soft: { above: 0x7cb4c8, below: 0x2c3c5c, strength: 1.35 },
    lamps: 0x9cf4e4,
    lampsLit: 0.6,
    dark: 0x060f18,
    underfoot: 'stone',
    motes: [{ colors: [0xe4fff8, 0x9cf4e4, 0x3c9ca8], rise: 0.12, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'drip', every: [3, 8] }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'unlit-lake',
      pool: 'unlit',
      glow: { rim: 0xc0fff0, deep: 0x0c3448, light: 0x6ce0d8, from: 'deep' },
      shines: [
        { x: 9.6, y: 1.8, z: -4 },
        { x: 6, y: 1.8, z: 8 },
        { x: -6, y: 1.8, z: 9.4 },
      ],
    },
  ],
  things: [
    ['undercroft-pier', 11.6, GROUND, -11, 0, 0],
    ['undercroft-pier', 13, GROUND, 1, 0, 1],
    ['undercroft-pier', 8.6, GROUND, 11.4, 0, 0],
    ['undercroft-pier', -4.4, GROUND, 11.6, 0, 1],
    ['undercroft-pier', -15, GROUND, 12.4, 0, 0],
    ['undercroft-boat', 1.6, GROUND, 11.6, 100],
    ['undercroft-moss', 12.6, GROUND, -6.4, 0, 0],
    ['undercroft-moss', 11.4, GROUND, 5.8, 90, 1],
    ['undercroft-moss', -10, GROUND, 11.4, 40, 2],
    ['undercroft-moss', 17.8, GROUND, 12, 10, 0],
    ['undercroft-barrels', 18, GROUND, -3.4, 90],
    ['castle-candelabra', 18.6, GROUND, -13.4, 0, 1],
    ['castle-candelabra', 19, GROUND, 9, 0, 1],
    ['castle-candelabra', 4.4, GROUND, 14.2, 0, 1],
    ['castle-mat', 18.6, GROUND, 6, 90],
  ],
  hung: [['castle-door', 15.4, GROUND, -14.9, 0, 1]],
  blocking: { 'castle-candelabra': 0.4, 'undercroft-moss': 0.5 },
};

const stillroom: InsideRoom = {
  id: STILLROOM,
  name: 'The Stillroom',
  shape: shapeOf(STILLROOM),
  look: {
    rules: 0x3c6c54,
    breaks: 0xe88c4c,
    wears: 'the copper of the kettles and what boils over',
    light: { color: 0xe8f4d0, strength: 1.2 },
    soft: { above: 0xacd0a4, below: 0x4c4a40, strength: 1.35 },
    lamps: 0xffb45c,
    lampsLit: 0.65,
    dark: 0x0c1a18,
    underfoot: 'stone',
    motes: [{ colors: [0xf0ffd8, 0xa0e0a0, 0x5c9c74], rise: 0.3, every: 3, shape: 'ring' }],
    sounds: [{ effect: 'bubble', every: [2, 5], at: { x: 0, z: -4 } }],
  },
  things: [
    ['stillroom-kettle', -4.4, GROUND, -4.4, 0, 0],
    ['stillroom-kettle', 0, GROUND, -5.4, 0, 1],
    ['stillroom-kettle', 4.4, GROUND, -4.4, 0, 2],
    ['stillroom-bench', -5, GROUND, 1.4, 0, 0],
    ['stillroom-bench', 4.4, GROUND, 1.4, 0, 1],
    ['stillroom-stool', -5, GROUND, 3.2, 0],
    ['stillroom-stool', 4.4, GROUND, 3.2, 0],
    ['castle-chandelier', 0, 6.4, 0.6, 0, 1],
    ['castle-mat', 0, GROUND, 6.6, 0],
  ],
  hung: [
    ['castle-sconce', -9.9, 3.2, 6.2, 90, 2],
    ['castle-sconce', 9.9, 3.2, -2.6, -90, 2],
    ['castle-sconce', 9.9, 3.2, 3, -90, 2],
    ['castle-sconce', -3.9, 3.2, -8.9, 0, 2],
    ['castle-sconce', 3.9, 3.2, -8.9, 0, 2],
    ['stillroom-shelf', 0, GROUND, -8.9, 0, 0],
    ['stillroom-shelf', -9.9, GROUND, -1.4, 90, 1],
    ['stillroom-herbs', 0, 6.4, -8.9, 0],
    ['castle-window', -7.9, 4.6, -6.9, 45, 0],
    ['castle-window', 7.9, 4.6, -6.9, -45, 0],
    ['castle-door', -9.9, GROUND, 4, 90, 2],
  ],
  blocking: { 'stillroom-kettle': 0.8, 'stillroom-stool': 0.7 },
};

const LIBRARY_GALLERY = 5;
const LIBRARY_UPPER = 9.4;
const library: InsideRoom = {
  id: LIBRARY,
  name: 'The Library',
  shape: shapeOf(LIBRARY),
  look: {
    rules: 0x7c5434,
    breaks: 0xf0c868,
    wears: 'the lamps, the ladders and the gilt on ten thousand backs',
    light: { color: 0xfff0d0, strength: 1.25 },
    soft: { above: 0xe8cca0, below: 0x5a4650, strength: 1.35 },
    lamps: 0xffc870,
    lampsLit: 0.7,
    dark: 0x17121e,
    underfoot: 'boards',
    motes: DUST,
    sounds: [{ effect: 'turnPage', every: [4, 11] }],
  },
  things: [
    ['library-stack-front', 3.5, GROUND, -7, 0, 0],
    ['library-stack-front', -12, GROUND, -0.5, 90, 1],
    ['library-stack-front', -15.5, GROUND, 10, 0, 2],
    ['library-stack-front', -4.8, LIBRARY_GALLERY, -10.6, 0, 3],
    ['library-stack-front', -15.6, LIBRARY_GALLERY, -3.3, 90, 4],
    ['library-stack-front', -17.3, LIBRARY_GALLERY, 4, 0, 5],
    ['library-table', 0, GROUND, 1, 0, 0],
    ['library-table', 9, GROUND, 1, 0, 1],
    ['library-table', 6, GROUND, 9, 0, 0],
    ['library-case', 15.4, GROUND, -3.6, 0, 0],
    ['library-case', -8, GROUND, 11.4, 90, 1],
    ['library-ladder', 11.6, GROUND, -6.5, 0],
    ['library-ladder', -11.5, GROUND, -4, 90],
    ['castle-globe', 14.4, GROUND, 4, 0],
    ['castle-seat', 13.4, GROUND, 11.6, 200],
    ['castle-seat', -2, GROUND, 11.4, 170],
    ['castle-chandelier', 0, 8, 1, 0, 1],
    ['castle-chandelier', 9, 8, 1, 30, 1],
    ['castle-candelabra', 15.2, GROUND, 12.8, 200, 2],
    ['castle-candelabra', 0, GROUND, 12.8, 200, 2],
    ['castle-candelabra', 18.2, LIBRARY_GALLERY, -13, -45, 2],
    ['castle-candelabra', -12.8, LIBRARY_GALLERY, 9.3, 180, 2],
    ['castle-candelabra', 5.2, LIBRARY_UPPER, -13.3, 0, 2],
    ['castle-candelabra', -18.3, LIBRARY_UPPER, 3.3, 90, 2],
    ['castle-mat', 17.6, GROUND, 8, 90],
  ],
  hung: [
    ['castle-window', 12.4, 8.2, -13.9, 0, 3],
    ['castle-window', 1.4, 11.2, -13.9, 0, 0],
    ['castle-window', -14.4, 11.2, -13.9, 0, 0],
    ['castle-window', -18.9, 11.2, -9, 90, 0],
    ['castle-window', -18.9, 11.2, -3, 90, 0],
    ['castle-window', -18.9, 8.2, 7.4, 90, 0],
    ['castle-window', -18.9, 4, 12.2, 90, 0],
    ['library-wall-shelf', 7, LIBRARY_UPPER - 4.4, -13.9, 0, 0],
    ['library-wall-shelf', -3.4, LIBRARY_UPPER, -13.9, 0, 0],
    ['castle-door', -8.4, LIBRARY_UPPER, -13.9, 0, 2],
  ],
  walkways: [
    ['library-flight', -12, GROUND, 7, 90, 0],
    ['library-flight', 6, LIBRARY_GALLERY, -12.3, 90, 1],
  ],
  walls: [...rails(-12, 7, 8, 'x'), ...rails(6, -12.3, 8, 'x')],
  blocking: { 'castle-candelabra': 0.4, 'castle-seat': 0.8, 'castle-globe': 0.7 },
};

const stacks: InsideRoom = {
  id: HIGH_STACKS,
  name: 'The High Stacks',
  shape: shapeOf(HIGH_STACKS),
  look: {
    rules: 0x5c3c64,
    breaks: 0xf4e8d0,
    wears: 'loose pages, and the candles that look for them',
    light: { color: 0xf4e4e8, strength: 1.15 },
    soft: { above: 0xc4a4cc, below: 0x483c58, strength: 1.35 },
    lamps: 0xffc890,
    lampsLit: 0.65,
    dark: 0x140e1c,
    underfoot: 'boards',
    motes: [{ colors: [0xffffff, 0xf4e8d0, 0xb09cb8], rise: -0.08, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'turnPage', every: [3, 9] }],
  },
  things: [
    ['library-stack-front', -5.9, GROUND, -4, 0, 6],
    ['stacks-case', -8, GROUND, 0.6, 12, 0],
    ['stacks-case', -1.6, GROUND, 1.6, -8, 1],
    ['stacks-case', -7.4, GROUND, 6, -6, 2],
    ['stacks-case', 0.4, GROUND, 6.6, 10, 0],
    ['stacks-case', 8, GROUND, -1.4, 80, 1],
    ['stacks-case', 9.4, GROUND, 6.6, -4, 2],
    ['stacks-case', -8.4, 4.2, -5.4, 4, 1],
    ['stacks-pile', 12, GROUND, 8.4, 0, 0],
    ['stacks-pile', -12.4, GROUND, 8.6, 60, 1],
    ['stacks-pile', 4.4, GROUND, 1.6, 20, 2],
    ['stacks-pile', 0.6, 4.2, -9, 0, 0],
    ['castle-chandelier', 1.6, 6.6, 3.6, 0, 1],
    ['castle-candelabra', 13.2, GROUND, -5.6, -90, 2],
    ['castle-candelabra', 13.2, GROUND, 6.2, -90, 2],
    ['castle-candelabra', -13.2, GROUND, 6.6, 90, 2],
    ['castle-candelabra', -13.2, 4.2, -5, 90, 2],
    ['castle-mat', 4.6, GROUND, 8.8, 0],
    ['castle-mat', 12.8, GROUND, 3, 90],
    ...candles([
      [-10, 6, 3],
      [-4, 7, 4.4],
      [2, 6.4, 3],
      [6, 7.2, 2],
      [11, 6.6, 0],
      [-6, 7.6, -1.6],
    ]),
  ],
  hung: [
    ['library-wall-shelf', -6.4, 4.2, -9.9, 0, 1],
    ['castle-window', 6.2, 5, -9.9, 0, 0],
    ['castle-window', -13.9, 5.2, 7.6, 90, 0],
    ['castle-door', -12, 4.2, -9.9, 0, 1],
    ['castle-door', -13.9, GROUND, 3.6, 90, 2],
    ['stacks-odd-shelf', 11, GROUND, -9.9, 0],
  ],
  walkways: [['library-flight', 2, GROUND, -7, 90, 2]],
  walls: rails(2, -7, 6.4, 'x'),
  blocking: { 'castle-candelabra': 0.4, 'stacks-pile': 0.8, 'stacks-case': 0.9 },
};

/** Who sits in the Long Schoolroom: the middle of each, before what is added for the bench. */
const LEARNING: readonly (readonly [number, number, number])[] = [
  [-7.9, GROUND, -2.4],
  [-6.3, GROUND, -2.4],
  [-3, GROUND, -2.4],
  [2.9, GROUND, -2.4],
  [6.3, GROUND, -2.4],
  [-4.5, GROUND, 0.9],
  [4.5, GROUND, 0.9],
  [7.9, GROUND, 0.9],
  [-6.4, 1.6, 4.2],
  [3, 1.6, 4.2],
  [7.8, 2.2, 7.2],
];
const schoolroom: InsideRoom = {
  id: SCHOOLROOM,
  name: 'The Long Schoolroom',
  shape: shapeOf(SCHOOLROOM),
  look: {
    rules: 0x44746c,
    breaks: 0xffb84c,
    wears: 'the desks in the sun, and the chalk that writes by itself',
    light: { color: 0xfff4d8, strength: 1.35 },
    soft: { above: 0xc0dcd0, below: 0x545460, strength: 1.35 },
    lamps: 0xffc870,
    lampsLit: 0.55,
    dark: 0x10191e,
    underfoot: 'boards',
    motes: DUST,
    sounds: [{ effect: 'chalk', every: [4, 9], at: { x: 0, z: -8 } }],
  },
  things: [
    ...[-7.1, -3.7, 3.7, 7.1].flatMap((x, i): Row[] => [
      ['school-desk', x, GROUND, -2.4, 0, (i + 1) % 3],
      ['school-desk', x, GROUND, 0.9, 0, i % 3],
      ['school-desk', x, 1.6, 4.2, 0, (i + 1) % 3],
      ['school-desk', x, 2.2, 7.2, 0, (i + 2) % 3],
    ]),
    ['castle-steps', 0, GROUND, 3, 0],
    ['castle-steps', 0, 1.6, 6, 0],
    ...LEARNING.map(
      ([x, y, z], i): Row => ['castle-student', x, y + 0.55, z + 0.5, 180, (i * 3 + 1) % 4],
    ),
    ['stacks-case', -13, GROUND, 0.6, 90, 0],
    ['stacks-case', 13, GROUND, 0.6, -90, 2],
    ['school-lectern', 4.6, GROUND, -6.4, 0],
    ['castle-globe', -10.4, GROUND, -6, 0],
    ['school-skeleton', 11, GROUND, -6.6, -20],
    ['castle-chandelier', 0, 7.4, 0.6, 0, 2],
    ['castle-chandelier', 0, 7.4, -5, 0, 2],
    ['castle-mat', 12.8, GROUND, -3.6, 90],
  ],
  hung: [
    ['school-chart', -5.7, 2.4, -8.9, 0, 0],
    ['school-chart', 5.7, 2.4, -8.9, 0, 1],
    ['school-chart', -13.9, 5, 0.6, 90, 2],
    ['school-chart', 13.9, 5, 0.6, -90, 0],
    ['school-chart', 13.9, 4, 5, -90, 1],
    ['castle-sconce', -13.9, 4, -6.6, 90, 0],
    ['castle-sconce', -13.9, 4, -1.6, 90, 0],
    ['castle-sconce', 13.9, 4, -6.4, -90, 0],
    ['school-board', 0, 2, -8.9, 0],
    ['castle-window', -10, 5, -8.9, 0, 3],
    ['castle-window', 10, 5, -8.9, 0, 3],
    ['castle-window', -13.9, 5, 5, 90, 3],
    ['castle-door', -13.9, GROUND, -4, 90, 0],
  ],
  blocking: { 'stacks-case': 0.9, 'castle-globe': 0.7, 'school-desk': 0.85 },
};

const scriptorium: InsideRoom = {
  id: SCRIPTORIUM,
  name: 'The Scriptorium',
  shape: shapeOf(SCRIPTORIUM),
  look: {
    rules: 0x5848a0,
    breaks: 0xe8f4ff,
    wears: 'the signs that go round the table, and never through it',
    light: { color: 0xd4ccff, strength: 0.95 },
    soft: { above: 0xb4a4f0, below: 0x443c6c, strength: 1.15 },
    lamps: 0xc8b8ff,
    lampsLit: 0.85,
    dark: 0x100c24,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xd4c8ff, 0x7c68d8], rise: 0.2, every: 4, shape: 'plus' }],
    sounds: [{ effect: 'glassHum', every: [6, 12], at: { x: 0, z: -1 } }],
  },
  things: [
    ['script-table', 0, 1.6, -1, 0],
    ['castle-steps', 0, GROUND, 3.2, 0],
    ['script-ring', 0, 4.9, -1, 0],
    ['script-desk', -6.4, GROUND, -4.4, 55],
    ['script-desk', 6.4, GROUND, -4.4, -55],
    ['script-stele', -6.6, GROUND, 4.8, 140, 0],
    ['script-stele', 6.6, GROUND, 4.8, 220, 1],
    ['script-lamp', -3.2, GROUND, 8.7, 0],
    ['script-lamp', 3.2, GROUND, 8.7, 0],
    ['script-lamp', 0, GROUND, -8.7, 0],
  ],
  hung: [
    ['castle-window', 0, 4.4, -9.5, 0, 3],
    ['castle-window', -6.75, 4.6, -6.75, 45, 0],
    ['castle-window', 6.75, 4.6, -6.75, -45, 0],
    ['castle-door', -9.5, GROUND, 0, 90, 0],
  ],
  blocking: { 'script-lamp': 0.4, 'script-stele': 0.8, 'script-desk': 0.8 },
};

const study: InsideRoom = {
  id: HEADS_STUDY,
  name: "The Head's Study",
  shape: shapeOf(HEADS_STUDY),
  look: {
    rules: 0x7c3440,
    breaks: 0x4cb4a4,
    wears: 'the great clock-fish in its tank, and the lamp on the desk',
    light: { color: 0xffe8d0, strength: 1.2 },
    soft: { above: 0xe4b4a0, below: 0x503c50, strength: 1.35 },
    lamps: 0xffc070,
    lampsLit: 0.7,
    dark: 0x1a0e18,
    underfoot: 'boards',
    motes: DUST,
    sounds: [{ effect: 'emberCrackle', every: [3, 8], at: { x: 6, z: -5 } }],
  },
  things: [
    ['study-desk', 0, GROUND, -3.6, 0],
    ['study-tank', -5.8, GROUND, -3, 45],
    ['study-rug', 0, GROUND, 1.6, 0],
    ['study-perch', 4.4, GROUND, 1.6, -30],
    ['castle-seat', -3.4, GROUND, 3.6, 140],
    ['castle-seat', 2.6, GROUND, 4.4, 210],
    ['castle-candelabra', -7.8, GROUND, 2.4, 0, 0],
    ['castle-candelabra', 3.2, GROUND, -7.8, 0, 0],
    ['castle-mat', 0, GROUND, 7.4, 0],
  ],
  hung: [
    ['castle-window', 0, 3.4, -8.6, 0, 3],
    ['study-shelves', -6.1, GROUND, -6.1, 45, 0],
    ['castle-hearth', 6.1, GROUND, -6.1, -45, 1],
    ['castle-picture', -8.6, 3.6, 0, 90, 0],
    ['castle-picture', 8.6, 3.6, 0, -90, 1],
  ],
  blocking: { 'castle-candelabra': 0.4, 'castle-seat': 0.8 },
};

const dome: InsideRoom = {
  id: DOME_ROOM,
  name: 'The Dome',
  shape: shapeOf(DOME_ROOM),
  look: {
    rules: 0x2c3880,
    breaks: 0xf0c060,
    wears: 'the great telescope, and the stars that are only painted',
    light: { color: 0xdce4ff, strength: 1.2 },
    soft: { above: 0x9cacf0, below: 0x3c4070, strength: 1.4 },
    lamps: 0xffd890,
    lampsLit: 0.6,
    dark: 0x080c24,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xc8d4ff, 0x6c80d0], rise: 0.02, every: 4, shape: 'plus' }],
    sounds: [{ effect: 'clockTick', every: [4, 9], at: { x: 0, z: -2.4 } }],
  },
  things: [
    ['dome-telescope', 0, 3, -2.8, 0],
    ['dome-base', 0, GROUND, -2.4, 0],
    ['dome-map', 0, GROUND, 0, 0],
    ['dome-desk', -9, GROUND, 4.4, 115],
    ['dome-desk', 9, GROUND, 4.8, -115],
    ['castle-globe', -8.6, GROUND, -5, 0],
    ['dome-moons', 8.6, GROUND, -5, 0],
    ['castle-candelabra', -4.6, GROUND, 10.8, 0, 3],
    ['castle-candelabra', 4.6, GROUND, 10.8, 0, 3],
    ['castle-candelabra', 3.6, GROUND, -11.2, 0, 3],
    ['castle-mat', 11.6, GROUND, 0, 90],
  ],
  hung: [
    ['dome-slit', 0, 2.4, -12.6, 0],
    ['castle-door', -12.6, GROUND, 0, 90, 1],
  ],
  walkways: [['library-flight', 0, GROUND, 2.8, 0, 3]],
  walls: rails(0, 2.8, 4.6, 'z'),
  blocking: { 'castle-candelabra': 0.4, 'castle-globe': 0.7 },
};

const lostWing: InsideRoom = {
  id: LOST_WING,
  name: 'The Lost Wing',
  shape: shapeOf(LOST_WING),
  openAir: true,
  look: {
    rules: 0x5c7c4c,
    breaks: 0xa89cf4,
    wears: 'the pages that whisper, and the panes that are left',
    light: { color: 0xe8f0dc, strength: 1.3 },
    soft: { above: 0xb4ccb8, below: 0x4c5444, strength: 1.35 },
    lamps: 0xc0b0ff,
    dark: 0x141e24,
    underfoot: 'grass',
    motes: [{ colors: [0xffffff, 0xc8bcff, 0x7c74c0], rise: 0.1, every: 4, shape: 'dot' }],
    sounds: [{ effect: 'whisper', every: [5, 11] }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'drowned-aisle',
      pool: 'drowned',
      glow: { rim: 0xdcd4ff, deep: 0x2c2c74, light: 0xa89cf4, from: 'thin' },
      shines: [
        { x: 0, y: 1.6, z: 4 },
        { x: 8, y: 1.6, z: -4 },
      ],
    },
  ],
  things: [
    ['library-stack-front', -15.5, GROUND, -1, 0, 7],
    ['library-stack-front', -11, GROUND, -5, 90, 8],
    ['wing-tree', 13, GROUND, -4.6, 0],
    ['wing-case', -6.8, GROUND, 6.2, 8, 0],
    ['wing-case', 1.6, GROUND, 6.8, -10, 1],
    ['wing-case', 9.6, GROUND, 4.4, 70, 0],
    ['wing-lectern', -17.6, 3.6, -6, 30],
    ['wing-fern', 9.8, GROUND, -7.4, 0, 0],
    ['wing-fern', -9.6, GROUND, 3, 80, 1],
    ['wing-fern', 17.4, GROUND, 2, 40, 0],
    ['wing-fern', -18.6, GROUND, 7.4, 140, 1],
    ['wing-fern', 4.6, GROUND, 4.6, 200, 1],
    ['wing-lamp', -12.8, GROUND, 4.8, 0],
    ['wing-lamp', 12, GROUND, 6.8, 0],
    ['wing-lamp', -12.2, 3.6, -7.6, 0],
    ['castle-mat', 16, GROUND, 7.6, 0],
    ['castle-mat', 18.6, GROUND, -4, 90],
  ],
  hung: [
    ['wing-window', -5, 2.4, -8.9, 0, 0],
    ['wing-window', 0.6, 2.4, -8.9, 0, 1],
    ['wing-window', 6.2, 2.4, -8.9, 0, 0],
    ['wing-window', -19.9, 4.6, -5, 90, 1],
    ['wing-window', -19.9, 2.4, 4.4, 90, 0],
  ],
  walkways: [['library-flight', -15.5, GROUND, -1, 0, 4]],
  walls: rails(-15.5, -1, 4.8, 'z'),
  blocking: { 'wing-lamp': 0.4, 'wing-tree': 0.3, 'wing-fern': 0.3 },
};

const leftOut: InsideRoom = {
  id: LEFT_OUT,
  name: 'The Place Left Out',
  shape: shapeOf(LEFT_OUT),
  look: {
    rules: 0xb8c0d8,
    breaks: 0xffd85c,
    wears: 'whatever has fallen from the sky and has not gone out yet',
    light: { color: 0xf4f4ff, strength: 1.2 },
    soft: { above: 0xd4dcff, below: 0x5c6090, strength: 1.4 },
    lamps: 0xffe08c,
    lampsLit: 0.75,
    dark: 0x14182c,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xffe8a0, 0xffc040], rise: -0.3, every: 4, shape: 'plus' }],
    sounds: [{ effect: 'glassHum', every: [5, 11], at: { x: 0, z: -2 } }],
  },
  things: [
    ['leftout-cradle', 0, GROUND, -2.6, 0],
    ['leftout-star', -4, GROUND, 0.6, 0, 0],
    ['leftout-star', 4.2, GROUND, -0.6, 60, 1],
    ['leftout-star', 3, GROUND, 3.4, 130, 0],
    ['leftout-star', -3, GROUND, 3.8, 200, 1],
    ['castle-mat', 0, GROUND, 5.2, 0],
  ],
  hung: [
    ['leftout-hole', 0, 3, -6.2, 0],
    ['castle-picture', -6.2, 3, 0, 90, 2],
  ],
  blocking: { 'leftout-star': 0.5 },
};

type Side = InsideDoor['a'];
const side = (
  room: string,
  x: number,
  z: number,
  facing: number,
  label: string,
  reach = 1.3,
): Side => {
  const way = (facing * Math.PI) / 180;
  // Two metres and a bit into the room, looking away from the door.
  const stand = { x: x + Math.sin(way) * 2.3, z: z + Math.cos(way) * 2.3, facing };
  return { room, x, z, reach, label, stand };
};
const castleDoor = onDuskquill(CASTLE_DOOR.x, CASTLE_DOOR.z);
const wingDoor = onDuskquill(WING_DOOR.x, WING_DOOR.z);

export const DUSKQUILL_INSIDE: Inside = {
  id: 'within-duskquill',
  name: 'Duskquill Castle',
  of: 'duskquill',
  pack: 'duskquill',
  rooms: [
    stairwell,
    hall,
    undercroft,
    stillroom,
    library,
    stacks,
    schoolroom,
    scriptorium,
    study,
    dome,
    lostWing,
    leftOut,
  ],
  doors: [
    {
      id: 'castle-door',
      kind: 'door',
      a: {
        ...castleDoor,
        reach: 2.6,
        label: 'Into the castle',
        stand: { x: castleDoor.x, z: castleDoor.z + 2.4, facing: 0 },
      },
      b: side(STAIRWELL, 4, 16.4, 180, 'Out of the castle'),
    },
    {
      id: 'hall-door',
      kind: 'door',
      a: side(STAIRWELL, -8.6, 5.6, 90, 'To the Great Hall'),
      b: side(GREAT_HALL, 22.4, 4, -90, 'To the Stairwell'),
    },
    {
      id: 'lake-stair',
      kind: 'stairs',
      a: side(STAIRWELL, 16.4, 9.2, -90, 'Down to the lake'),
      b: side(UNDERCROFT, 15.4, -14.4, 0, 'Up to the Stairwell'),
    },
    {
      id: 'library-door',
      kind: 'door',
      a: side(STAIRWELL, -16.4, 2, 90, 'Into the Library'),
      b: side(LIBRARY, 18.4, 8, -90, 'To the Stairwell'),
    },
    {
      id: 'schoolroom-door',
      kind: 'door',
      a: side(STAIRWELL, -10, -16.4, 0, 'Into the Long Schoolroom'),
      b: side(SCHOOLROOM, -13.4, -4, 90, 'To the Stairwell'),
    },
    {
      id: 'dome-door',
      kind: 'stairs',
      a: side(STAIRWELL, -3.7, -16.4, 0, 'Up to the Dome'),
      b: side(DOME_ROOM, -12.1, 0, 90, 'Down to the Stairwell'),
    },
    {
      id: 'study-door',
      kind: 'door',
      a: side(STAIRWELL, 5.7, -16.4, 0, "To the Head's study"),
      b: side(HEADS_STUDY, 0, 8, 180, 'To the Stairwell'),
    },
    {
      id: 'stacks-landing',
      kind: 'door',
      a: side(STAIRWELL, 16.4, 1.6, -90, 'Into the High Stacks'),
      b: side(HIGH_STACKS, 13.4, 3, -90, 'To the Stairwell'),
    },
    {
      id: 'stillroom-door',
      kind: 'door',
      a: side(GREAT_HALL, 9.6, -9.4, 0, 'Into the Stillroom'),
      b: side(STILLROOM, 0, 7.4, 180, 'To the Great Hall'),
    },
    {
      id: 'stillroom-stair',
      kind: 'stairs',
      a: side(STILLROOM, -9.4, 4, 90, 'Down to the lake'),
      b: side(UNDERCROFT, 19.4, 6, -90, 'Up to the Stillroom'),
    },
    {
      id: 'stacks-door',
      kind: 'door',
      a: side(LIBRARY, -8.4, -13.4, 0, 'Into the High Stacks'),
      b: side(HIGH_STACKS, 4.6, 9.4, 180, 'To the Library'),
    },
    {
      id: 'dome-stair',
      kind: 'stairs',
      a: side(HIGH_STACKS, -12, -9.4, 0, 'Up to the Dome'),
      b: side(DOME_ROOM, 12.1, 0, -90, 'Down to the High Stacks'),
    },
    {
      id: 'scriptorium-door',
      kind: 'door',
      a: side(SCHOOLROOM, 13.4, -3.6, -90, 'Into the Scriptorium'),
      b: side(SCRIPTORIUM, -9, 0, 90, 'To the Long Schoolroom'),
    },
    {
      id: 'wing-stacks-door',
      kind: 'door',
      a: side(HIGH_STACKS, -13.4, 3.6, 90, 'Into the Lost Wing'),
      b: side(LOST_WING, 19.4, -4, -90, 'To the High Stacks'),
      opens: { quest: { id: 'a-place-is-kept', from: 6 } },
      shut: 'Nobody is whispering behind it.',
    },
    {
      id: 'wing-door',
      kind: 'door',
      a: {
        ...wingDoor,
        reach: 2.3,
        label: 'Into the Lost Wing',
        stand: { x: wingDoor.x + 2, z: wingDoor.z, facing: 90 },
      },
      b: side(LOST_WING, 16, 8.4, 180, 'Out onto the terrace'),
      opens: { quest: { id: 'a-place-is-kept', from: 6 } },
      shut: 'Locked, and overgrown on purpose.',
    },
    {
      id: 'left-out-door',
      kind: 'crawl',
      a: side(HIGH_STACKS, 11, -9.4, 0, 'Behind the shelf'),
      b: side(LEFT_OUT, 0, 5.7, 180, 'Back to the High Stacks'),
      opens: { quest: { id: 'what-the-plans-leave-out' } },
      shut: 'An odd shelf. It does not quite touch the wall.',
    },
  ],
};
