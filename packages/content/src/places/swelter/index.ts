import { SWELTER_RAIN } from '../../swelterRain.ts';
import type { LargePlaceData } from '../types.ts';
import { COURT } from './asking.ts';
import { SWELTER_AT } from './at.ts';
import { DRY_YARD } from './dry.ts';
import { HUFF, WAKES_AT } from './huff.ts';
import { PITCHERS } from './jugs.ts';
import { NIGHT_BED } from './night.ts';
import { TANGLE } from './tangle.ts';
import { TOWN } from './town.ts';

/**
 * Swelter (task 5.66.1): a dry island whose people built a temple to ask for
 * rain, and asked too well. 230 by 215 m in seven parts: the town under its leaf,
 * the Tangle, the Pitchers, the Asking, the Night Bed, the Huff behind it and the Dry Yard. The rain
 * goes by the clock (`../../swelterRain.ts`).
 */
export const SWELTER_PLACE: LargePlaceData = {
  sea: {
    id: 'swelter',
    name: 'Swelter',
    note: 'They asked for rain. A town under one leaf, and a river for any rod.',
    ...SWELTER_AT,
    radius: 130,
    sky: { reach: 20, rains: SWELTER_RAIN },
  },
  area: 'swelter',
  dock: {
    x: -8,
    z: 112.2,
    reach: 3,
    name: 'Under the Leaf',
    sells: false,
    ferry: true,
    moorings: [
      { x: -12.8, z: 118.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: -8, z: 126, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  // A sigh from the trees of the Huff puts one down on the grass of the Night Bed.
  wakes: WAKES_AT,
  parts: [TOWN, TANGLE, PITCHERS, COURT, NIGHT_BED, DRY_YARD, HUFF],
};
