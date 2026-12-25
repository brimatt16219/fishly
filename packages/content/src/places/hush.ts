import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './hush.json' with { type: 'json' };
import { HUSH_AT } from './lateAt.ts';
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];
const water = shape.water as unknown as readonly Corner[];

/** The bare tree, which is all there is on it. */
export const HUSH_TREE = { x: -2.6, z: -2.8 } as const;

/**
 * Hush: a white islet with one bare tree, and a ring about it in which there is no sound at
 * all. A bite there can only be seen (`apps/client/src/smallPlaces/HushShow.ts`), and
 * whoever keeps still has another water before them (`latePlaces.ts`).
 */
export const HUSH: PlaceData = {
  sea: {
    id: 'hush',
    name: 'Hush',
    note: 'No sound at all. Watch your bobber, and keep still.',
    ...HUSH_AT,
    radius: 20,
  },
  area: 'late-isles',
  shore: [['isle-hush', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 11.4],
    ['dock-end', 0, 0, 14.7],
  ],
  lamps: [['mute-lamp', -1.5, LAWN, 8.3]],
  things: [
    ['mute-tree', HUSH_TREE.x, LAWN, HUSH_TREE.z, 0],
    ['mute-sign', 2.3, LAWN, 8, 20],
    ['mute-bell', -5.6, LAWN, 3.4, 50],
    ['mute-stone', 5.8, LAWN, -3.4, 0, 0],
    ['mute-stone', -6.6, LAWN, -4.4, 70, 1],
    ['mute-stone', 1.6, LAWN, -7, 130, 0],
    ['mute-stone', 7, LAWN, 3.2, 40, 1],
  ],
  afloat: [['rock', 14, -0.3, -8, 40, 1, 1.3]],
  land: { islet: outer },
  walls: [...edgeWalls(outer, [{ x: 0, z: 9.8, width: 2.7, depth: 2 }])],
  waters: [{ habitat: 'hush-water', outline: water }],
  blocking: { 'mute-tree': 0.35, 'mute-sign': 0.6, 'mute-bell': 0.85, 'mute-stone': 0.8 },
  dock: {
    x: 0,
    z: 14.2,
    reach: 2.6,
    name: 'Hush',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 13.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 19.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
