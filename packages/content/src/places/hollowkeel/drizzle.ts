import type { PlacePart } from '../types.ts';
import { JETTIES, jettyLamp, jettyWalk, LEVEL } from './at.ts';
import { boxOf, grown, landOf, line, placed, type Row, SHAPE } from './shape.ts';

/** How high the big puddle stands: a finger's breadth over the grass, as it always has. */
export const PUDDLE = LEVEL.lawn + 0.03;
const { sand: SAND, lawn: LAWN } = LEVEL;

/**
 * Drizzle End: the one green corner of the island, under one small grey cloud that never
 * leaves (`sky` of its district), with washing that never dries, umbrellas stuck in the
 * grass and a puddle deep enough to fish. Win Puddock and Alder Gamp argue at the table
 * about when it will stop.
 */
const LAMPS: readonly Row[] = [
  ...placed('drizzle', [
    ['drizzle-shed', -7.4, LAWN, -3.8, 45],
    ['great-brolly', 5.4, LAWN, -3.6],
  ]),
  jettyLamp(JETTIES.drizzle),
];
const THINGS: readonly Row[] = [
  ...placed('drizzle', [
    ['touch-rain-glass', 10, LAWN, -1.6, 0],
    ['duckboard', 5.6, LAWN, 3.6, 40],
    ['duckboard', 4.2, LAWN, 2, 30],
    ['duckboard', 3.9, LAWN, 0.2, -14],
    ['duckboard', 1.4, LAWN, -3.4, 84],
    ['duckboard', -0.8, LAWN, -4, 74],
    ['duckboard', -3, LAWN, -4.3, 92],
    ['tally-board', 8.6, LAWN, -4.6, 20],
    ['wet-washing', 0.4, LAWN, -6.6, 6],
    ['rain-gauge', -5.6, LAWN, 3.2, 30],
    ['drip-willow', -9.4, LAWN, 1.6, 0, 0],
    ['drip-willow', 7, LAWN, -7, 60, 1],
    ['stuck-brolly', -2.4, LAWN, 4.1, 0, 0],
    ['stuck-brolly', 9.4, LAWN, 1.4, 70, 1],
    ['stuck-brolly', -10.4, LAWN, 5.2, 20, 2],
    ['stuck-brolly', -4.6, LAWN, -6.6, 160, 3],
    ['stuck-brolly', 3.4, LAWN, -11, 200, 0],
    ['stuck-brolly', -6, LAWN, 11.2, 100, 1],
    ['puddle-frog', 0.9, PUDDLE, 1.2, 150, 0],
    ['puddle-frog', -4.9, LAWN, -1.7, 40, 1],
    ['puddle-frog', 1.2, LAWN, 6.2, 60, 1],
    ['puddle-frog', 8, LAWN, -1.2, -30, 0],
    ['puddle-frog', -2.6, PUDDLE - 0.03, 0.9, 80, 2],
    ['bush', -7.4, LAWN, -6.6, 0, 1],
    ['bush', 2.8, LAWN, -8.6, 0, 2],
    ['bush', -9, LAWN, 9, 0, 0],
  ]),
  ['crab-trap', -91.6, SAND, -4, 30],
  ['rowboat', -91, SAND, 12, 10, 0],
];

export const DRIZZLE: PlacePart = {
  id: 'drizzle',
  box: boxOf('drizzle'),
  shore: [['isle-hollowkeel-drizzle', 0, 0, 0]],
  walkways: jettyWalk(JETTIES.drizzle),
  lamps: LAMPS,
  things: [
    ...THINGS,
    ...grown('drizzle', [...LAMPS, ...THINGS], {
      moor: 34,
      sand: 14,
      seed: 5133,
      avoid: [
        [
          [-88, -9],
          [-66, -9],
          [-66, 17],
          [-88, 17],
        ],
      ],
    }),
  ],
  afloat: [['rock', -100, -0.3, -15, 0, 3, 1.8]],
  land: landOf('drizzle'),
  waters: [{ habitat: 'drizzle-water', outline: line(SHAPE.waters['drizzle-water']) }],
  pools: [{ habitat: 'drizzle-water', y: PUDDLE, outline: line(SHAPE.puddle) }],
  terraces: [{ y: LAWN, outline: landOf('drizzle')['drizzle-moor'] ?? [] }],
  givesWay: true,
  blocking: {
    'touch-rain-glass': 0.9,
    'drizzle-shed': 0.95,
    'great-brolly': 0.9,
    'tally-board': 0.8,
    'rain-gauge': 1,
    'drip-willow': 0.2,
    'stuck-brolly': 0.5,
  },
};
