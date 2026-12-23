import type { LargePlaceData } from '../types.ts';
import { ARM } from './arm.ts';
import { FROSTSPIRE_AT } from './at.ts';
import { BOOT, BOOT_AT } from './boot.ts';
import { HAND } from './hand.ts';
import { RIBS } from './ribs.ts';
import { SHIN } from './shin.ts';

const [shrineX, shrineZ] = BOOT_AT(-10.4, 40.6);
const [coatsX, coatsZ] = BOOT_AT(-7.2, 27.6);

/**
 * Frostspire Reach (task 5.19): a titan who froze on his way up out of the
 * sea with a lantern in his hand. 320 by 200 m, in five parts from his boot to
 * his hand, each some metres higher than the last. Anybody may walk about the
 * Boot. The cold begins where the Shin Road does, and is worse from his arm on.
 */
export const FROSTSPIRE_REACH: LargePlaceData = {
  sea: {
    id: 'frostspire-reach',
    name: 'Frostspire Reach',
    note: 'A titan frozen on his way up. A town in his boot, and cold above it. For levels 95 to 135.',
    ...FROSTSPIRE_AT,
    radius: 190,
    half: [160, 100],
  },
  area: 'frostspire-reach',
  dock: {
    x: 138.4,
    z: 90,
    reach: 3,
    name: 'The Boot',
    sells: false,
    ferry: true,
    moorings: [
      { x: 133.6, z: 95, turn: 0, length: 6.3, beam: 2.4 },
      { x: 138.4, z: 104, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [shrineX + 1.6, shrineZ + 1.6],
    [shrineX + 2.8, shrineZ + 0.8],
    [shrineX + 0.6, shrineZ + 2.8],
    [shrineX + 3, shrineZ + 2.4],
  ],
  gearShop: {
    x: coatsX,
    z: coatsZ,
    reach: 2.2,
    name: 'Coats',
    sells: ['felted-coat', 'down-suit'],
  },
  parts: [BOOT, SHIN, RIBS, ARM, HAND],
};
