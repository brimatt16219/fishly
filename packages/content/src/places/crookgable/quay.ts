import { DECK } from '../../maps/rows.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { boxOf, edgesIn, houses, landOf, line, type Row, SHAPE, terracesOf } from './shape.ts';

/**
 * Lookaway Quay, the front door of Crookgable. The Watch has its box here and counts whatever
 * comes in by it. Nothing that matters has come in by it for years.
 */
const { sand: SAND, lawn: Y } = LEVEL;

export const WATCH_BOX = { x: -44, z: 52 } as const;

/** The tavern on the east mole, beside its terrace, and where its door is. */
export const TAVERN = { x: 36.6, z: 66.4, turn: 0, door: { x: 36.6, z: 71.4 } } as const;

const LAMPS: readonly Row[] = [
  ['gable-tavern', TAVERN.x, Y, TAVERN.z, TAVERN.turn],
  ['gable-lamp', 44.2, Y, 71, 0, 1],
  ['lantern-post', 2, DECK, 62.4],
  ['lantern-post', 6, DECK, 72.4],
  ['gable-lamp', -10, Y, 54.6, 0, 0],
  ['gable-lamp', 13, Y, 54.4, 0, 1],
  ['gable-lamp', -28, Y, 50, 40, 0],
  ['gable-lamp', 30, Y, 53, -40, 1],
  ['gable-watch-box', WATCH_BOX.x, Y, WATCH_BOX.z, 30],
];
const THINGS: readonly Row[] = [
  ['barrel', 41.8, Y, 75.4],
  ['barrel', 42.8, Y, 74.6, 30],
  ...houses(Y, 42.4, [-24, -9.6, 5.6, 12.8, 20, 27.2]),
  ...houses(Y, 62, [-49]),
  ...houses(Y, 71, [-41]),
  ['landing-bell', 8.4, Y, 52.4, -20],
  ['gable-washing', -47.4, Y, 43.6, 60],
  ['bit-signpost', 4.2, Y, 50.2, 20, 0],
  ['bit-crate', -14, Y, 52.6, 20, 0],
  ['bit-crate', -15.4, Y, 53.6, 60, 1],
  ['barrel', 18.4, Y, 55.6],
  ['barrel', 19.6, Y, 56.8, 40],
  ['bit-sack', -31.4, Y, 57, 0, 0],
  ['net-rack', -35.4, Y, 65, 70],
  ['crab-trap', -30.4, SAND, 79.4, 30],
  ['rope-coil', -7.4, Y, 54],
  ['bench', -20.6, Y, 55.8, 200],
  ['rowboat', -52.8, SAND, 73, 40, 0],
  ['gull', -36, Y, 78, 60],
  ['gull', 16, Y, 58, 160],
];

export const QUAY: PlacePart = {
  id: 'quay',
  box: boxOf('quay'),
  shore: [['isle-crookgable-quay', 0, 0, 0]],
  // South from the quay, into the harbour between its two moles.
  walkways: [
    ['dock-straight', 4, 0, 59.4, 0],
    ['dock-straight', 4, 0, 62.4, 0],
    ['dock-straight', 4, 0, 65.4, 0],
    ['dock-straight', 4, 0, 68.4, 0],
    ['dock-end', 4, 0, 71.7, 0],
  ],
  lamps: LAMPS,
  things: THINGS,
  afloat: [
    ['buoy', -14, 0, 92],
    ['buoy', 20, 0, 92],
    ['rock', -56, -0.3, 86, 40, 3, 1.9],
  ],
  land: landOf('quay'),
  walls: edgesIn('quay'),
  waters: [{ habitat: 'lookaway-harbour', outline: line(SHAPE.waters.harbour) }],
  terraces: terracesOf('quay'),
  givesWay: true,
  blocking: {
    'gable-house': 0.96,
    'gable-watch-box': 0.9,
    'gable-tavern': 0.98,
    'gable-washing': 0.9,
  },
};
