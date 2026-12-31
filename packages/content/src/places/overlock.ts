/**
 * The Overlock from below (task 5.17): a tall green shelf with a landing at its foot, and a
 * wooden tub between four posts that lifts a boat to the lake on top. The lake is in
 * `insides/overlockInsides.ts`, the lift itself in `overlock.ts`. Outlines are in
 * `overlock.json`, which Blender reads too (tools/models/place_overlock.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './glowering/at.ts';
import shape from './overlock.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const OVERLOCK_AT = OLD_AT.overlock;
/** The tub down in the sea, and the foot of the stair, round the middle of the place. */
export const OVERLOCK_TUB = shape.tub;
export const OVERLOCK_STAIR = shape.stair;

const land = shape.land as unknown as readonly Corner[];
const foot = shape.foot as unknown as readonly Corner[];
const { tub } = shape;
/** The water that the lift drips into, before its mouth and round it. */
const drip: Corner[] = [
  [tub.x - 11, 12],
  [tub.x - 2.6, 12],
  [tub.x - 2.6, tub.z - 7.6],
  [tub.x + 2.6, tub.z - 7.6],
  [tub.x + 2.6, 12],
  [tub.x + 9, 14],
  [tub.x + 10, 26],
  [tub.x, 30],
  [tub.x - 12, 26],
];

export const OVERLOCK: PlaceData = {
  sea: {
    id: 'overlock',
    name: 'The Overlock',
    note: 'A lake on a shelf, and a lift for boats.',
    ...OVERLOCK_AT,
    radius: 45,
  },
  area: 'far-isles',
  shore: [['isle-overlock', 0, 0, 0]],
  cliffs: [
    ['isle-overlock-shelf', 0, 0, 0],
    ['ol-posts', tub.x, 0, tub.z],
  ],
  walkways: [
    ['dock-straight', 8, 0, 16.4],
    ['dock-end', 8, 0, 19.7],
  ],
  lamps: [
    ['bit-lamp-post', -5.6, LAWN, 12.4],
    ['bit-lamp-post', 11.4, LAWN, 1.6],
  ],
  things: [
    ['ol-stair', shape.stair.x, LAWN, shape.stair.z],
    ['ol-windlass', -4.4, LAWN, 4.6, -90],
    ['ol-sign', -4.6, LAWN, 9.8, 20],
    ['ol-hut', 16.6, LAWN, 3.8, -16],
    ['bit-coil', -3.4, LAWN, 7.2, 0, 0],
    ['bit-crate', 13.2, LAWN, 6.6, 20, 0],
    ['bit-keg', 14.2, LAWN, 7.4, 0, 1],
    ['bit-bucket', -2.6, LAWN, 3.4, 0, 0],
    ['bit-washing', 21.4, LAWN, 5.6, 24, 0],
    ['dawn-fern', 3.2, LAWN, 1.4, 0, 1],
    ['dawn-fern', 5.6, LAWN, 0.9, 60, 0],
    ['dawn-cushion', -0.4, LAWN, 2.2, 0, 1],
    ['dawn-cushion', 12.8, LAWN, 11.4, 0, 0],
    ['dawn-curl', 19.6, LAWN, 8.6, 40, 1],
    ['shore-grass', 2, LAWN, 13, 0, 0],
    ['shore-grass', 15.6, LAWN, 11.8, 30, 1],
    ['shore-grass', -16.4, LAWN, 9.6, 0, 1],
  ],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: 8, z: 15.2, width: 2.7, depth: 3 }]), foot],
  waters: [{ habitat: 'lift-drip', outline: drip }],
  blocking: {
    'ol-stair': 0.9,
    'ol-windlass': 0.8,
    'ol-sign': 0.5,
    'ol-hut': 0.95,
  },
  dock: {
    x: 8,
    z: 19.2,
    reach: 2.6,
    name: 'The Overlock',
    sells: false,
    ferry: true,
    moorings: [
      { x: 3.2, z: 18.8, turn: 0, length: 6.3, beam: 2.4 },
      { x: 8, z: 24.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
