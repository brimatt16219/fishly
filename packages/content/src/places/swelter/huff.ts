import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { barrier, clear, LEVEL, line, type Row, SHAPE, sown, WATER, waysOf } from './shape.ts';

/**
 * The Huff (task 5.123.1): a grove behind the Night Bed that has been offended
 * for nine hundred years, since its cousins became a temple. Its trees stand
 * with their backs to whoever comes, and breathe out violet. With sweet-nod
 * behind an ear one is family until dawn, and otherwise it is a hazard like cold
 * and storm (`../../hazards.ts`).
 */
const Y = LEVEL.low;
const POOL = line(SHAPE.huffPool);

/** By the bench in the middle of the Night Bed, one beside another. */
export const WAKES_AT: readonly Corner[] = [-2.4, -0.8, 0.8, 2.4].map(
  (x): Corner => [SHAPE.bed.x + x, SHAPE.bed.z + 1.9],
);

/** The offended trees, round the middle of the place: where each stands, and which way it looks. */
export const HUFF_TREES = (
  [
    [-59.4, -21.4, 0],
    [-68, -23, 1],
    [-53, -27.4, 1],
    [-60.8, -29.4, 2],
    [-67.4, -28.2, 0],
    [-72.6, -32, 1],
    [-82.2, -30.4, 2],
    [-81, -39.4, 0],
    [-53, -39, 2],
    [-54.2, -47.4, 0],
    [-65.6, -53.8, 1],
    [-76.4, -53.2, 2],
  ] as const
).map(([x, z, variant]) => ({
  x,
  y: Y,
  z,
  variant,
  // Every one of them looks at the pool, and so has its back to the path.
  turn: Math.round((Math.atan2(-70 - x, -43.6 - z) * 180) / Math.PI),
}));

const THINGS: readonly Row[] = [
  ...HUFF_TREES.map(({ x, y, z, turn, variant }): Row => ['huff-tree', x, y, z, turn, variant]),
  // What the builders left: stumps of the cousins, and a sign beside them.
  ['huff-stump', -57.4, Y, -52.8, 20, 0],
  ['huff-stump', -61.6, Y, -53.6, 80, 1],
  ['huff-stump', -55, Y, -51.2, 140, 1],
  ['ruin-sign', -62.4, Y, -50.8, 10, 5, 1, 0, 'rust'],
  ['bench', -58.6, Y, -33.6, 215],
  // What gives light here after dark: they grow where a tree has breathed.
  ['glim-cap', -62.2, Y, -20.6, 0, 1],
  ['glim-cap', -80.6, Y, -27, 40, 2],
  ['glim-bells', -66, Y, -32.2, 80, 1],
  ['glim-cap', -54.4, Y, -35, 200, 1],
  ['glim-bells', -79.6, Y, -47.6, 20, 2],
  ['glim-cap', -63.8, Y, -51.2, 120, 2],
  ['glim-bells', -56.4, Y, -43.6, 300, 1],
];

const GROWN = sown(
  {
    area: line(SHAPE.huff),
    y: Y,
    count: 120,
    seed: 720,
    ways: waysOf('huff'),
    avoid: [clear(-70.2, -43.6, 9.4, 7.8), clear(-58.6, -51.6, 5, 3)],
    seeds: [
      { model: 'steam-fern', variant: 2, room: 1.8, often: 1.6, dye: 'night' },
      { model: 'steam-fern', variant: 1, room: 1, often: 5, dye: 'night' },
      { model: 'steam-fern', variant: 0, room: 0.6, often: 7, dye: 'night' },
      { model: 'steam-leaf', variant: 1, room: 1.3, often: 1.6, dye: 'night' },
      { model: 'steam-bloom', variant: 0, room: 0.5, often: 2, dye: 'plum' },
      { model: 'glim-cap', variant: 0, room: 0.5, often: 2 },
      { model: 'glim-puffs', variant: 0, room: 0.5, often: 1.4 },
    ],
  },
  THINGS,
);

export const HUFF: PlacePart = {
  id: 'huff',
  box: [-92, -66, -48, -20],
  givesWay: true,
  shore: [['isle-swelter-huff', 0, 0, 0]],
  lamps: [],
  things: [...THINGS, ...GROWN],
  land: { huffSand: line(SHAPE.huffSand), huff: line(SHAPE.huff) },
  walls: barrier([...POOL, ...POOL.slice(0, 1)]),
  waters: [],
  pools: [{ habitat: 'sulk-pool', y: WATER.huff, outline: POOL }],
  terraces: [{ y: Y, outline: line(SHAPE.huff) }],
  hazards: [{ kind: 'huff', grade: 1, outline: line(SHAPE.sulk), name: 'the Huff' }],
  sounds: [
    { effect: 'treesTut', x: -58, z: -28, every: { least: 9, most: 20 }, size: 1 },
    { effect: 'treesTut', x: -74, z: -36, every: { least: 9, most: 20 }, size: 1 },
  ],
};
