/**
 * Dullstone (task 5.73.6): the least interesting rock in the sea, grey, round and
 * cracked. All that there is to it is inside the crack (`insides/geode.ts`). Its
 * outlines are in `dullstone.json`, which Blender reads too
 * (tools/models/place_dullstone.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './dullstone.json' with { type: 'json' };
import { OLD_AT } from './gracefall/at.ts';
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const DULLSTONE_AT = OLD_AT.dullstone;
/** The crack in the rock, round the middle of the place. */
export const CRACK = shape.crack;

const land = shape.land as unknown as readonly Corner[];
const { rock } = shape;
const SIDES = 14;
/** The foot of the rock, which nobody walks through: a ring that ends where it began. */
const foot: readonly Corner[] = Array.from({ length: SIDES + 1 }, (_, i) => {
  const a = ((i % SIDES) / SIDES) * Math.PI * 2;
  return [rock.x + rock.wide * Math.sin(a), rock.z + rock.deep * Math.cos(a)] as const;
});

export const DULLSTONE: PlaceData = {
  sea: {
    id: 'dullstone',
    name: 'Dullstone',
    note: 'A grey rock. It is round. There is a crack in it.',
    ...DULLSTONE_AT,
    radius: 24,
  },
  area: 'far-isles',
  shore: [['isle-dullstone', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 12.8],
    ['dock-end', 0, 0, 16.1],
  ],
  lamps: [['dull-lamp', 1.8, LAWN, 9.2]],
  things: [
    ['touch-grey-flag', -4.4, LAWN, -7.3, -15],
    ['dull-rock', 0, LAWN, 0, 0],
    ['dull-desk', -5.4, LAWN, 4.2, 25],
    ['dull-sign', 2.6, LAWN, 7.4, -15],
    ['dull-cobble', 8.4, LAWN, 4.4, 0, 0],
    ['dull-cobble', -9.6, LAWN, 1.6, 60, 1],
    ['dull-cobble', 5.8, LAWN, 7, 120, 1],
    ['dull-cobble', 10, LAWN, -3.6, 30, 0],
    ['dull-cobble', -8.6, LAWN, -6.2, 200, 0],
    ['shore-grass', -7.6, LAWN, 7.4, 0, 0],
    ['shore-grass', 9.4, LAWN, 1, 40, 1],
  ],
  land: { isle: land },
  walls: [...edgeWalls(land, [{ x: 0, z: 10.9, width: 2.7, depth: 2 }]), foot],
  waters: [],
  blocking: {
    'touch-grey-flag': 0.8,
    'dull-lamp': 0.4,
    'dull-desk': 0.9,
    'dull-sign': 0.6,
    'dull-cobble': 0.8,
  },
  dock: {
    x: 0,
    z: 15.6,
    reach: 2.6,
    name: 'Dullstone',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 14.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 21.1, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
