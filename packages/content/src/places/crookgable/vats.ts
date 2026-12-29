import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, type Row, terracesOf } from './shape.ts';

/**
 * The Vats, where the smoke of Crookgable gets its colours. What is dyed here is cloth, by day.
 * At night it is smoke: purple to say that the Watch is out, red to say that it is not.
 */
const { sand: SAND, lawn: Y } = LEVEL;

const LAMPS: readonly Row[] = [
  ['gable-vat', -82, Y, -8, 0, 0],
  ['gable-vat', -70, Y, -7, 40, 1],
  ['gable-vat', -82, Y, -18.6, 80, 2],
  ['gable-vat', -70, Y, -19, 10, 0],
  ['gable-lamp', -93, Y, 5, 0, 0],
  ['gable-lamp', -68, Y, 24, 0, 1],
  ['gable-lamp', -70, Y, -29, 0, 1],
];
const THINGS: readonly Row[] = [
  ...housesIn('vats'),
  ['gable-bridge', -61, Y, 14.2, 10, 1],
  ['gable-washing', -80.4, Y, 6.6, 0],
  ['gable-washing', -63.4, Y, -13, 90],
  ['gable-washing', -94.4, Y, -13, 90],
  ['barrel', -79.4, Y, -23.6],
  ['barrel', -80.6, Y, -24.4, 40],
  ['bit-sack', -86.4, Y, -12, 0, 0],
  ['bit-crate', -69, Y, -23, 30, 1],
  ['net-rack', -88, Y, -30, 60],
  ['rowboat', -94.4, SAND, 16.6, 60, 0],
  ['gull', -84, Y, 27, 100],
];

export const VATS: PlacePart = {
  id: 'vats',
  box: boxOf('vats'),
  shore: [['isle-crookgable-vats', 0, 0, 0]],
  lamps: LAMPS,
  things: THINGS,
  afloat: [['rock', -104, -0.3, 6, 40, 3, 1.8]],
  land: landOf('vats'),
  walls: edgesIn('vats'),
  waters: [],
  terraces: terracesOf('vats'),
  givesWay: true,
  blocking: { 'gable-house': 0.96, 'gable-slim': 0.96, 'gable-vat': 0.92 },
};
