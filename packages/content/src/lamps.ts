import type { LampRules } from './lampTypes.ts';
import { CLIFF, LAWN } from './maps/rows.ts';

/**
 * The thing to do on Lanternquay again and again: the lamplighter's round. Nine
 * old lamps stand about the island. Whoever takes the pole off the barrow
 * carries a flame from one to the next before it goes out; each lamp gives it
 * its breath back. A lamp burns for everybody for a while, and with all nine
 * alight fish bite sooner round the whole island.
 */
export const LAMP_ROUND: LampRules = {
  start: { x: 13.5, z: -3.1, reach: 1.9 },
  lamps: [
    { id: 'lane', name: 'on the market lane', x: 8.7, y: LAWN, z: -17.6, reach: 1.8 },
    { id: 'pond', name: 'by the pond', x: 0.9, y: LAWN, z: -13.4, reach: 1.8 },
    { id: 'bridge', name: 'over the footbridge', x: -27.9, y: LAWN, z: -0.4, reach: 1.8 },
    { id: 'wood', name: 'in the wood', x: -32.7, y: LAWN, z: -16.4, reach: 1.8 },
    { id: 'stumps', name: 'among the stumps', x: -23.6, y: LAWN, z: -36.4, reach: 1.8 },
    { id: 'beach', name: 'over the long beach', x: -5, y: LAWN, z: -45, reach: 1.8 },
    { id: 'corner', name: 'at the beach corner', x: 11.4, y: LAWN, z: -44.8, reach: 1.8 },
    { id: 'houses', name: 'by the last houses', x: 21.4, y: LAWN, z: -25, reach: 1.8 },
    { id: 'cliff', name: 'on the cliff', x: 35.4, y: CLIFF, z: 4.9, reach: 1.8 },
  ],
  tenth: {
    id: 'tenth',
    name: 'that nobody counts',
    x: -38.6,
    y: LAWN,
    z: -14.4,
    reach: 1.8,
    found: 'uncounted-lamp',
    coins: 40,
  },
  flame: 24,
  wetFlame: 17,
  burns: 600,
  area: 'lanternquay',
  wait: 0.88,
  pay: { coins: 90, xp: 70 },
  every: 20,
  swift: 75,
};
