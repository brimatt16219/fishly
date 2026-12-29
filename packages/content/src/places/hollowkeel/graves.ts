import { edgeWalls, sideWalls } from '../../maps/edges.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { GRAVES_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, line, type Row, SHAPE } from './shape.ts';

/**
 * Sexton's Hill: a grave for each of the crew of the Compromise, dug with care, and not
 * one of them in use. Moll Harrow keeps them open in case. The bow of a longboat stands
 * on end up here for a chapel.
 */
const { hill: TOP, lawn: Y } = LEVEL;
const { ramp } = SHAPE;
export const CHAPEL = { x: -47, z: -63 } as const;

const LAMPS: readonly Row[] = [
  ...GRAVES_SCENES.lamps,
  ['keel-chapel', CHAPEL.x, TOP, CHAPEL.z, 40],
  ['keel-lamp', -39.6, TOP, -40, 0, 0],
  ['keel-lamp', -30.6, TOP, -58, 160, 1],
  ['keel-lamp', -31.6, Y, -25.4, 30, 1],
  ['keel-lamp', -12, Y, -37, 0, 0],
  ['keel-lamp', -61, Y, -22, 0, 1],
];
/** In rows, as a crew would stand, if it would. */
const GRAVES: readonly Row[] = [
  [-52, -48],
  [-48.4, -42.6],
  [-52.6, -54.4],
  [-37.6, -53],
  [-34.4, -47.6],
  [-31, -42.8],
  [-39, -61.6],
  [-35.4, -65],
  [-29.2, -52],
  [-56.4, -61.4],
  [-58.4, -51],
  [-27.4, -61],
].map(([x = 0, z = 0], i): Row => ['keel-grave', x, TOP, z, ((i * 37) % 24) - 12, i % 5]);
const THINGS: readonly Row[] = [
  ...GRAVES_SCENES.things,
  ...GRAVES,
  ['keel-open-grave', -44.8, TOP, -52.6, 6],
  ['bench', -40.8, TOP, -44.4, 200],
  ['bit-crate', -51, TOP, -66.4, 20, 0],
  ['keel-bones', -23, Y, -76, 30, 0],
  ['rowboat', -70.6, 0.5, -73.4, 60, 0],
];

export const GRAVEYARD: PlacePart = {
  id: 'graves',
  box: boxOf('graves'),
  shore: [['isle-hollowkeel-graves', 0, 0, 0]],
  lamps: LAMPS,
  things: [
    ...THINGS,
    ...grown('graves', [...LAMPS, ...THINGS], { moor: 78, sand: 26, seed: 5134 }),
    // What grows on the hill, close to the ground.
    ...[
      [-60, -56],
      [-47, -37.6],
      [-33, -39.4],
      [-26, -46.4],
      [-28, -66],
      [-43, -70],
      [-56, -66.6],
      [-41, -57],
      [-55.6, -44],
    ].map(([x = 0, z = 0], i): Row => ['keel-moor-grass', x, TOP, z, i * 47, i % 4]),
  ],
  afloat: [['rock', -86, -0.3, -76, 40, 3, 2]],
  land: landOf('graves'),
  walls: [
    ...edgeWalls(line(SHAPE.hill), [{ x: ramp.x, z: -35.6, width: ramp.half * 2 - 0.3, depth: 5 }]),
    ...sideWalls(
      {
        x: ramp.x,
        z: (ramp.top + ramp.foot) / 2 + 0.6,
        width: ramp.half * 2 - 0.3,
        depth: ramp.foot - ramp.top - 1.2,
      },
      'z',
    ),
  ],
  waters: [],
  terraces: [
    { y: TOP, outline: line(SHAPE.hill) },
    { y: Y, outline: landOf('graves')['graves-moor'] ?? [] },
  ],
  givesWay: true,
  blocking: { 'keel-grave': 0.9, 'keel-open-grave': 0.7, 'keel-chapel': 0.9 },
};
