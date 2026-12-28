/**
 * The Long Way Down (task 5.17): a wood on a small isle with a spring in it, where a river
 * begins, and a gap in the rock on its far side, where the same river comes out into the
 * sea. It is a good deal longer than the isle, and nobody has looked into that. What lies
 * between is in `insides/longWayInsides.ts`, the rafts in `lines.ts`. Outlines are in
 * `longWayDown.json`, which Blender reads too (tools/models/place_long_way_down.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import outlines from './longWayDown.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const LONG_WAY_AT = { x: 60, z: -376 } as const;
export const LONG_WAY_SHAPE = { ...outlines, springY: 0.62 } as const;

const land = outlines.land as unknown as readonly Corner[];
const spring = outlines.spring as unknown as readonly Corner[];

export const LONG_WAY_DOWN_PLACE: PlaceData = {
  sea: {
    id: 'long-way-down',
    name: 'The Long Way Down',
    note: 'A river begins here, and is longer than the isle.',
    ...LONG_WAY_AT,
    radius: 34,
  },
  area: 'near-isles',
  shore: [['isle-long-way-down', 0, 0, 0]],
  cliffs: [['lw-landing', 16, LAWN, 4.4, 90]],
  walkways: [
    ['dock-straight', -4, 0, 16.2],
    ['dock-end', -4, 0, 19.5],
  ],
  lamps: [
    ['bit-lamp-post', -1.6, LAWN, 12.6],
    ['bit-lamp-post', -7.4, LAWN, -4.6],
  ],
  things: [
    ['touch-far-post', -2.2, LAWN, -16.2, 0],
    ['lw-thicket', -16.8, LAWN, -13.6, 60],
    ['lw-gap', 14.6, 0, -15.4, 90],
    ['lw-hut', 6.4, LAWN, -7.4, -20],
    ['lw-rafts', 3.4, LAWN, 6.2, 70],
    ['bit-signpost', -1.4, LAWN, 9.6, 20, 0],
    ['bit-coil', 5.2, LAWN, 4.2, 0, 0],
    ['bit-stool', 3.6, LAWN, -4.4, 0, 0],
    ['bit-bucket', 9.4, LAWN, -5.2, 0, 0],
    ['tree-round', -20.6, LAWN, -4, 0, 0],
    ['tree-round', -12, LAWN, -19.4, 40, 1],
    ['tree-round', 2.4, LAWN, -19, 80, 2],
    ['tree-round', -18.4, LAWN, 6.4, 120, 1],
    ['tree-round', 10.6, LAWN, -13.4, 200, 0],
    ['tree-round', -10.4, LAWN, 3.8, 10, 2],
    ['tree-pine', -21.6, LAWN, -11, 0, 0],
    ['tree-pine', -4.8, LAWN, -21.4, 0, 1],
    ['tree-pine', 10.6, LAWN, 2.6, 30, 0],
    ['dawn-fern', -12.6, LAWN, -4.8, 0, 1],
    ['dawn-fern', 0.6, LAWN, -5.2, 40, 0],
    ['dawn-fern', 3.4, LAWN, -15, 80, 1],
    ['dawn-rush', -15.4, LAWN, -7.4, 0, 1],
    ['dawn-rush', 0.8, LAWN, -13.6, 20, 0],
    ['dawn-cushion', -5.8, LAWN, 8.8, 0, 0],
    ['dawn-cushion', 11.8, LAWN, 9.2, 0, 1],
    ['shore-grass', -14.2, LAWN, 11, 0, 0],
    ['shore-grass', 7.6, LAWN, 12.4, 30, 1],
    ['shore-grass', 13.6, LAWN, -0.6, 0, 1],
  ],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: -4, z: 15, width: 2.7, depth: 3 }])],
  waters: [],
  pools: [{ habitat: 'the-trickle', y: LONG_WAY_SHAPE.springY, outline: spring }],
  blocking: {
    'touch-far-post': 0.8,
    'lw-thicket': 0.9,
    'lw-gap': 0.9,
    'lw-hut': 0.95,
    'lw-rafts': 0.9,
  },
  dock: {
    x: -4,
    z: 19,
    reach: 2.6,
    name: 'The Long Way Down',
    sells: false,
    ferry: true,
    moorings: [
      { x: -8.8, z: 18.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: -4, z: 24.3, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
