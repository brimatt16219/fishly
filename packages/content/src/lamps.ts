import type { LampRules } from './lampTypes.ts';
import { at } from './maps/quayPlaces.ts';
import { CLIFF, LAWN } from './maps/rows.ts';

/**
 * The thing to do on Lanternquay again and again: the lamplighter's round. Nine
 * old lamps stand about the island. Whoever takes the pole off the barrow
 * carries a flame from one to the next before it goes out; each lamp gives it
 * its breath back. A lamp burns for everybody for a while, and with all nine
 * alight fish bite sooner round the whole island.
 */
export const LAMP_ROUND: LampRules = {
  start: { ...at.barrow(-0.6, 1), reach: 1.9 },
  lamps: [
    { id: 'lane', name: 'on the market street', x: 3.9, y: LAWN, z: -6.2, reach: 1.8 },
    { id: 'pond', name: 'by the pond', x: -22.8, y: LAWN, z: -6.2, reach: 1.8 },
    { id: 'bridge', name: 'over the footbridge', x: -34.4, y: LAWN, z: 22.4, reach: 1.8 },
    { id: 'wood', name: 'in the wood', x: -43.2, y: LAWN, z: -12.4, reach: 1.8 },
    { id: 'stumps', name: 'among the stumps', x: -24.8, y: LAWN, z: -29, reach: 1.8 },
    { id: 'beach', name: 'over the long beach', ...at.beach(-5, -45), y: LAWN, reach: 1.8 },
    { id: 'corner', name: 'at the beach corner', ...at.beach(11.4, -44.8), y: LAWN, reach: 1.8 },
    { id: 'houses', name: 'by the last houses', x: 22.8, y: LAWN, z: -15.4, reach: 1.8 },
    { id: 'cliff', name: 'on the cliff', ...at.lighthouse(-1.6, 5.9), y: CLIFF, reach: 1.8 },
  ],
  tenth: {
    id: 'tenth',
    name: 'that nobody counts',
    x: -49,
    y: LAWN,
    z: -14,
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
