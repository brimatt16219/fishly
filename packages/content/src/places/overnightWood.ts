/**
 * The Overnight Wood (task 5.14): an islet with a pond, a great root and seven mounds, on
 * which a whole wood grows, stands, drops its fruit and goes to seed again, as fast as
 * players let its fish go (`src/fleeting.ts`). Its outlines are in `overnightWood.json`,
 * which Blender reads too (tools/models/place_overnight_wood.py). What grows on the mounds
 * is drawn by the page (`apps/client/src/fleeting/WoodShow.ts`): the map has the mounds only.
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './overnightWood.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const WOOD_AT = { x: -459, z: -58 } as const;
/** What there is to go to, round the middle of the place. */
export const WOOD_ROOT = shape.root;
export const WOOD_TALLY = shape.tally;
export const WOOD_MOUNDS = shape.mounds.map(([x = 0, z = 0]) => ({ x, z }));
export const WOOD_POND = shape.pond as unknown as { y: number; outline: readonly Corner[] };
const land = shape.land as unknown as readonly Corner[];

export const OVERNIGHT_WOOD: PlaceData = {
  sea: {
    id: 'overnight-wood',
    name: 'The Overnight Wood',
    note: 'A wood that everybody grows. Let its fish go, and by tomorrow it is taller.',
    ...WOOD_AT,
    radius: 28,
  },
  area: 'midway-isles',
  shore: [['isle-overnight-wood', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 15.8],
    ['dock-end', 0, 0, 19.1],
  ],
  lamps: [['lantern-post', 1.9, LAWN, 12.4]],
  things: [
    ['touch-growth-pole', 0.8, LAWN, -8.2, 20],
    ['wood-root', WOOD_ROOT.x, LAWN, WOOD_ROOT.z, 60],
    ['wood-tally', WOOD_TALLY.x, LAWN, WOOD_TALLY.z, 10],
    ['wood-shed', shape.hut.x, LAWN, shape.hut.z, -40],
    ...WOOD_MOUNDS.map(({ x, z }, i): Row => ['wood-mound', x, LAWN, z, i * 50]),
  ],
  land: { isle: land },
  walls: [
    ...edgeWalls(land, [{ x: 0, z: 13.9, width: 2.7, depth: 2 }]),
    ...edgeWalls(WOOD_POND.outline, []),
  ],
  waters: [],
  // Written as its first age has it. Which it is now is the room's to say.
  pools: [{ habitat: 'pond-seed', y: WOOD_POND.y, outline: WOOD_POND.outline }],
  blocking: { 'wood-root': 0.8, 'wood-tally': 0.8, 'wood-shed': 0.92, 'wood-mound': 0.6 },
  dock: {
    x: 0,
    z: 18.6,
    reach: 2.6,
    name: 'The Overnight Wood',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 17.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 24.1, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
