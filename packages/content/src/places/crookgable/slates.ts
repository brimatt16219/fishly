import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { clearOf, housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, line, type Row, rowsIn, SHAPE, terracesOf } from './shape.ts';

/**
 * The Slates, where the streets are roofs: a cistern that holds rain and whoever came down with
 * it, and a slater who mends what people walk through at night.
 */
const { upper: LOW, slates: Y } = LEVEL;
const { lit, dark, chimneys } = rowsIn('slates');
export const CISTERN = { x: -38, z: -37, y: SHAPE.cistern.y } as const;

/** Corvin Slatter's boards, for whoever looks up. */
export const ROOF_STALL = { x: 14.6, z: -26.6 } as const;

/** The skylight with five keyholes (`offerings.ts`). */
export const SKYLIGHT = { x: -18.4, y: Y, z: -34 } as const;

const LAMPS: readonly Row[] = [
  ...lit,
  ['gable-lamp', 18.4, LOW, -10.4, 0, 1],
  ['gable-lamp', -20, LOW, -13, 0, 0],
  ['gable-lamp', 43, LOW, -30, 0, 0],
  ['gable-lamp', 0, Y, -30, 0, 1],
  ['gable-lamp', -30, Y, -28, 0, 0],
  ['gable-lamp', 33, Y, -40, 0, 1],
];
const THINGS: readonly Row[] = [
  ...dark,
  ...housesIn('slates'),
  ...clearOf(chimneys, 'slates').filter(
    ([, x, , z]) => Math.hypot(x - CISTERN.x, z - CISTERN.z) > 6,
  ),
  ['gable-cistern', CISTERN.x, Y, CISTERN.z, 0],
  ['gable-slates', -14, Y, -26, 20],
  ['gable-slates', 18.6, Y, -25.6, -20],
  ['gable-stall', ROOF_STALL.x, Y, ROOF_STALL.z, 0, 1],
  ['gable-skylight', SKYLIGHT.x, Y, SKYLIGHT.z, 0],
  ['gable-weathercock', -5.4, Y, -9, 40],
  ['gable-weathercock', 14.6, LEVEL.crown, -36, 0],
  ['gable-washing', -7.6, Y, -14, 0],
  ['gable-roof-garden', -43.6, Y, -28, 90],
  ['bench', 8, Y, -29.4, 0],
  ['bit-crate', -10.6, Y, -23, 20, 1],
];

export const SLATES: PlacePart = {
  id: 'slates',
  box: boxOf('slates'),
  shore: [['isle-crookgable-slates', 0, 0, 0]],
  lamps: LAMPS,
  things: THINGS,
  land: landOf('slates'),
  walls: edgesIn('slates'),
  waters: [],
  pools: [{ habitat: 'roof-cistern', y: CISTERN.y, outline: line(SHAPE.cistern.outline) }],
  terraces: terracesOf('slates'),
  givesWay: true,
  blocking: {
    'gable-house': 0.96,
    'gable-slim': 0.96,
    'gable-roof-garden': 0.9,
    'gable-skylight': 0.95,
    'gable-slates': 0.8,
    'gable-stall': 0.9,
  },
};
