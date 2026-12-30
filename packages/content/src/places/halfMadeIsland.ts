/**
 * The Half-Made Island (task 5.117.4): one third of it is only drawn, one is nailed together
 * and one is painted. In the middle stands whatever all seas are building (`src/halfMade.ts`),
 * which the page draws (`apps/client/src/smallPlaces/HalfMadeShow.ts`). Its outlines are in
 * `halfMadeIsland.json`, which Blender reads too (tools/models/place_half_made.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './burnishaw/at.ts';
import shape from './halfMadeIsland.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea: it is a district of Burnishaw. */
export const HALF_AT = OLD_AT.half;
/** What there is to go to, round the middle of the place. */
export const HALF_SPOTS = shape;

const land = shape.land as unknown as readonly Corner[];
const { slip, nail, timber, rope, pot, ladder, door } = shape;

export const HALF_MADE_ISLAND: PlaceData = {
  sea: {
    id: 'half-made-island',
    name: 'The Half-Made Island',
    note: 'Everybody builds here, one thing at a time. Bring a plank, a rope or a fish.',
    ...HALF_AT,
    radius: 34,
  },
  area: 'midway-isles',
  shore: [['isle-half-made', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 14.6],
    ['dock-end', 0, 0, 17.9],
  ],
  lamps: [
    ['bit-lamp-post', 2.2, LAWN, 11.2],
    ['bit-lamp-post', -8, LAWN, 2.2],
  ],
  things: [
    ['half-slip', slip.x, LAWN, slip.z],
    ['half-nail', nail.x, LAWN, nail.z, 15],
    ['half-timber', timber.x, LAWN, timber.z, 20],
    ['half-rope', rope.x, LAWN, rope.z, 0],
    ['half-pot', pot.x, LAWN, pot.z, 0],
    // Drawn, and no more than that.
    ['half-ladder', ladder.x, LAWN, ladder.z, 0],
    ['half-door', door.x, LAWN, door.z, 40],
    ['half-tree', -15.4, LAWN, -6.2, 10, 0],
    ['half-tree', -10.4, LAWN, 6.6, -20, 0],
    // Nailed.
    ['half-trestle', -4.4, LAWN, 8.6, 70],
    ['bit-crate', 6.2, LAWN, 9.8, 15, 0],
    ['bit-keg', -5.6, LAWN, -11, 0, 1],
    // Painted, on the side that one sees.
    ['half-house', 13, LAWN, -4.6, 0],
    ['half-tree', 9.6, LAWN, -10.2, 0, 1],
    ['half-tree', 16.4, LAWN, 1.8, -10, 1],
    ['half-paint', 14.6, LAWN, 6, 30],
  ],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: 0, z: 13, width: 2.7, depth: 2 }])],
  waters: [
    {
      habitat: 'drawn-end',
      outline: [
        [-6, -32],
        [-6, 32],
        [-21, 25],
        [-31, 12],
        [-31, -12],
        [-21, -25],
      ],
    },
    {
      habitat: 'nailed-middle',
      outline: [
        [-6, -32],
        [6, -32],
        [6, 32],
        [-6, 32],
      ],
    },
    {
      habitat: 'painted-end',
      outline: [
        [6, -32],
        [21, -25],
        [31, -12],
        [31, 12],
        [21, 25],
        [6, 32],
      ],
    },
  ],
  blocking: {
    'half-slip': 0.94,
    'half-nail': 0.7,
    'half-timber': 0.85,
    'half-rope': 0.6,
    'half-pot': 0.8,
    'half-ladder': 0.6,
    'half-door': 0.7,
    'half-tree': 0.35,
    'half-trestle': 0.8,
    'half-house': 0.92,
    'half-paint': 0.7,
  },
  dock: {
    x: 0,
    z: 17.4,
    reach: 2.6,
    name: 'The Half-Made Island',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.7, z: 16.9, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 22.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
