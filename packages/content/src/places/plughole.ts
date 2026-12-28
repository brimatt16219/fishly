/**
 * The Plughole from above (task 5.26): a ring of black rock with a landing on it, and the
 * whole sea going round it and down. What is in the hole is in `insides/plugholeInsides.ts`,
 * and its rules in `undertow.ts`. Outlines are in `plughole.json`, which Blender reads too
 * (tools/models/place_plughole.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './plughole.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const PLUGHOLE_AT = { x: -640, z: 600 } as const;
/** The head of the stair, round the middle of the place. */
export const PLUGHOLE_STAIR = shape.stair;

const land = shape.land as unknown as readonly Corner[];
const { hole } = shape;
/** The brink, a step outside it. */
const brink = Array.from({ length: 13 }, (_, i): Corner => {
  const a = (i / 12) * Math.PI * 2;
  return [hole.x + (hole.radius + 0.5) * Math.sin(a), hole.z + (hole.radius + 0.5) * Math.cos(a)];
});

export const PLUGHOLE: PlaceData = {
  sea: {
    id: 'plughole',
    name: 'The Plughole',
    note: 'The hole that a city left. The sea is still falling in.',
    ...PLUGHOLE_AT,
    radius: 60,
  },
  area: 'undertow',
  shore: [['isle-plughole', 0, 0, 0]],
  cliffs: [],
  walkways: [
    ['dock-straight', 4, 0, 16.4],
    ['dock-end', 4, 0, 19.7],
  ],
  lamps: [
    ['bit-lamp-post', 0.8, LAWN, 13.2],
    ['bit-lamp-post', -14.6, LAWN, 4.4],
  ],
  things: [
    ['plug-stairhead', shape.stair.x, LAWN, shape.stair.z],
    ['plug-notice', 7.4, LAWN, 12.4, 10],
    ['plug-rail', -2.4, LAWN, 6.6, 0],
    ['plug-rail', 4.4, LAWN, 6.6, 0],
    ['bit-crate', 12.6, LAWN, 10.4, 20, 0],
    ['bit-keg', 13.8, LAWN, 9, 0, 1],
    ['bit-coil', -4.6, LAWN, 12.6, 0, 0],
    ['bit-lifebelt', 10.4, LAWN, 6.6, 40],
    ['bit-bucket', -8.2, LAWN, 9.6, 0, 0],
    ['shore-grass', -16, LAWN, 9, 0, 0],
    ['shore-grass', 16.4, LAWN, 6.4, 30, 1],
    ['shore-grass', -19.4, LAWN, -1, 0, 1],
    ['shore-grass', 16, LAWN, -9.6, 60, 0],
  ],
  afloat: [['touch-duck', -17, 0, 20, 50]],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: 4, z: 15.2, width: 2.7, depth: 3 }]), brink],
  waters: [],
  blocking: { 'plug-stairhead': 0.8, 'plug-notice': 0.6, 'plug-rail': 0.4 },
  dock: {
    x: 4,
    z: 19.2,
    reach: 2.6,
    name: 'The Plughole',
    sells: false,
    ferry: true,
    moorings: [
      { x: -0.8, z: 18.8, turn: 0, length: 6.3, beam: 2.4 },
      { x: 4, z: 24.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
