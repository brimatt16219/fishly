import { DRIZZLE_END } from './drizzleEnd.ts';
import { KETTLE_ROCK } from './kettleRock.ts';
import { OPEN_PALM } from './openPalm.ts';
import { SNUFFED_LIGHT } from './snuffedLight.ts';
import { STOPCLOCK_PLACE } from './stopclock.ts';
import type { PlaceData } from './types.ts';
import { WEIGHHOUSE_PLACE } from './weighhouse.ts';
import { WHISTLING_ARCHES } from './whistlingArches.ts';

/**
 * The smaller places of the sea, one file each (`<id>.ts`): where it lies,
 * what stands on it, its waters and its dock. A place is in the game once it
 * is in this list, and nothing else has to be told of it but its models
 * (`tools/models/place_<id>.py`, group `islet-<id>`), its fish and its people.
 *
 * Where each planned place goes is in `docs/build-plan.md`, section 8.
 */
export const SMALL_PLACES: readonly PlaceData[] = [
  DRIZZLE_END,
  KETTLE_ROCK,
  SNUFFED_LIGHT,
  OPEN_PALM,
  WHISTLING_ARCHES,
  STOPCLOCK_PLACE,
  WEIGHHOUSE_PLACE,
];
