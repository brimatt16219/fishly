import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './duskquill/at.ts';
import shape from './lendingRocks.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];

export const ROCKS_AT = OLD_AT.rocks;
/** The way in, at the foot of the stack. */
export const LENDING_DOOR = { x: 0, z: 2.6 } as const;
/** The trolley out in the weather. */
export const ROCKS_TROLLEY = { x: -4.8, z: 4.2 } as const;

/**
 * The Lending Rocks: a sea stack whose beds lie like books on a pile, no two quite straight, with
 * a small house on the topmost. What there is to do is within (`insides/lendingInsides.ts`).
 */
export const LENDING_ROCKS: PlaceData = {
  sea: {
    id: 'lending-rocks',
    name: 'The Lending Rocks',
    note: 'A library on a pile of rock. One book at a time, and bring it back.',
    ...ROCKS_AT,
    radius: 22,
  },
  area: 'lending-rocks',
  shore: [['isle-lending-rocks', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 10.4],
    ['dock-end', 0, 0, 13.7],
  ],
  lamps: [
    ['rocks-lamp', -2.3, LAWN, 6.6],
    ['rocks-lamp', 2.4, LAWN, 3.9],
  ],
  things: [
    ['touch-bookmark', 6.4, LAWN, -2.6, 45],
    ['lending-stack', 0, LAWN, -1.8, 0],
    ['lending-house', 0, LAWN, -1.8, 0],
    ['rocks-sign', 3.2, LAWN, 6.4, -20],
    ['rocks-trolley', ROCKS_TROLLEY.x, LAWN, ROCKS_TROLLEY.z, 35],
    ['rocks-slab', 6.7, LAWN, 0.6, 20, 0],
    ['rocks-slab', -5.4, LAWN, -5.4, -30, 1],
    ['rocks-slab', 4.9, LAWN, -5.6, 70, 1],
  ],
  afloat: [
    ['rocks-skerry', -5.4, -0.2, -13.4, 20],
    ['rocks-skerry', 14.2, -0.3, -9, 130],
  ],
  land: { islet: outer },
  walls: edgeWalls(outer, [
    { x: 0, z: 8.8, width: 2.7, depth: 2 },
    // The bridge to the shore of Duskquill.
    { x: -8.6, z: 0, width: 4, depth: 3.4 },
  ]),
  waters: [],
  blocking: {
    'touch-bookmark': 0.9,
    'lending-stack': 0.86,
    'rocks-sign': 0.7,
    'rocks-trolley': 0.85,
    'rocks-slab': 0.8,
    'rocks-lamp': 0.5,
  },
  dock: {
    x: 0,
    z: 13.2,
    reach: 2.6,
    name: 'The Lending Rocks',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 12.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 18.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
