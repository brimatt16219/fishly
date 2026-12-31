/**
 * The Upturned Glass (tasks 5.103 and 5.123.4): a god's hourglass lies broken on its
 * side with a desert in it, and its sand still runs from one bulb to the other. The one
 * place in the sea where one casts into sand (`src/placeTricks.ts`). Its outlines are in
 * `upturnedGlass.json`, which Blender reads too (tools/models/place_upturned_glass.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './longwhile/at.ts';
import type { PlaceData } from './types.ts';
import shape from './upturnedGlass.json' with { type: 'json' };

/** Its middle in the sea. */
export const GLASS_AT = OLD_AT['upturned-glass'];
/** The slab under the neck, and the wheel on either side that lifts it, round the middle of the place. */
export const GLASS_SLAB = shape.slab;
export const GLASS_WHEELS = shape.wheels;

const corners = (outline: readonly (readonly number[])[]) =>
  outline as unknown as readonly Corner[];
const land = corners(shape.land);
/** The bulbs, by the side they lie on. */
export const GLASS_PANS = { west: corners(shape.west), east: corners(shape.east) } as const;
export const GLASS_SAND = shape.sand;
const neck = corners(shape.neck);

export const UPTURNED_GLASS: PlaceData = {
  sea: {
    id: 'upturned-glass',
    name: 'The Upturned Glass',
    note: 'An hourglass on its side. The sand in it still runs, and something swims in it.',
    ...GLASS_AT,
    radius: 38,
  },
  area: 'far-isles',
  shore: [['isle-upturned-glass', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 14.5],
    ['dock-end', 0, 0, 17.8],
  ],
  lamps: [
    ['hour-lamp', -2.4, LAWN, 10.6],
    ['hour-lamp', -8.2, LAWN, -11],
    ['hour-lamp', 8.2, LAWN, -11],
  ],
  things: [
    ['hour-end', -25.2, LAWN, -1.4, 0],
    ['hour-end', 25.2, LAWN, -1.4, 180],
    ['hour-shell', -14.4, LAWN, -8.6, 0, 0],
    ['hour-shell', 14.4, LAWN, -8.6, 0, 1],
    ['hour-slab-frame', shape.slab.x, LAWN, shape.slab.z, 0],
    ...shape.wheels.map(({ x, z }) => ['hour-stand', x, LAWN, z, 0] as const),
    ['hour-post', -17.2, LAWN, 8, 84],
    ['hour-post', 16.4, LAWN, 8.2, 97],
    ['hour-sign', 3.2, LAWN, 9.8, -14],
    ['shore-grass', -9.4, LAWN, 9.8, 0, 0],
    ['shore-grass', 11, LAWN, -11, 30, 1],
    ['shore-grass', -22.4, LAWN, 7.6, 60, 1],
    ['shore-grass', 23, LAWN, 6.4, 10, 0],
  ],
  land: { sand: land },
  walls: [
    ...edgeWalls(land, [{ x: 0, z: 12.5, width: 2.7, depth: 2 }]),
    ...edgeWalls(GLASS_PANS.west, []),
    ...edgeWalls(GLASS_PANS.east, []),
    ...edgeWalls(neck, []),
  ],
  waters: [],
  pools: [
    // Drawn by the page as sand (`smallPlaces/GlassShow.ts`), which `moves` leaves to it.
    { habitat: 'running-sand', y: shape.sand, outline: GLASS_PANS.west, moves: true },
    { habitat: 'running-sand', y: shape.sand, outline: GLASS_PANS.east, moves: true },
    { habitat: 'neck-pool', y: shape.pool, outline: neck },
  ],
  blocking: {
    'hour-lamp': 0.4,
    'hour-end': 0.9,
    'hour-shell': 0.85,
    'hour-slab-frame': 0.9,
    'hour-stand': 0.9,
    'hour-post': 0.85,
    'hour-sign': 0.6,
  },
  dock: {
    x: 0,
    z: 17.3,
    reach: 2.6,
    name: 'The Upturned Glass',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 16.3, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 22.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
