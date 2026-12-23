import { LONG_LEGS } from './longLegs.ts';
import { MOTHWICK_WOOD } from './mothwickWood.ts';
import type { PlaceData } from './types.ts';
import { WINDFALL_ORCHARD } from './windfallOrchard.ts';

/**
 * The smaller places of the sea, one file each (`<id>.ts`): where it lies,
 * what stands on it, its waters and its dock. A place is in the game once it
 * is in this list, and nothing else has to be told of it but its models
 * (`tools/models/place_<id>.py`, group `islet-<id>`), its fish and its people.
 *
 * Where each planned place goes is in `docs/build-plan.md`, section 8.
 */
export const SMALL_PLACES: readonly PlaceData[] = [WINDFALL_ORCHARD, LONG_LEGS, MOTHWICK_WOOD];
