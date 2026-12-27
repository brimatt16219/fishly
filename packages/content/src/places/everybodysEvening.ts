/**
 * Everybody's Evening (task 5.18): a round pier with a stage, benches, lamps and a cook, and
 * eight stones along its rim, each of which plays a part of one tune while somebody stands on
 * it (`src/evening.ts`). Its outlines are in `everybodysEvening.json`, which Blender reads too
 * (tools/models/place_everybodys_evening.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './everybodysEvening.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const EVENING_AT = { x: -5, z: 301 } as const;
export const EVENING_SHAPE = shape;

const pier = shape.pier as unknown as readonly Corner[];

const THINGS: readonly Row[] = [
  ['evening-stage', shape.stage.x, LAWN, shape.stage.z, 0],
  ...shape.stones.map(({ x, z }, i): Row => ['evening-stone', x, LAWN, z, 0, i]),
  ['evening-stove', -5.2, LAWN, 1.6, 60],
  ['evening-table', -2.7, LAWN, 3.8, 20],
  ['evening-table', 3.4, LAWN, 3.2, -35],
  ['evening-bench', -3, LAWN, -1.6, 180],
  ['evening-bench', 3, LAWN, -1.6, 180],
  ['evening-mast', -7.2, LAWN, -4.2, 0],
  ['evening-mast', 7.2, LAWN, -4.2, 0],
  ['evening-mast', -5, LAWN, 6.2, 0],
  ['evening-mast', 5, LAWN, 6.2, 0],
];

export const EVERYBODYS_EVENING: PlaceData = {
  sea: {
    id: 'everybodys-evening',
    name: "Everybody's Evening",
    note: 'Each stone of the pier is a part of one tune. The more play, the more come to listen.',
    ...EVENING_AT,
    radius: 22,
  },
  area: 'midway-isles',
  shore: [['isle-everybodys-evening', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 13.4],
    ['dock-end', 0, 0, 16.7],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 16.4],
    ['evening-lamp', -7.2, LAWN, -4.2],
    ['evening-lamp', 7.2, LAWN, -4.2],
    ['evening-lamp', -5, LAWN, 6.2],
    ['evening-lamp', 5, LAWN, 6.2],
  ],
  things: THINGS,
  land: { pier },
  walls: edgeWalls(pier, [{ x: 0, z: 11.2, width: 2.7, depth: 2 }]),
  waters: [{ habitat: 'pier-water', outline: shape.water as unknown as readonly Corner[] }],
  blocking: {
    'evening-stage': 0.9,
    'evening-stove': 0.8,
    'evening-table': 0.7,
    'evening-bench': 0.8,
    'evening-mast': 0.3,
  },
  givesWay: true,
  dock: {
    x: 0,
    z: 16.2,
    reach: 2.6,
    name: "Everybody's Evening",
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 15.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 21.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
