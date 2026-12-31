import { BRUSHWORK_COVE } from './brushworkCove.ts';
import { CANDLEMOUTH } from './candlemouth.ts';
import { THE_DANGLES } from './dangles/index.ts';
import { HUSH } from './hush.ts';
import { LENDING_ROCKS } from './lendingRocks.ts';
import { LODESTONE_ROCK } from './lodestoneRock.ts';
import { MOON_BASIN } from './moonBasin.ts';
import { OPEN_PALM } from './openPalm.ts';
import { OVERLOCK } from './overlock.ts';
import { PLUGHOLE } from './plughole.ts';
import { SKYGLASS_FLATS } from './skyglassFlats.ts';
import { THE_TOE } from './theToe.ts';
import { TOLL_ROCK } from './tollRock.ts';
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
  SKYGLASS_FLATS,
  HUSH,
  MOON_BASIN,
  TOLL_ROCK,
  THE_TOE,
  THE_DANGLES,
  CANDLEMOUTH,
  OVERLOCK,
  PLUGHOLE,
  LODESTONE_ROCK,
  BRUSHWORK_COVE,
  LENDING_ROCKS,
];
