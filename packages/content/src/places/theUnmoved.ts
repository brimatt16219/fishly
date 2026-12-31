/**
 * The Unmoved (task 5.15): a garden of clipped hedges with twelve statues, stiff and
 * polite by day. At night they walk while nobody looks, and the hedges open another way
 * (`src/unmoved.ts`). Its cells, hedges and seven plans are in `theUnmoved.json`, which
 * Blender reads too (tools/models/place_the_unmoved.py). They were found by trying: in
 * each plan every walk but the shut court can be reached, so that no plan shuts anybody in.
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT, UP } from './gracefall/at.ts';
import shape from './theUnmoved.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const UNMOVED_AT = OLD_AT.unmoved;
/** How high its walks lie: it is a garden among the gardens of Gracefall now. */
export const UNMOVED_Y = Math.round((LAWN + UP.unmoved) * 100) / 100;
export const UNMOVED_SHAPE = shape;

const square = (box: { x: readonly number[]; z: readonly number[] }): Corner[] => {
  const [x0 = 0, x1 = 0] = box.x;
  const [z0 = 0, z1 = 0] = box.z;
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
};
const land = shape.land as unknown as readonly Corner[];
export const UNMOVED_CANAL = square(shape.canal);
export const UNMOVED_POOL = square(shape.pool);
export const UNMOVED_COURT = square(shape.court);
/** The plinth in the court that has nobody on it. */
export const UNMOVED_LAST = shape.last;

/** Half as thick as a hedge is on the walk map. */
const THICK = 0.42;
/** A hedge across the way between two cells, as the walls round it. */
const hedgeWall = ({ x, z, along }: { x: number; z: number; along: string }): Corner[] => {
  const [w, d] = along === 'x' ? [2.5, THICK] : [THICK, 2.5];
  return [
    [x - w, z - d],
    [x + w, z - d],
    [x + w, z + d],
    [x - w, z + d],
    [x - w, z - d],
  ];
};
/** Every hedge that opens and shuts: those of the plans, then the three before the court. */
export const UNMOVED_GATES = [...shape.gates, ...shape.courtGates].map((gate, i) => ({
  ...gate,
  id: i < shape.gates.length ? `unmoved-${i}` : `unmoved-court-${i - shape.gates.length}`,
}));

/** The hedge all round: 35 m wide and 30 m deep, with the way in at the front. */
const ROUND: readonly Row[] = [
  ...[-15, -10, -5, 0, 5, 10, 15].map((x): Row => ['unmoved-hedge', x, LAWN, -21.3, 0, 1]),
  ...[-18.5, -13.5, -8.5, -3.5, 1.5, 6.5].flatMap((z): Row[] => [
    ['unmoved-hedge', -17.9, LAWN, z, 90, 1],
    ['unmoved-hedge', 17.9, LAWN, z, 90, 1],
  ]),
  ...[-15, -10, 10, 15].map((x): Row => ['unmoved-hedge', x, LAWN, 9.4, 0, 0]),
  ['unmoved-pillar', -6.8, LAWN, 9.4, 0],
  ['unmoved-pillar', 6.8, LAWN, 9.4, 0],
];

const THINGS: readonly Row[] = [
  ...ROUND,
  ...shape.hedges.map(
    ({ x, z, along }, i): Row => ['unmoved-hedge', x, LAWN, z, along === 'x' ? 0 : 90, i % 2],
  ),
  ...shape.day.map(([x = 0, z = 0]): Row => ['unmoved-plinth', x, LAWN, z, 0, 0]),
  ['unmoved-plinth', shape.last.x, LAWN, shape.last.z, 0, 1],
  // Clipped by day into what nobody has asked for.
  ['unmoved-ball', -12.4, LAWN, 13.2, 0, 0],
  ['unmoved-ball', 12.4, LAWN, 13.2, 0, 1],
  ['unmoved-ball', -4.6, LAWN, 13.8, 0, 2],
  ['unmoved-ball', 4.6, LAWN, 13.8, 0, 0],
  ['unmoved-shed', -14.6, LAWN, 12, 0],
  ['unmoved-seat', 8.4, LAWN, 13.6, 180],
  ['unmoved-seat', -16.6, LAWN, -8.5, 90],
  ['unmoved-seat', 16.6, LAWN, -3.5, -90],
  ['unmoved-shears', -9.6, LAWN, 12.8, 20],
];

export const THE_UNMOVED: PlaceData = {
  sea: {
    id: 'the-unmoved',
    name: 'The Unmoved',
    note: 'A garden with twelve statues. By day they stand where they stand.',
    ...UNMOVED_AT,
    radius: 32,
  },
  area: 'far-isles',
  shore: [['isle-the-unmoved', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 18.6],
    ['dock-end', 0, 0, 21.9],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 21.6],
    ['unmoved-lamp', -8.6, LAWN, 10.6],
    ['unmoved-lamp', 8.6, LAWN, 10.6],
    ['unmoved-lamp', -8.2, LAWN, -0.2],
    ['unmoved-lamp', 8.2, LAWN, -0.2],
  ],
  things: THINGS,
  land: { garden: land },
  walls: [
    ...edgeWalls(land, [{ x: 0, z: 16.4, width: 2.7, depth: 2 }]),
    ...edgeWalls(UNMOVED_CANAL, []),
    ...edgeWalls(UNMOVED_POOL, []),
  ],
  waters: [],
  pools: [
    { habitat: 'stone-canal', y: LAWN - 0.12, outline: UNMOVED_CANAL },
    // There at night, once the lantern has come to it: drawn by `smallPlaces/UnmovedShow.ts`.
    { habitat: 'lantern-pool', y: LAWN - 0.12, outline: UNMOVED_POOL, moves: true },
  ],
  ways: UNMOVED_GATES.map((gate) => ({
    id: gate.id,
    walkways: [],
    walls: [hedgeWall(gate)],
    open: [{ by: 'drained', ledge: gate.id }],
  })),
  blocking: {
    'unmoved-hedge': 0.98,
    'unmoved-pillar': 0.9,
    'unmoved-plinth': 0.92,
    'unmoved-ball': 0.75,
    'unmoved-shed': 0.94,
    'unmoved-seat': 0.85,
    'unmoved-lamp': 0.5,
    'unmoved-shears': 0.5,
  },
  dock: {
    x: 0,
    z: 21.4,
    reach: 2.6,
    name: 'The Unmoved',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 20.4, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 26.9, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
