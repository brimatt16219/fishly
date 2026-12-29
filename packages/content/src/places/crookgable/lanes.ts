import type { PlacePart } from '../types.ts';
import { LEVEL, SPOTS } from './at.ts';
import { boxOf, edgesIn, houses, landOf, type Row, rowsIn, terracesOf } from './shape.ts';

/**
 * Elbow Lanes, the lowest streets, and the Long Roof over them. The market's door is at a blind
 * end, in the middle of everything, and everybody in town will tell you that there is no door.
 */
const { lawn: Y, upper: ROOF } = LEVEL;
const { fronts, chimneys } = rowsIn('lanes');
const GATE = SPOTS.market;

const LAMPS: readonly Row[] = [
  // The front that the market is behind has no window and one lamp.
  ...fronts.filter(([, x]) => Math.abs(x - GATE.x) > 4),
  ['gable-gate', GATE.x, Y, GATE.z, 0],
  ['gable-lamp', GATE.x + 3.4, Y, GATE.z + 2.4, 0, 1],
  ['gable-lamp', -19.6, Y, 24, 0, 0],
  ['gable-lamp', 20.4, Y, 28.6, 0, 1],
  ['gable-lamp', -50, Y, 20.4, 0, 0],
  ['gable-lamp', 12, ROOF, -3, 0, 0],
  ['gable-lamp', -44, ROOF, -3, 0, 1],
];
const THINGS: readonly Row[] = [
  ...houses(Y, 19.4, [-8.8, 10.6, 17.8]),
  ...houses(Y, 31, [-22.6, -9.4, -2.2, 6.6, 13.8, 21, 28.2, 35.4]),
  ...houses(Y, 14.6, [-46.4]),
  ...houses(Y, 26, [-46.4]),
  ...chimneys,
  ['gable-plank', -33.5, ROOF, 26.5, 0],
  ['gable-weathercock', -36, ROOF, 9.4, 20],
  ['gable-weathercock', 30.6, ROOF, 18.4, -30],
  ['gable-roof-garden', -30.6, ROOF, 33, 0],
  ['gable-roof-garden', 26, ROOF, 18.6, 180],
  ['gable-washing', -33.6, ROOF, 15.6, 0],
  ['gable-washing', -52, Y, 21, 90],
  ['gable-stall', -4, ROOF, -5.4, 0, 0],
  ['gable-stall', 18.6, ROOF, -4.6, 0, 1],
  ['bit-crate', -1.4, Y, 11.4, 10, 0],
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
  blocking: { 'gable-house': 0.96, 'gable-stall': 0.9, 'gable-roof-garden': 0.9 },
};
