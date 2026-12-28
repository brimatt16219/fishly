import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { YARD_AT } from './halfPintAt.ts';
import shape from './halfPintYard.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];

/**
 * The yard of the Half-Pint (task 5.71.1): a flat rock with a tin shed on it, a
 * kettle, and a slip down which a boat the size of a bath goes under. She
 * herself is drawn by the page, for she is seldom at home (`halfPint.ts`).
 * Its models are in `tools/models/place_half_pint.py`.
 */
export const HALF_PINT_YARD: PlaceData = {
  sea: {
    id: 'half-pint-yard',
    name: 'The Half-Pint',
    note: 'A tin shed, a kettle, and a boat that is meant to sink.',
    ...YARD_AT,
    radius: 21,
  },
  area: 'open-sea',
  shore: [['isle-half-pint-yard', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 15.4],
    ['dock-end', 0, 0, 18.7],
  ],
  lamps: [
    ['lantern-post', 2.2, LAWN, 11.6],
    ['pint-lamp', 9.8, LAWN, 2.6, 0],
    ['pint-lamp', 9.8, LAWN, -5.8, 0],
  ],
  things: [
    ['touch-small-crane', 1.4, LAWN, -9.8, 10],
    ['pint-shed', -5.6, LAWN, -5.4, 38],
    ['pint-slip', 11.4, 0, -1.6, 90],
    ['pint-kettle', 1.2, LAWN, -4.4, 20],
    ['pint-bench', -0.8, LAWN, 1.4, 60],
    ['pint-board', -3.2, LAWN, 6.8, 25],
    ['pint-spares', 5.6, LAWN, -8.6, -20],
    ['pint-bath', -8.6, LAWN, 3.6, 70],
    ['bit-stool', 2.8, LAWN, -2.6, 0],
    ['bit-washing', -4.4, LAWN + 1.5, -10.6, 20, 1],
  ],
  land: { rock: outer },
  walls: edgeWalls(outer, [{ x: 0, z: 13.6, width: 2.7, depth: 2 }]),
  waters: [],
  blocking: { 'pint-shed': 0.86, 'pint-slip': 0.01, 'pint-bench': 0.8, 'pint-board': 0.5 },
  dock: {
    x: 0,
    z: 18.2,
    reach: 2.6,
    name: 'The Half-Pint',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 17.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 23.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
