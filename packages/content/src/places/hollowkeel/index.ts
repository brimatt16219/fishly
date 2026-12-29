import type { LargePlaceData } from '../types.ts';
import { HOLLOWKEEL_AT } from './at.ts';
import { BAR } from './bar.ts';
import { DRIZZLE } from './drizzle.ts';
import { GRAVEYARD } from './graves.ts';
import { LIGHT } from './light.ts';
import { ROW } from './row.ts';
import { SANDS } from './sands.ts';
import { SHIP } from './ship.ts';

/**
 * Hollowkeel (task 5.133), the shipwreck coast and the first of the thirteen big islands:
 * Brokenback Reef, the Snuffed Light, Drizzle End and Gullwing Bar grown together round a
 * cove, with a galleon as large as a hill broken in two across the middle. Those four are
 * its districts (`../../districts.ts`). It is where the drowned of these waters have
 * unfinished business: Lashings has the pirates who lived.
 */
export const HOLLOWKEEL: LargePlaceData = {
  sea: {
    id: 'hollowkeel',
    name: 'Hollowkeel',
    note: 'A galleon broken in two, and a crew that has not noticed it drowned.',
    ...HOLLOWKEEL_AT,
    radius: 112,
  },
  area: 'near-isles',
  dock: {
    x: -39.4,
    z: 66,
    reach: 3,
    name: 'Flotsam Row',
    sells: false,
    ferry: true,
    moorings: [
      { x: -31, z: 69.6, turn: 90, length: 6.3, beam: 2.4 },
      { x: -21, z: 66, turn: 0, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [-45, 63],
    [-46, 68],
  ],
  parts: [ROW, SHIP, BAR, DRIZZLE, SANDS, GRAVEYARD, LIGHT],
};
