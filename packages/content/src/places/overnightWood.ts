/**
 * The Overnight Wood (task 5.14): an islet with a pond, a great root and seven mounds, on
 * which a whole wood grows, stands, drops its fruit and goes to seed again, as fast as
 * players let its fish go (`src/fleeting.ts`). Its outlines are in `overnightWood.json`,
 * which Blender reads too (tools/models/place_owlight.py): it is the west of Owlight now (`owlight/old.ts`). What grows on the mounds
 * is drawn by the page (`apps/client/src/fleeting/WoodShow.ts`): the map has the mounds only.
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './overnightWood.json' with { type: 'json' };
import { OLD_AT } from './owlight/at.ts';

/** Its middle in the sea. */
export const WOOD_AT = OLD_AT.wood;
/** What there is to go to, round the middle of the place. */
export const WOOD_ROOT = shape.root;
export const WOOD_TALLY = shape.tally;
export const WOOD_MOUNDS = shape.mounds.map(([x = 0, z = 0]) => ({ x, z }));
export const WOOD_POND = shape.pond as unknown as { y: number; outline: readonly Corner[] };

/** All of the wood round its own middle, for the island that it lies on. */
export const OVERNIGHT_WOOD = {
  things: [
    ['touch-growth-pole', 0.8, LAWN, -8.2, 20],
    ['wood-root', WOOD_ROOT.x, LAWN, WOOD_ROOT.z, 60],
    ['wood-tally', WOOD_TALLY.x, LAWN, WOOD_TALLY.z, 10],
    ['wood-shed', shape.hut.x, LAWN, shape.hut.z, -40],
    ...WOOD_MOUNDS.map(({ x, z }, i): Row => ['wood-mound', x, LAWN, z, i * 50]),
  ] as readonly Row[],
  walls: edgeWalls(WOOD_POND.outline, []),
  // Written as its first age has it. Which it is now is the room's to say.
  pool: { habitat: 'pond-seed', y: WOOD_POND.y, outline: WOOD_POND.outline },
  blocking: { 'wood-root': 0.8, 'wood-tally': 0.8, 'wood-shed': 0.92, 'wood-mound': 0.6 },
} as const;
