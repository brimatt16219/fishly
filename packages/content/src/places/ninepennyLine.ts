/**
 * The Ninepenny Line from outside (task 5.17): a rock at sea with a railway round it on
 * trestles, and a platform before it. They dug paint here, a colour to a level. The levels
 * are in `insides/ninepennyInsides.ts`, the cars in `lines.ts`. Outlines and rails are in
 * `ninepennyLine.json`, which Blender reads too (tools/models/place_ninepenny_line.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './burnishaw/at.ts';
import shape from './ninepennyLine.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea: it is a district of Burnishaw. */
export const NINEPENNY_AT = OLD_AT.line;
export const NINEPENNY_SHAPE = shape;

const platform = shape.platform as unknown as readonly Corner[];
const stack = shape.stack as unknown as readonly Corner[];
/** The sea under the trestles, all the way round. */
const under = Array.from({ length: 20 }, (_, i): Corner => {
  const a = (i / 20) * Math.PI * 2;
  return [Math.round(26 * Math.sin(a) * 10) / 10, Math.round(26 * Math.cos(a) * 10) / 10];
});

export const NINEPENNY_LINE_PLACE: PlaceData = {
  sea: {
    id: 'ninepenny-line',
    name: 'The Ninepenny Line',
    note: 'A railway round a rock. They dug paint here.',
    ...NINEPENNY_AT,
    radius: 28,
  },
  area: 'midway-isles',
  shore: [['isle-ninepenny-line', 0, 0, 0]],
  cliffs: [
    ['isle-ninepenny-line-rock', 0, 0, 0],
    ['isle-ninepenny-line-rails', 0, 0, 0],
    ['nl-hook', 13.4, 0, 1.6, -90],
  ],
  walkways: [['dock-end', 0, 0, 22.4]],
  lamps: [
    ['bit-lamp-post', -2.6, LAWN, 14.4],
    ['bit-lamp-post', 8.6, LAWN, 14.8],
  ],
  things: [
    ['nl-booth', -7.4, LAWN, 14.9, 10],
    ['nl-sign', 5.6, LAWN, 14.6, 0],
    ['nl-bench', 9.4, LAWN, 16.8, 200],
    ['nl-pots', 6.4, LAWN, 19, 15],
    ['bit-crate', 10.6, LAWN, 18.6, 30, 1],
    ['bit-bucket', 7.8, LAWN, 18.2, 0, 1],
    ['bit-case', 10, LAWN, 15.6, 60, 0],
    ['shore-grass', -12, LAWN, 16.8, 0, 0],
    ['shore-grass', -4.2, LAWN, 20.2, 30, 1],
    ['shore-grass', 12.2, LAWN, 17, 0, 1],
  ],
  land: { platform, stack },
  walls: [
    ...edgeWalls(platform, [{ x: 0, z: 21.2, width: 2.7, depth: 3 }]),
    [...stack, ...stack.slice(0, 1)],
  ],
  waters: [{ habitat: 'under-trestle', outline: under }],
  blocking: {
    'nl-booth': 0.95,
    'nl-sign': 0.5,
    'nl-bench': 0.85,
    'nl-pots': 0.8,
  },
  dock: {
    x: 0,
    z: 22.4,
    reach: 2.6,
    name: 'The Ninepenny Line',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 24.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 27.3, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
