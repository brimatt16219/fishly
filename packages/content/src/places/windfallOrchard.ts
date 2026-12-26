/**
 * Windfall Orchard (task 4.3): crooked fruit trees over a slow stream, whose
 * fruit decides what bites (`orchard.ts`). Its outlines are in
 * `windfall-orchard.json`, which Blender reads too
 * (tools/models/place_windfall_orchard.py).
 *
 * The stream rises at a spring in the far corner, winds down towards the
 * viewer and falls into the sea beside the dock, so that the first picture,
 * from the dock, has all of it. The trees that can be shaken stand on its far
 * banks, where their crowns hang over the water and never hide it.
 */

import { edgeWalls, type Opening, sideWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import {
  DECK,
  LAWN,
  pathStones,
  placements,
  type Row,
  SAND,
  scatter,
  TERRACE,
} from '../maps/rows.ts';
import type { Corner, Footprints, Placement } from '../types.ts';
import type { PlaceData } from './types.ts';
import shape from './windfallOrchard.json' with { type: 'json' };

/** Its middle in the sea. */
export const ORCHARD_AT = { x: 276, z: 96 } as const;
/** How high the stream's water lies. */
export const STREAM_WATER = 0.76;

const land = shape.land as unknown as Record<'sand' | 'lawn' | 'knoll', readonly Corner[]>;
const stream = shape.stream as unknown as readonly Corner[];
/** The middle of the stream from its spring to the sea. */
export const STREAM_COURSE = shape.course as unknown as readonly Corner[];

/** The trees that can be shaken, round the place's own middle: where each stands, and where its fruit lands. */
export const ORCHARD_TREES = [
  { id: 'spring-apple', bears: 'apple', x: -11, z: -18.2, drop: [-10.9, -15.6] },
  { id: 'upper-pear', bears: 'pear', x: -9.4, z: -10, drop: [-6.4, -8.8] },
  { id: 'upper-plum', bears: 'plum', x: -10.6, z: -4.6, drop: [-7.4, -4.3] },
  { id: 'bridge-apple', bears: 'apple', x: 3.6, z: -4.4, drop: [4.1, -1.3] },
  { id: 'old-tree', bears: 'grafted', x: 3, z: 3.6, drop: [6.6, 4.2] },
  { id: 'bend-apple', bears: 'apple', x: 1.6, z: 9, drop: [4.8, 8.6] },
  { id: 'lower-pear', bears: 'pear', x: 12.2, z: 6.8, drop: [12, 10.4] },
  { id: 'mouth-plum', bears: 'plum', x: 11.4, z: 15.6, drop: [14.8, 15.2] },
] as const;

/** Degrees a tree is turned, so that it leans over the water. */
export const leanOf = ({ x, z, drop }: (typeof ORCHARD_TREES)[number]): number =>
  Math.round((Math.atan2(drop[0] - x, drop[1] - z) * 180) / Math.PI);

const BRIDGES = [
  { x: -0.8, z: -0.45 },
  { x: 9.4, z: 10.4 },
] as const;
const openings: Opening[] = BRIDGES.map(({ x, z }) => ({ x, z, width: 1.7, depth: 5.8 }));

const WALKWAYS: readonly Row[] = [
  ['dock-straight', 4, 0, 22.2],
  ['dock-straight', 4, 0, 25.2],
  ['dock-end', 4, 0, 28.5],
  ...BRIDGES.map(({ x, z }): Row => ['orchard-bridge', x, LAWN, z]),
];

const LAMPS: readonly Row[] = [
  ['lantern-post', 5.2, DECK, 29.6],
  ['orchard-cottage', 11.6, TERRACE, -11, 12],
  ['orchard-trunk-old', 3, LAWN, 3.6, 81],
  ['orchard-lantern', 1.9, LAWN, 16.4, 0, 0],
  ['orchard-lantern', -2.6, LAWN, 6.6, 0, 1],
  ['orchard-lantern', -2.6, LAWN, -4.6, 30, 0],
  ['orchard-lantern', 7.2, LAWN, 14.6, 0, 1],
  ['orchard-lantern', 7.4, LAWN, -5.6, 0, 1],
  ['orchard-lantern', -15.6, LAWN, 3.4, 40, 0],
  ['orchard-lantern', -13.2, LAWN, -11.6, 0, 1],
];

const THINGS: readonly Row[] = [
  ['landing-bell', 6.9, SAND, 19.9, -15],
  ['signpost', 1.6, SAND, 19.6, 30],
  ['orchard-spring', -14.5, 0.8, -14.5],
  // The way down to Upper Crust (`insides/upperCrust.ts`).
  ['crust-hole', -16.4, LAWN, -9.6, 0],
  // The keeper's end: the press, and what goes into it.
  ['cider-press', -12.4, LAWN, 9.2, 30],
  ['fruit-cart', -8.4, LAWN, 11.6, 62],
  ['barrel', -14.6, LAWN, 7.6],
  ['barrel', -15.2, LAWN, 8.7],
  ['barrel', -14.4, LAWN, 10.9],
  ['fruit-basket', -10.2, LAWN, 9.2, 0, 0],
  ['fruit-basket', -10.8, LAWN, 11.0, 0, 2],
  ['fruit-basket', -9.6, LAWN, 13.4, 0, 1],
  // Supper under the trees.
  ['supper-table', -11.4, LAWN, 2.0, 20],
  // Bees along the west.
  ['bee-skep', -20.2, LAWN, -3.4, 80, 0],
  ['bee-skep', -20.4, LAWN, 0.6, 96, 1],
  ['bee-skep', -19.0, LAWN, -7.2, 66, 0],
  // At the foot of the trees.
  ['fruit-ladder', -0.3, LAWN, 4.9, 60],
  ['fruit-ladder', -12.8, LAWN, -5.8, 100],
  ['fruit-basket', 0.4, LAWN, 6.6, 0, 0],
  ['fruit-basket', -8.6, LAWN, -12.4, 0, 1],
  ['fruit-basket', 14.4, LAWN, 6.0, 0, 1],
  ['fruit-basket', 9.4, LAWN, 16.8, 0, 2],
  ['fruit-basket', 6.0, LAWN, -4.6, 0, 0],
  ['scare-heron', 11.0, LAWN, 1.6, 35],
  ['bench', 5.8, LAWN, 15.4, -40],
  // The cottage's garden.
  ['flowers', 8.8, TERRACE, -8.0, 0, 0],
  ['flowers', 13.6, TERRACE, -7.8, 0, 1],
  ['flowers', 15.6, TERRACE, -8.4, 0, 2],
  ['fence', 17.6, LAWN, -4.6, 100],
  ['log-pile', 7.2, TERRACE, -12.6, 100],
  ['well', 6.4, LAWN, -8.4],
  ['washing-line', 15.8, LAWN, -2.4, 30],
  // On the beach.
  ['fish-crate', 2.2, SAND, 20.4, 15],
  ['driftwood', -7.6, SAND, 19.4, 20],
  ['driftwood', 23.2, SAND, 9.0, 70, 1],
  ['rowboat', -13.4, SAND, 17.6, 60, 1],
  ['shells', -3.4, SAND, 19.8, 0],
  ['shells', 23.6, SAND, 1.4, 50, 1],
  ['rock', 12.2, SAND - 0.3, 21.6, 0, 1],
  ['rock', 19.2, SAND - 0.3, 21.4, 70, 3],
  ['rock', 17.6, -0.3, 23.0, 20, 0],
  ['gull', 23.4, SAND, 5.6, -50],
  ['gull', -16.8, SAND, 16.8, 30],
];

/** The young trees behind, in rows, and the wood at the back. */
const SAPLINGS: readonly Row[] = [
  ...[-19, -16.6].flatMap((z, row) =>
    [-3.4, 0.4, 4.2].map((x, k): Row => ['orchard-sapling', x + row * 1.6, LAWN, z, 0, k % 2]),
  ),
  ...[13.6, 17].flatMap((x, row) =>
    [0.6, 4.4, 8.2]
      .slice(row)
      .map((z, k): Row => ['orchard-sapling', x + 2.6, LAWN, z - row * 2, 0, k % 2]),
  ),
  ['orchard-sapling', -16.8, LAWN, 12.6, 0, 0],
  ['orchard-sapling', -5.0, LAWN, 14.6, 0, 1],
  ['orchard-sapling', -20.6, LAWN, 6.4, 0, 1],
  ['bush', -20.8, LAWN, -11.6, 0, 1],
  ['bush', 20.2, LAWN, -4.2, 0, 2],
  ['bush', 13.2, LAWN, 18.0, 0, 0],
  ['bush', 18.9, LAWN, 16.8, 0, 1],
  ['tree-round', -17.4, LAWN, -15.6, 0, 0],
];

const PATHS = [
  ...pathStones(
    [
      [4, 20],
      [3.4, 16.6],
      [-1.2, 11.8],
      [-2.4, 6.2],
      [-0.8, 3.2],
    ],
    LAWN,
    31,
  ),
  ...pathStones(
    [
      [-0.8, -4.2],
      [3.0, -7.0],
      [8.6, -7.0],
    ],
    LAWN,
    32,
  ),
  ...pathStones(
    [
      [9.4, 14.2],
      [6.4, 17.0],
      [4, 18],
    ],
    LAWN,
    33,
  ),
  ...pathStones(
    [
      [-3.4, 9.0],
      [-9.2, 6.4],
      [-14.2, 5.4],
    ],
    LAWN,
    34,
  ),
];

const placed: Placement[] = [
  ...placements([...WALKWAYS, ...LAMPS, ...THINGS, ...SAPLINGS]),
  ...PATHS,
  ...ORCHARD_TREES.map(({ x, z }) => ({ model: 'orchard-trunk', x, y: LAWN, z, scale: 1 })),
];

/** What has fallen by itself, and flowers in the grass. */
const STREWN = scatter(
  {
    models: [
      ['fallen-fruit', 4],
      ['flowers', 3],
      ['flowers', 3],
    ],
    area: land.lawn,
    avoid: [stream, land.knoll],
    y: LAWN,
    count: 30,
    gap: 0.6,
    sizes: [0.8, 1.1],
    seed: 43,
  },
  placed,
  footprintsData as unknown as Footprints,
);

const asRow = ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }: Placement): Row => [
  model,
  x,
  y,
  z,
  (turn * 180) / Math.PI,
  variant,
  scale,
];

