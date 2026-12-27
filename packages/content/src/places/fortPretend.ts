/**
 * Fort Pretend (task 5.18): a horseshoe of rock with a fort of wreck wood on either arm, and
 * children in both who are at war over a kettle. Between them float rings to shoot at with
 * splash cannons (`src/forts.ts`). Its outlines are in `fortPretend.json`, which Blender reads
 * too (tools/models/place_fort_pretend.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './fortPretend.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const FORTS_AT = { x: -70, z: -146 } as const;
export const FORTS_SHAPE = shape;
/** Where the old lady sits, between the two and on nobody's side. */
export const FORTS_CHAIR = { x: 4.6, z: 11.4 } as const;

const land = shape.land as unknown as readonly Corner[];

const THINGS: readonly Row[] = [
  ['fort-kettle', shape.kettle.x, 0, shape.kettle.z, 0],
  ['fort-west', -13.4, LAWN, -4.2, 90],
  ['fort-east', 13.4, LAWN, -4.2, -90],
  ...shape.cannons.map(
    ({ x, z }): Row => ['fort-carriage', x, LAWN, z, x < 0 ? 90 : -90, x < 0 ? 0 : 1],
  ),
  ['fort-buckets', -9.8, LAWN, -6.4, 20, 0],
  ['fort-buckets', 9.8, LAWN, -6.4, -30, 1],
  ['fort-table', -12.4, LAWN, 4.6, 65],
  ['fort-basket', 6.4, LAWN, 12, -20],
  ['fort-chair', FORTS_CHAIR.x, LAWN, FORTS_CHAIR.z, 0],
  ['fort-fence', -10.9, LAWN, 0.9, 80, 0],
  ['fort-fence', 10.9, LAWN, 1.2, -76, 1],
  ['fort-line', 13.2, LAWN, 5.8, 62],
];

export const FORT_PRETEND: PlaceData = {
  sea: {
    id: 'fort-pretend',
    name: 'Fort Pretend',
    note: 'Two forts, one kettle. Shoot at the rings between them. Nobody loses.',
    ...FORTS_AT,
    radius: 26,
  },
  area: 'near-isles',
  shore: [['isle-fort-pretend', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 17.3],
    ['dock-end', 0, 0, 20.6],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 20.3],
    ['fort-lamp', -3.4, LAWN, 12.6],
    ['fort-lamp', -9.6, LAWN, -8.8],
    ['fort-lamp', 9.6, LAWN, -8.8],
  ],
  things: THINGS,
  land: { ring: land },
  walls: edgeWalls(land, [{ x: 0, z: 15, width: 2.7, depth: 2 }]),
  waters: [{ habitat: 'fort-strait', outline: shape.strait as unknown as readonly Corner[] }],
  blocking: {
    'fort-west': 0.86,
    'fort-east': 0.86,
    'fort-carriage': 0.7,
    'fort-buckets': 0.7,
    'fort-table': 0.9,
    'fort-basket': 0.7,
    'fort-chair': 0.7,
    'fort-fence': 0.9,
    'fort-line': 0.4,
    'fort-lamp': 0.5,
  },
  dock: {
    x: 0,
    z: 20.1,
    reach: 2.6,
    name: 'Fort Pretend',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 19.1, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 25.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
