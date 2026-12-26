import type { LargePlaceData } from '../types.ts';
import { DAYLIGHT_AT } from './at.ts';
import { CAMP } from './camp.ts';
import { HIGH_SHELF, LAKE_PART } from './lake.ts';
import { BAY, FERN_DEEP, PANS, STONES } from './wild.ts';

/**
 * Old Daylight (tasks 5.69.1 to 5.69.3): when the old world ended, its last light
 * ran down into a lake and lay there, and as far as it reaches it is still that
 * afternoon. 230 by 165 m in seven parts: the camp, the lake with the High Shelf
 * over it, Fern Deep, the stone wood, the Pans and the rim by the bay. What its
 * light and its beasts do is in `../../daylight.ts`.
 */
export const OLD_DAYLIGHT_PLACE: LargePlaceData = {
  sea: {
    id: 'old-daylight',
    name: 'Old Daylight',
    note: 'The last light of the old world, in a lake. Twelve come every evening to breathe on it.',
    ...DAYLIGHT_AT,
    radius: 130,
  },
  area: 'old-daylight',
  dock: {
    x: 0,
    z: 83.4,
    reach: 3,
    name: 'The Survey',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 90, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 96.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [-2.4, 68],
    [2, 70],
  ],
  parts: [CAMP, LAKE_PART, HIGH_SHELF, STONES, BAY, FERN_DEEP, PANS],
};