export const WINDFALL_ORCHARD: PlaceData = {
  sea: {
    id: 'windfall-orchard',
    name: 'Windfall Orchard',
    note: 'Shake a tree over the stream, and see what comes up for the fruit.',
    ...ORCHARD_AT,
    radius: 36,
  },
  area: 'midway-isles',
  shore: [
    ['isle-windfall-orchard', 0, 0, 0],
    ['isle-windfall-orchard-stream', 0, 0, 0],
  ],
  lawn: [['isle-windfall-orchard-green', 0, 0, 0]],
  walkways: WALKWAYS,
  lamps: LAMPS,
  things: [
    ...THINGS,
    ...SAPLINGS,
    ...PATHS.map(asRow),
    ...STREWN.map(asRow),
    ...ORCHARD_TREES.flatMap((tree, i): Row[] =>
      tree.bears === 'grafted'
        ? []
        : [['orchard-trunk', tree.x, LAWN, tree.z, leanOf(tree), i % 3]],
    ),
  ],
  afloat: [
    ['buoy', 12, 0, 33],
    ['rock', -27.6, -0.3, 11, 0, 1, 1.7],
    ['rock', 27, -0.3, -10, 60, 3, 1.6],
  ],
  land,
  walls: [...edgeWalls(stream, openings), ...openings.flatMap((bridge) => sideWalls(bridge, 'z'))],
  waters: [],
  pools: [{ habitat: 'windfall-stream', y: STREAM_WATER, outline: stream, flow: STREAM_COURSE }],
  falls: [{ x: 15.6, z: 20.35, out: 0.9, from: STREAM_WATER + 0.04, to: 0, width: 4.4 }],
  blocking: {
    'orchard-trunk': 0.5,
    'orchard-trunk-old': 0.7,
    'orchard-sapling': 0.5,
    'orchard-cottage': 0.94,
    'orchard-lantern': 0.4,
    'orchard-spring': 0.95,
    'crust-hole': 0.9,
    'cider-press': 0.95,
    'supper-table': 0.95,
    'fruit-cart': 0.85,
    'bee-skep': 1,
    'fruit-ladder': 0.8,
    'fruit-basket': 0.8,
    'scare-heron': 0.4,
    'washing-line': 1,
  },
  dock: {
    x: 6.4,
    z: 21,
    reach: 2.4,
    name: 'Windfall Orchard',
    sells: false,
    ferry: true,
    moorings: [
      { x: -0.8, z: 26.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 4, z: 33.4, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
