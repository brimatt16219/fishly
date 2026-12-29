import { edgeWalls } from '../../maps/edges.ts';
import { DECK, LAWN } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import pierShape from '../everybodysEvening.json' with { type: 'json' };
import type { PlacePart } from '../types.ts';
import { LEVEL, moved, placed, SPOTS } from './at.ts';
import { housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, type Row, rowsIn, terracesOf } from './shape.ts';

/**
 * Everybody's Evening (task 5.18), the tavern of Crookgable: its terrace over the water is the
 * old round pier, with a stage, a cook, and eight stones along its rim, each of which plays a
 * part of one tune while somebody stands on it (`src/evening.ts`). Its outlines are in
 * `everybodysEvening.json`, which Blender reads too (tools/models/place_everybodys_evening.py).
 */
export const EVENING_SHAPE = pierShape;
const pier = moved('evening', pierShape.pier as unknown as readonly Corner[]);
/** The way from the mole to the terrace leaves it on its west side, between two stones. */
const WAY_IN = { x: SPOTS.evening.x - 11.2, z: SPOTS.evening.z + 2.1, width: 2, depth: 2.6 };
const { lawn: Y } = LEVEL;

const LAMPS: readonly Row[] = [
  // The backs of the high streets, which are the fronts of the houses that carry them.
  ...rowsIn('evening').lit,
  ...placed('evening', [
    ['lantern-post', 1.2, DECK, 13],
    ['evening-lamp', -7.2, LAWN, -4.2],
    ['evening-lamp', 7.2, LAWN, -4.2],
    ['evening-lamp', -5, LAWN, 6.2],
    ['evening-lamp', 5, LAWN, 6.2],
  ]),
  ['gable-lamp', 47.4, Y, 47, 0, 0],
  ['gable-lamp', 80, Y, 21, 0, 1],
];
const THINGS: readonly Row[] = [
  ...rowsIn('evening').dark,
  ...housesIn('evening'),
  ['gable-bridge', 62.4, Y, 30.6, -8, 1],
  ['gable-line', 64.6, Y, 16, 8, 0],
  ...placed('evening', [
    ['evening-stage', pierShape.stage.x, LAWN, pierShape.stage.z, 0],
    ...pierShape.stones.map(({ x, z }, i): Row => ['evening-stone', x, LAWN, z, 0, i]),
    ['evening-stove', -5.2, LAWN, 1.6, 60],
    ['evening-table', -2.7, LAWN, 3.8, 20],
    ['evening-table', 3.4, LAWN, 3.2, -35],
    ['evening-bench', -3, LAWN, -1.6, 180],
    ['evening-bench', 3, LAWN, -1.6, 180],
    ['evening-mast', -7.2, LAWN, -4.2, 0],
    ['evening-mast', 7.2, LAWN, -4.2, 0],
    ['evening-mast', -5, LAWN, 6.2, 0],
    ['evening-mast', 5, LAWN, 6.2, 0],
  ]),
  ['bench', 85, Y, 14, -90],
  ['bit-signpost', 52.4, Y, 41, -20, 0],
  ['gull', 93, Y, 10, 60],
];

export const EVENING: PlacePart = {
  id: 'evening',
  box: boxOf('evening'),
  shore: [
    ['isle-crookgable-evening', 0, 0, 0],
    ['isle-everybodys-evening', SPOTS.evening.x, 0, SPOTS.evening.z],
  ],
  walkways: [
    ...placed('evening', [['dock-end', 0, 0, 13.3]]),
    ['dock-straight', 51.4, 0, WAY_IN.z, 90],
    ['dock-straight', 48.6, 0, WAY_IN.z, 90],
  ],
  lamps: LAMPS,
  things: THINGS,
  land: { ...landOf('evening'), pier },
  walls: [
    ...edgeWalls(pier, [
      { x: SPOTS.evening.x, z: SPOTS.evening.z + 11.2, width: 2.7, depth: 2 },
      WAY_IN,
    ]),
    ...edgesIn('evening'),
  ],
  waters: [
    {
      habitat: 'pier-water',
      outline: moved('evening', pierShape.water as unknown as readonly Corner[]),
    },
  ],
  terraces: [{ y: LAWN, outline: pier }, ...terracesOf('evening')],
  blocking: {
    'evening-stage': 0.9,
    'evening-stove': 0.8,
    'evening-table': 0.7,
    'evening-bench': 0.8,
    'evening-mast': 0.3,
  },
  givesWay: true,
};
