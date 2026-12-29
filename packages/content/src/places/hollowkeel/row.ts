import { DECK } from '../../maps/rows.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { ROW_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, type Row } from './shape.ts';

/**
 * Flotsam Row, where whoever is alive here lives: longboats keel up on stone feet, a
 * shop under a sail, and an undertaker who sells coffins with oars. The one landing of
 * the island is on its beach.
 */
const { sand: SAND, lawn: Y } = LEVEL;

export const SHOP_AT = { x: -73.4, z: 38.6, turn: 62 } as const;

const LAMPS: readonly Row[] = [
  ...ROW_SCENES.lamps,
  ['lantern-post', -33.4, DECK, 67.2],
  ['lantern-post', -25.4, DECK, 64.6],
  ['keel-house', SHOP_AT.x, Y, SHOP_AT.z, SHOP_AT.turn, 2],
  ['keel-house', -59, Y, 53.4, -152, 0],
  ['keel-house', -73.6, Y, 55, 70, 1],
  ['keel-house', -67, Y, 71.4, 110, 0],
  ['keel-lamp', -53.2, Y, 33.6, 0, 1],
  ['keel-lamp', -63.6, Y, 45, 200, 0],
  ['keel-lamp', -60.4, Y, 63.2, 40, 0],
  ['keel-lamp', -43.4, SAND, 71.4, 180, 1],
];
const THINGS: readonly Row[] = [
  ...ROW_SCENES.things,
  ['landing-bell', -41, SAND, 62.4, 60],
  ['keel-washing', -78.6, Y, 45.8, 40],
  ['keel-coffin-boat', -45.6, SAND, 77.4, 30, 0],
  ['keel-coffin-boat', -48.4, SAND, 80.6, 60, 0],
  ['keel-coffin-boat', -55.2, Y, 57.4, 28, 1],
  ['bit-crate', -69.6, Y, 34.4, 20, 1],
  // Dabney's, for whoever tries something on.
  ['bit-mirror', SHOP_AT.x + 5.4, Y, SHOP_AT.z - 2.1, SHOP_AT.turn],
  ['barrel', -69.4, Y, 43.8, 0],
  ['barrel', -68.6, Y, 42.6, 50],
  ['bit-sack', -56.4, Y, 50.4, 0, 0],
  ['bench', -55.4, Y, 40.6, 210],
  ['bit-signpost', -45.4, SAND, 58.4, 60, 0],
  ['net-rack', -41.6, SAND, 41, 80],
  ['net-rack', -43, SAND, 75.4, 10],
  ['crab-trap', -43.4, SAND, 47.6, 30],
  ['crab-trap', -42.6, SAND, 49, 70],
  ['rowboat', -58, SAND, 83.8, 74, 0],
  ['gull', -44, SAND, 52.8, 60],
  ['gull', -35, SAND, 72, 160],
];

export const ROW: PlacePart = {
  id: 'row',
  box: boxOf('row'),
  shore: [['isle-hollowkeel-row', 0, 0, 0]],
  // The jetty runs out from the beach to the east, into the cove.
  walkways: [
    ['dock-straight', -36, 0, 66, 90],
    ['dock-straight', -33, 0, 66, 90],
    ['dock-straight', -30, 0, 66, 90],
    ['dock-end', -26.7, 0, 66, 90],
  ],
  lamps: LAMPS,
  things: [...THINGS, ...grown('row', [...LAMPS, ...THINGS], { moor: 58, sand: 34, seed: 5132 })],
  afloat: [
    ['buoy', -16, 0, 80],
    ['rock', -98, -0.3, 62, 40, 3, 1.9],
  ],
  land: landOf('row'),
  waters: [],
  terraces: [{ y: Y, outline: landOf('row')['row-moor'] ?? [] }],
  givesWay: true,
  blocking: { 'keel-house': 0.96, 'keel-coffin-boat': 0.9, 'keel-washing': 0.9 },
};
