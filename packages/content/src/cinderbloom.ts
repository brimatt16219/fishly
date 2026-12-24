import type { BedRules } from './emberTypes.ts';
import { CINDERBLOOM_AT, OWN_BED_AT } from './places/cinderbloomBeds.ts';

/**
 * The bed at Cinderbloom Beds that is each player's own. A fish in the bag
 * gives a loose scale, and keeps swimming in the bag none the worse. How rare
 * the fish is decides which flower the scale grows into, and the flower which
 * fish comes to the pool: that one, for certain, once. Then the bed is free.
 *
 * It grows by the real clock, whether anybody is there or not, and a flower
 * waits for its player for ever. Nothing makes it grow faster. The petals take
 * the colours of the fish the scale was from. The room keeps it (`room/Bed.ts`).
 */
export const BEDS: BedRules = {
  spot: {
    x: CINDERBLOOM_AT.x + OWN_BED_AT.x,
    y: OWN_BED_AT.y,
    z: CINDERBLOOM_AT.z + OWN_BED_AT.z,
    turn: 45,
    reach: 2.4,
  },
  area: 'ember-isles',
  habitat: 'bed-pool',
  quest: 'room-for-one-more',
  shut: 'The bed is full of cold clinker. Fennimore Tilth knows what to do about that.',
  flowers: [
    {
      id: 'sootpoppy',
      name: 'Sootpoppy',
      scales: ['common', 'uncommon'],
      hours: 1.5,
      habitat: 'sootpoppy-pool',
    },
    { id: 'wickbell', name: 'Wickbell', scales: ['rare'], hours: 4, habitat: 'wickbell-pool' },
    {
      id: 'cinderposy',
      name: 'Cinderposy',
      scales: ['epic'],
      hours: 8,
      habitat: 'cinderposy-pool',
    },
    {
      id: 'kindlecrown',
      name: 'Kindlecrown',
      scales: ['legendary', 'mythic', 'exotic', 'prismatic', 'secret', 'divine'],
      hours: 16,
      habitat: 'kindlecrown-pool',
    },
  ],
};
