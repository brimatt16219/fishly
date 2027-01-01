import { CANDLEMOUTH } from './candlemouth.ts';
import { THE_DANGLES } from './dangles/index.ts';
import { OPEN_PALM } from './openPalm.ts';
import { OVERLOCK } from './overlock.ts';
import { PLUGHOLE } from './plughole.ts';
import type { PlaceData } from './types.ts';

/**
 * The smaller places of the sea, one file each (`<id>.ts`): where it lies,
 * what stands on it, its waters and its dock. A place is in the game once it
 * is in this list, and nothing else has to be told of it but its models
 * (`tools/models/place_<id>.py`, group `islet-<id>`), its fish and its people.
 *
 * Where each planned place goes is in `docs/build-plan.md`, section 8.
 */
export const SMALL_PLACES: readonly PlaceData[] = [
  OPEN_PALM,
  THE_DANGLES,
  CANDLEMOUTH,
  OVERLOCK,
  PLUGHOLE,
];
