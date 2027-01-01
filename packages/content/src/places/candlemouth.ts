/**
 * Candlemouth from outside (task 5.13): a cliff with candles as tall as houses on its top,
 * a landing before it, and a slit that is just wide enough for a boat. What is behind it is
 * in `insides/candleInsides.ts`, and how a boat gets there in `candlemouth.ts`. Its outlines
 * are in `candlemouth.json`, which Blender reads too (tools/models/place_candlemouth.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './candlemouth.json' with { type: 'json' };
import { OLD_AT } from './glowering/at.ts';
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const CANDLEMOUTH_AT = OLD_AT.candlemouth;
/** The end of the slit, where it goes dark, and the small door beside it, round the middle of the place. */
export const SLIT = shape.slit;
export const CANDLE_DOOR = shape.door;

const land = shape.land as unknown as readonly Corner[];
const foot = shape.foot as unknown as readonly Corner[];

export const CANDLEMOUTH: PlaceData = {
  sea: {
    id: 'candlemouth',
    name: 'Candlemouth',
    note: 'A cliff that drips. One sails in.',
    ...CANDLEMOUTH_AT,
    radius: 45,
  },
  area: 'far-isles',
  shore: [['isle-candlemouth', 0, 0, 0]],
  cliffs: [['isle-candlemouth-cliff', 0, 0, 0]],
  walkways: [
    ['dock-straight', 8, 0, 13.4],
    ['dock-end', 8, 0, 16.7],
  ],
  lamps: [
    ['cm-lamp', 6.2, LAWN, 10.4],
    ['cm-lamp', -7.6, LAWN, 11.2],
  ],
  things: [
    ['cm-door', shape.door.x, LAWN, shape.door.z],
    ['cm-sign', -4.6, LAWN, 9.4, 12],
    ['cm-vat', 11.6, LAWN, 4.4, -20],
    ['cm-dips', 15.6, LAWN, 5.6, 8],
    ['cm-stub', 0.2, LAWN, 2.6, 0, 0],
    ['cm-stub', 7.8, LAWN, 2.6, 40, 1],
    ['cm-stub', 18.6, LAWN, 8.2, 80, 0],
  ],
  afloat: [
    ['touch-float-candle', 20, 0, 18.5, 0, 0],
    ['touch-float-candle', -8, 0, 19.5, 40, 1],
    ['touch-float-candle', -16.5, 0, 17.5, 90, 2],
    ['touch-float-candle', 27, 0, 15.5, 200, 1],
  ],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: 8, z: 12.2, width: 2.7, depth: 3 }]), foot],
  waters: [],
  blocking: {
    'cm-lamp': 0.4,
    'cm-sign': 0.5,
    'cm-vat': 0.9,
    'cm-dips': 0.9,
    'cm-stub': 0.9,
  },
  dock: {
    x: 8,
    z: 16.2,
    reach: 2.6,
    name: 'Candlemouth',
    sells: false,
    ferry: true,
    moorings: [
      { x: 3.2, z: 15.8, turn: 0, length: 6.3, beam: 2.4 },
      { x: 8, z: 21.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
