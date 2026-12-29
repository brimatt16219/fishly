import type { PlacePart } from '../types.ts';
import { LEVEL, SPOTS } from './at.ts';
import { clearOf, housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, type Row, rowsIn, terracesOf } from './shape.ts';

/**
 * Elbow Lanes, the lowest streets, and the Long Roof over them. The market's door is at a blind
 * end, in the middle of everything, and everybody in town will tell you that there is no door.
 */
const { lawn: Y, upper: ROOF } = LEVEL;
const { lit, dark, chimneys } = rowsIn('lanes');
/** Not where the Blind Gate stands, which has a front of its own. */
const besideGate = ([, x, , z]: Row): boolean => z !== GATE.z || Math.abs(x - GATE.x) > 4;
const GATE = SPOTS.market;

const LAMPS: readonly Row[] = [
  // The front that the market is behind has no window and one lamp.
  ...lit.filter(besideGate),
  ['gable-gate', GATE.x, Y, GATE.z, 0],
  ['gable-lamp', GATE.x + 3.4, Y, GATE.z + 2.4, 0, 1],
  ['gable-lamp', -19.4, Y, 27.6, 0, 0],
  ['gable-lamp', 20.4, Y, 28.6, 0, 1],
  ['gable-lamp', -50, Y, 20.4, 0, 0],
  ['gable-lamp', 12, ROOF, -3, 0, 0],
  ['gable-lamp', -44, ROOF, -3, 0, 1],
];
const THINGS: readonly Row[] = [
  ...dark.filter(besideGate),
  ...housesIn('lanes'),
  ...clearOf(chimneys, 'lanes'),
  // Rooms and washing over the lanes, and two stairs that lead to nobody's door.
  ['gable-bridge', -16.4, Y, 22.4, -14, 0],
  ['gable-bridge', 30.2, Y, 33.6, 10, 1],
  ['gable-line', -17.2, Y, 31, 8, 0],
  ['gable-line', 20.6, Y, 17, -6, 1],
  ['gable-line', -43.8, Y, 28.6, 10, 1],
  ['gable-line', 1.4, ROOF, -8, 6, 0],
  ['gable-steps', 20.2, Y, 9.2, 0],
  ['gable-steps', -42.2, Y, 7.8, 0],
  ['gable-plank', -33.5, ROOF, 26.5, 0],
  ['gable-weathercock', -36, ROOF, 9.4, 20],
  ['gable-weathercock', 30.6, ROOF, 18.4, -30],
  ['gable-roof-garden', -30.6, ROOF, 33, 0],
  ['gable-roof-garden', 26, ROOF, 18.6, 180],
  ['gable-washing', -33.6, ROOF, 15.6, 0],
  ['gable-stall', -4, ROOF, -5.4, 0, 0],
  ['gable-stall', 18.6, ROOF, -4.6, 0, 1],
  ['bit-crate', 0.6, Y, 11.6, 10, 0],
  ['bit-crate', 9.6, Y, 9.4, 40, 1],
  ['barrel', -22.6, Y, 12.4],
  ['bit-sack', 21.6, Y, 25.6, 0, 0],
  ['bench', -24.6, ROOF, 2, 0],
];

export const LANES: PlacePart = {
  id: 'lanes',
  box: boxOf('lanes'),
  shore: [['isle-crookgable-lanes', 0, 0, 0]],
  lamps: LAMPS,
  things: THINGS,
  land: landOf('lanes'),
  walls: edgesIn('lanes'),
  waters: [],
  terraces: terracesOf('lanes'),
  givesWay: true,
  blocking: {
    'gable-house': 0.96,
    'gable-slim': 0.96,
    'gable-stall': 0.9,
    'gable-roof-garden': 0.9,
  },
};
