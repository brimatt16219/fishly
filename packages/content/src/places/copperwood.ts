/**
 * Copperwood (task 5.23): a wood of green copper trees that lightning walks round in, one
 * tree after another. Six of them are great, each with a pool before it. In which order they
 * are struck is the room's to know and the player's to work out (`src/copper.ts`). It lies
 * on the plateau of Thunderhearth, whose outlines are in `thunderhearth.json`.
 */

import { DECK, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { LEVEL, OLD_AT, SPOTS } from './thunderhearth/at.ts';
import shape from './thunderhearth.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const COPPERWOOD_AT = OLD_AT.copperwood;
/** The height of its ground: a plateau over the cove. */
export const COPPER_GROUND = LEVEL.copper;
const round = (metres: number): number => Math.round(metres * 100) / 100;
const { x: midX, z: midZ } = SPOTS.copperwood;
/** The six great trees, each with its pool, round the middle of the wood. */
export const COPPERWOOD_SHAPE = {
  trees: shape.trees.map(({ x, z, turn, pool }) => ({
    x: round(x - midX),
    z: round(z - midZ),
    turn,
    pool: pool.map(([px = 0, pz = 0]): Corner => [round(px - midX), round(pz - midZ)]),
  })),
};
/** The height of its pools. */
export const COPPER_POOL_Y = COPPER_GROUND - 0.12;

const pools = COPPERWOOD_SHAPE.trees.map(({ pool }) => pool);

const THINGS: readonly Row[] = [
  ...COPPERWOOD_SHAPE.trees.map(
    ({ x, z, turn }, i): Row => ['copper-great', x, COPPER_GROUND, z, turn, i % 2],
  ),
  ['copper-bench', 3, COPPER_GROUND, 1.2, -20],
  ['copper-shelter', -4.6, COPPER_GROUND, -3.4, 30],
  ['copper-stump', 1.4, COPPER_GROUND, -6.2, 0],
  ['bit-crate', 4.9, COPPER_GROUND, 2.6, 25, 0],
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
    ['copper-lamp', 8.4, COPPER_GROUND, 15.4],
    ['copper-lamp', 5.4, COPPER_GROUND, 6.4],
    ['copper-lamp', -7.6, COPPER_GROUND, -3],
  ],
  things: THINGS,
  land: {},
  walls: [],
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
