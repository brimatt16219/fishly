/**
 * Mothwick Wood (task 4.3): pale birches with paper lamps hung among them,
 * and moths by night (`moths.ts`). Its outlines are in `mothwick-wood.json`,
 * which Blender reads too (tools/models/place_mothwick_wood.py).
 *
 * A path of birch slices goes from the dock round the big pool to the keeper's
 * house, which is a lamp itself, and off to the small pool. The lamps that
 * moths come to stand clear of both, so that nobody fishing is in the way of a
 * net. In front the trees are few, for the first picture looks in under them.
 */

import { edgeWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { DECK, LAWN, pathStones, placements, type Row, SAND, scatter } from '../maps/rows.ts';
import type { Corner, Footprints, Placement } from '../types.ts';
import shape from './mothwick-wood.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const MOTHWICK_AT = { x: -96, z: -352 } as const;
/** How high the water of its pools lies. */
export const POOL_AT = 0.76;

const land = shape.land as unknown as Record<'sand' | 'lawn', readonly Corner[]>;
export const MOTHWICK_POOLS = shape.pools as unknown as Record<'big' | 'small', readonly Corner[]>;

/** The big lamps, which moths go round: the foot of each, and which way its arm hangs, in degrees. */
export const WOOD_LAMPS = [
  { x: 2.6, z: 13.4, turn: 180 },
  { x: -4.6, z: 9.4, turn: 90 },
  { x: 8.4, z: 9.6, turn: 90 },
  { x: -10.8, z: 3.8, turn: 0 },
  { x: -14.6, z: -3.2, turn: 90 },
  { x: -3.6, z: -10.6, turn: 0 },
  { x: 4.6, z: -10.8, turn: 90 },
  { x: 13.2, z: -2.4, turn: 0 },
  { x: 18.4, z: 3.0, turn: 180 },
  { x: -15.6, z: 9.6, turn: 90 },
] as const;

/** How far out its arm holds a lamp. */
const ARM = 0.62;
/** Where the light of each is, round the place's own middle. */
export const lampAt = ({ x, z, turn }: (typeof WOOD_LAMPS)[number]): Corner => {
  const way = (turn * Math.PI) / 180;
  return [x + Math.cos(way) * ARM, z - Math.sin(way) * ARM];
};

const WALKWAYS: readonly Row[] = [
  ['dock-straight', 2, 0, 24.2],
  ['dock-straight', 2, 0, 27.2],
  ['dock-end', 2, 0, 30.5],
];

const LAMPS: readonly Row[] = [
  ['lantern-post', 3.2, DECK, 31.6],
  ...WOOD_LAMPS.map(({ x, z, turn }, i): Row => ['wood-lamp', x, LAWN, z, turn, i % 3]),
  ['moth-house', -9.6, LAWN, -11.4, 42],
  ['jar-shelf', -5.2, LAWN, -13.4, 25],
  ['small-lamp', -0.6, LAWN, 6.4, 8, 0],
  ['small-lamp', -11.2, LAWN, -6.6, 40, 1],
  ['small-lamp', 8.4, LAWN, -9.4, -30, 2],
  ['float-lamp', 1.6, 0.76, -1.6, 0, 0],
  ['float-lamp', -2.4, 0.76, 0.2, 40, 1],
  ['float-lamp', 13.6, 0.76, -10.2, 15, 0],
  ['lamp-cap', -17.6, LAWN, 3.2, 0, 0],
];

const THINGS: readonly Row[] = [
  ['landing-bell', 5.0, SAND, 21.4, -15],
  ['signpost', -0.6, SAND, 21.6, 30],
  // What the strings of lamps are tied to.
  ['birch', -3.1, LAWN, 6.75, 0, 0],
  ['birch', 1.95, LAWN, 6.0, 60, 2],
  ['birch', -13.1, LAWN, -5.0, 0, 1],
  ['birch', -9.2, LAWN, -8.3, 120, 0],
  ['birch', 6.2, LAWN, -10.7, 0, 3],
  ['birch', 10.6, LAWN, -8.1, 200, 1],
  // By the house.
  ['net-stand', -6.5, LAWN, -10.4, 0],
  ['bench', -12.8, LAWN, -8.4, 60],
  ['birch-log', -6.8, LAWN, 5.2, 20],
  ['cocoons', -8.2, LAWN, 8.6, 20, 0],
  ['cocoons', 10.8, LAWN, 6.8, 160, 1],
  ['birch-log', 11.6, LAWN, 2.8, -40],
  ['stump', 6.6, LAWN, 6.2],
  ['bench', 5.0, LAWN, 5.4, 160],
  // On the water.
  ['pool-lily', -4.2, POOL_AT, -2.4, 0, 1],
  ['pool-lily', 3.8, POOL_AT, 1.0, 60, 0],
  ['pool-lily', 0.2, POOL_AT, -4.0, 0, 2],
  ['pool-lily', 11.2, POOL_AT, -9.0, 0, 2],
  ['pool-lily', 15.0, POOL_AT, -8.6, 120, 0],
  // At the far end, past the last lamp, where nobody has been to light it.
  ['dark-lamp', 19.9, LAWN, -11.6, -30, 0],
  ['wood-fern', 20.8, LAWN, -9.8, 0, 2],
  // On the shore.
  ['driftwood', -9.4, SAND, 20.2, 20],
  ['driftwood', 23.0, SAND, 7.2, 70, 1],
  ['rowboat', -14.6, SAND, 17.6, 60, 0],
  ['shells', 10.4, SAND, 20.4, 0],
  ['rock', 22.4, SAND - 0.2, -12, 30, 3],
  ['rock', -23.2, SAND - 0.2, 6, 80, 1],
  ['boulder', 15.4, SAND, 17.0, 0, 2],
];

/** The paths, slices of birch laid in the moss. */
const PATHS: readonly Placement[] = [
  ...pathStones(
    [
      [2, 21],
      [1.2, 16.4],
      [-1.4, 11.6],
      [-7.6, 6.4],
      [-9.8, 0.6],
      [-8.6, -6.6],
    ],
    LAWN,
    51,
  ),
  ...pathStones(
    [
      [1.2, 16.4],
      [6.0, 12.4],
      [9.6, 7.0],
      [9.6, 1.0],
      [10.6, -4.6],
    ],
    LAWN,
    52,
  ),
  ...pathStones(
    [
      [-8.0, -7.6],
      [-3.6, -8.2],
      [3.4, -8.4],
      [8.4, -6.0],
    ],
    LAWN,
    53,
  ),
].map((stone) => ({ ...stone, model: 'birch-round' }));

const placed: Placement[] = [
  ...placements([...WALKWAYS, ...LAMPS, ...THINGS]),
  // Paths and the rounds of moths are kept clear, as paving is.
  ...PATHS.map((stone) => ({ ...stone, model: 'flagstone' })),
  ...WOOD_LAMPS.flatMap((lamp) => {
    const [x, z] = lampAt(lamp);
    return [0, 1, 2, 3].map((k) => ({
      model: 'flagstone',
      x: x + Math.cos((k * Math.PI) / 2) * 1.2,
      y: LAWN,
      z: z + Math.sin((k * Math.PI) / 2) * 1.2,
    }));
  }),
];
const footprints = footprintsData as unknown as Footprints;
const pools = [MOTHWICK_POOLS.big, MOTHWICK_POOLS.small];

const box = (ax: number, az: number, bx: number, bz: number): readonly Corner[] => [
  [ax, az],
  [bx, az],
  [bx, bz],
  [ax, bz],
];
/** Where trees would stand between the first look and the pools. */
const OPEN = [box(-2, 2, 9, 20), box(9, 9, 22, 20)];

const BIRCHES = scatter(
  {
    models: [['birch', 4]],
    area: land.lawn,
    avoid: [...pools, ...OPEN, box(17, -14, 23, -9)],
    y: LAWN,
    count: 46,
    gap: 1.5,
    sizes: [0.85, 1.15],
    seed: 77,
  },
  placed,
  footprints,
);
const UNDERGROWTH = scatter(
  {
    models: [
      ['wood-fern', 3],
      ['wood-fern', 3],
      ['lamp-cap', 3],
      ['flowers', 3],
    ],
    area: land.lawn,
    avoid: pools,
    y: LAWN,
    count: 60,
    gap: 0.3,
    sizes: [0.8, 1.15],
    seed: 78,
  },
  [...placed, ...BIRCHES],
  footprints,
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

export const MOTHWICK_WOOD: PlaceData = {
  sea: {
    id: 'mothwick-wood',
    name: 'Mothwick Wood',
    note: 'Birches, paper lamps and moths. Borrow a net after dark and catch your bait.',
    ...MOTHWICK_AT,
    radius: 36,
  },
  area: 'midway-isles',
  shore: [
    ['isle-mothwick-wood', 0, 0, 0],
    ['isle-mothwick-wood-pools', 0, 0, 0],
  ],
  lawn: [['isle-mothwick-wood-green', 0, 0, 0]],
  walkways: WALKWAYS,
  lamps: LAMPS,
  things: [...THINGS, ...[...PATHS, ...BIRCHES, ...UNDERGROWTH].map(asRow)],
  afloat: [
    ['buoy', 11, 0, 32],
    ['rock', -26, -0.3, 13, 0, 1, 1.7],
    ['rock', 27.4, -0.3, -4, 60, 3, 1.5],
  ],
  land,
  walls: pools.flatMap((pool) => edgeWalls(pool, [])),
  waters: [],
  pools: pools.map((outline) => ({ habitat: 'lamplit-pools', y: POOL_AT, outline })),
  blocking: {
    birch: 0.6,
    'birch-log': 0.9,
    'wood-lamp': 0.2,
    'moth-house': 0.86,
    'jar-shelf': 0.95,
    'net-stand': 0.8,
    cocoons: 0.2,
    'dark-lamp': 0.3,
  },
  dock: {
    x: 4.4,
    z: 22.6,
    reach: 2.4,
    name: 'Mothwick Wood',
    sells: false,
    ferry: true,
    moorings: [
      { x: -2.8, z: 28.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 2, z: 35.2, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
