/**
 * Copperwood (task 5.23): a wood of green copper trees that lightning walks round in, one
 * tree after another. Six of them are great, each with a pool before it. In which order they
 * are struck is the room's to know and the player's to work out (`src/copper.ts`). Its
 * outlines are in `copperwood.json`, which Blender reads too (tools/models/place_copperwood.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './copperwood.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const COPPERWOOD_AT = { x: 820, z: -150 } as const;
export const COPPERWOOD_SHAPE = shape;
/** The height of its pools. */
export const COPPER_POOL_Y = LAWN - 0.12;

const land = shape.land as unknown as readonly Corner[];
const pools = shape.trees.map(({ pool }) => pool as unknown as readonly Corner[]);

const THINGS: readonly Row[] = [
  ...shape.trees.map(({ x, z, turn }, i): Row => ['copper-great', x, LAWN, z, turn, i % 2]),
  ...shape.wood.map(
    ([x = 0, z = 0, turn = 0, kind = 0]): Row => ['copper-tree', x, LAWN, z, turn, kind],
  ),
  ['copper-bench', 3, LAWN, 1.2, -20],
  ['copper-shelter', -4.6, LAWN, -3.4, 30],
  ['copper-stump', 1.4, LAWN, -6.2, 0],
  ['bit-crate', 4.9, LAWN, 2.6, 25, 0],
];

export const COPPERWOOD_PLACE: PlaceData = {
  sea: {
    id: 'copperwood',
    name: 'Copperwood',
    note: 'Lightning goes from tree to tree here. Work out which is next.',
    ...COPPERWOOD_AT,
    radius: 40,
  },
  area: 'far-isles',
  shore: [['isle-copperwood', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 27.9],
    ['dock-end', 0, 0, 31.2],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 30.9],
    ['copper-lamp', -3.4, LAWN, 20.4],
    ['copper-lamp', 3.4, LAWN, 12.6],
    ['copper-lamp', -4.2, LAWN, 4.4],
  ],
  things: THINGS,
  land: { wood: land },
  walls: [
    ...edgeWalls(land, [{ x: 0, z: 25.6, width: 2.7, depth: 2 }]),
    ...pools.flatMap((pool) => edgeWalls(pool, [])),
  ],
  waters: [],
  pools: pools.map((outline) => ({ habitat: 'copper-pool', y: COPPER_POOL_Y, outline })),
  blocking: {
    'copper-great': 0.3,
    'copper-tree': 0.24,
    'copper-bench': 0.9,
    'copper-shelter': 0.7,
    'copper-stump': 0.8,
    'copper-lamp': 0.5,
  },
  givesWay: true,
  dock: {
    x: 0,
    z: 30.7,
    reach: 2.6,
    name: 'Copperwood',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 29.7, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 36.2, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
