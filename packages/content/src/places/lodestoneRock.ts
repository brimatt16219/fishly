/**
 * Lodestone Rock (task 5.23): a ring of rock round a pool, and in the pool a black stone that
 * draws everything to it. A bobber does not stay where it came down: it slides to the stone,
 * and what it passes on the way decides who bites (`src/lodestone.ts`). Its outlines are in
 * `lodestoneRock.json`, which Blender reads too (tools/models/place_lodestone_rock.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './lodestoneRock.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const LODESTONE_AT = { x: 820, z: -560 } as const;
export const LODESTONE_SHAPE = shape;
/** The height of the pool. */
export const LODE_POOL_Y = LAWN - 0.12;

const land = shape.land as unknown as readonly Corner[];
const lagoon = shape.lagoon as unknown as readonly Corner[];

const THINGS: readonly Row[] = [
  ['lodestone', shape.stone.x, LODE_POOL_Y, shape.stone.z, 0],
  ...shape.irons.map(
    ({ kind, x, z }, i): Row => [
      kind === 'nails' ? 'lode-nails' : 'lode-anchor',
      x,
      LODE_POOL_Y,
      z,
      // Everything of iron points at the stone.
      Math.round((Math.atan2(-x, -z) * 180) / Math.PI),
      i > 1 ? 1 : 0,
    ],
  ),
  ['lode-spur', shape.spur.x, LAWN, shape.spur.z, 0],
  ['lode-table', 5.4, LAWN, 13.6, -20],
  ['lode-cabin', 13.6, LAWN, 6.6, -70],
  ['lode-scrap', -13.4, LAWN, 6, 114, 0],
  ['lode-scrap', 13.9, LAWN, -4.6, 288, 1],
  ['lode-scrap', 4.6, LAWN, -13.8, 342, 2],
  ['lode-scrap', -14, LAWN, -5.4, 69, 1],
  ['lode-scrap', -6.6, LAWN, 13.1, 153, 2],
];

export const LODESTONE_ROCK: PlaceData = {
  sea: {
    id: 'lodestone-rock',
    name: 'Lodestone Rock',
    note: 'A black stone draws all bobbers to it. Mind what yours goes past.',
    ...LODESTONE_AT,
    radius: 26,
  },
  area: 'far-isles',
  shore: [['isle-lodestone-rock', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 18.9],
    ['dock-end', 0, 0, 22.2],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 21.9],
    ['lode-lamp', -3.2, LAWN, 13.4],
    ['lode-lamp', 11.4, LAWN, 9.8],
    ['lode-lamp', -12, LAWN, -9],
    ['lode-lamp', 9.8, LAWN, -11],
  ],
  things: THINGS,
  land: { ring: land },
  walls: [...edgeWalls(land, [{ x: 0, z: 16.6, width: 2.7, depth: 2 }]), ...edgeWalls(lagoon, [])],
  waters: [],
  pools: [{ habitat: 'sliding-water', y: LODE_POOL_Y, outline: lagoon }],
  blocking: {
    'lode-spur': 0.75,
    'lode-table': 0.85,
    'lode-cabin': 0.9,
    'lode-scrap': 0.7,
    'lode-lamp': 0.5,
  },
  dock: {
    x: 0,
    z: 21.7,
    reach: 2.6,
    name: 'Lodestone Rock',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 20.7, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 27.2, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
