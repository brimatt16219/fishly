import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { SANDS_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, type Row } from './shape.ts';

/**
 * The Diggings: a beach full of holes. Every map there is has its cross here, since
 * whoever drew the first one sold it eleven times.
 */
const { sand: SAND, lawn: Y } = LEVEL;

/** The camp, and the hole that is still being dug. */
export const DIGGER_CAMP = { x: 84, z: 11 } as const;
const LAMPS: readonly Row[] = [
  ...SANDS_SCENES.lamps,
  ['keel-digger-camp', DIGGER_CAMP.x, SAND, DIGGER_CAMP.z, -60],
  ['keel-lamp', 78.6, SAND, -12.6, 30, 0],
  ['keel-lamp', 64, SAND, 13.6, 200, 1],
];
const THINGS: readonly Row[] = [
  ...SANDS_SCENES.things,
  ['wreck-ribs', 60, SAND, -13, 12],
  ['keel-chest', 71, SAND, 9.6, 30, 1],
  ['keel-chest', 93.6, SAND, -2.6, -40, 0],
  ['keel-chest', 58.4, SAND, 17.4, 110, 2],
  ['keel-dig-board', 72.4, SAND, -3.8, 20, 0],
  ['keel-dig-board', 67.6, SAND, 5.8, 60, 0],
  ['keel-dig-board', 91.8, SAND, -5.4, -20, 0],
  ['keel-dig-board', 90, SAND, 20, 30, 1],
  ['keel-dig-board', 75, SAND, 18.4, 50, 0],
  ['compromise-cannon', 54.6, SAND, 2.4, 140, 1],
];

export const SANDS: PlacePart = {
  id: 'sands',
  box: boxOf('sands'),
  shore: [['isle-hollowkeel-sands', 0, 0, 0]],
  lamps: LAMPS,
  things: [...THINGS, ...grown('sands', [...LAMPS, ...THINGS], { moor: 22, sand: 30, seed: 5136 })],
  land: landOf('sands'),
  waters: [],
  terraces: [{ y: Y, outline: landOf('sands')['sands-moor'] ?? [] }],
  givesWay: true,
  blocking: { 'keel-chest': 0.9, 'keel-dig-board': 0.8, 'keel-digger-camp': 0.8 },
};
