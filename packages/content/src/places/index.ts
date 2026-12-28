import { BRUSHWORK_COVE } from './brushworkCove.ts';
import { CANDLEMOUTH } from './candlemouth.ts';
import { CINDERBLOOM_BEDS } from './cinderbloomBeds.ts';
import { COPPERWOOD_PLACE } from './copperwood.ts';
import { THE_DANGLES } from './dangles/index.ts';
import { DRIZZLE_END } from './drizzleEnd.ts';
import { DULLSTONE } from './dullstone.ts';
import { EBB_STREET } from './ebbStreet.ts';
import { EVERYBODYS_EVENING } from './everybodysEvening.ts';
import { FORT_PRETEND } from './fortPretend.ts';
import { GLASSWRACK } from './glasswrack.ts';
import { HALF_MADE_ISLAND } from './halfMadeIsland.ts';
import { HALF_PINT_YARD } from './halfPintYard.ts';
import { HUSH } from './hush.ts';
import { KETTLE_ROCK } from './kettleRock.ts';
import { KITEHOOK_BLUFF } from './kitehookBluff.ts';
import { LENDING_ROCKS } from './lendingRocks.ts';
import { LODESTONE_ROCK } from './lodestoneRock.ts';
import { LONG_LEGS } from './longLegs.ts';
import { LONG_WAY_DOWN_PLACE } from './longWayDown.ts';
import { MOON_BASIN } from './moonBasin.ts';
import { MOTHWICK_WOOD } from './mothwickWood.ts';
import { NINEPENNY_LINE_PLACE } from './ninepennyLine.ts';
import { OPEN_PALM } from './openPalm.ts';
import { OVERLOCK } from './overlock.ts';
import { OVERNIGHT_WOOD } from './overnightWood.ts';
import { PLUGHOLE } from './plughole.ts';
import { QUARTERHOLM } from './quarterholm.ts';
import { SEVEN_ALONE } from './sevenAlone.ts';
import { SKYGLASS_FLATS } from './skyglassFlats.ts';
import { SLAGWATER_CUT } from './slagwaterCut.ts';
import { SNUFFED_LIGHT } from './snuffedLight.ts';
import { STOPCLOCK_PLACE } from './stopclock.ts';
import { THE_LOWERING } from './theLowering.ts';
import { THE_TOE } from './theToe.ts';
import { THE_UNMOVED } from './theUnmoved.ts';
import { THE_UPBEAT } from './theUpbeat.ts';
import { TOADSTOOLS } from './toadstools.ts';
import { TOLL_ROCK } from './tollRock.ts';
import { TURNTURTLE } from './turnturtle.ts';
import type { PlaceData } from './types.ts';
import { UPTURNED_GLASS } from './upturnedGlass.ts';
import { WEIGHHOUSE_PLACE } from './weighhouse.ts';
import { WHISTLING_ARCHES } from './whistlingArches.ts';
import { WINDFALL_ORCHARD } from './windfallOrchard.ts';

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
  SKYGLASS_FLATS,
  WHISTLING_ARCHES,
  WINDFALL_ORCHARD,
  LONG_LEGS,
  MOTHWICK_WOOD,
  SLAGWATER_CUT,
  GLASSWRACK,
  CINDERBLOOM_BEDS,
  KITEHOOK_BLUFF,
  QUARTERHOLM,
  STOPCLOCK_PLACE,
  WEIGHHOUSE_PLACE,
  SEVEN_ALONE,
  TOADSTOOLS,
  THE_LOWERING,
  DULLSTONE,
  UPTURNED_GLASS,
  TURNTURTLE,
  THE_UPBEAT,
  HUSH,
  MOON_BASIN,
  TOLL_ROCK,
  THE_TOE,
  HALF_PINT_YARD,
  THE_DANGLES,
  EBB_STREET,
  THE_UNMOVED,
  CANDLEMOUTH,
  LONG_WAY_DOWN_PLACE,
  NINEPENNY_LINE_PLACE,
  OVERLOCK,
  OVERNIGHT_WOOD,
  PLUGHOLE,
  HALF_MADE_ISLAND,
  COPPERWOOD_PLACE,
  LODESTONE_ROCK,
  FORT_PRETEND,
  EVERYBODYS_EVENING,
  BRUSHWORK_COVE,
  LENDING_ROCKS,
];
