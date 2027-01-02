import type { FishSpecies } from '../types.ts';
import { BELLOWS_FISH } from './bellows.ts';
import { BRUSHWORK_FISH } from './brushworkCove.ts';
import { BURNISHAW_FISH } from './burnishaw.ts';
import { CANDLEMOUTH_FISH } from './candlemouth.ts';
import { CINDERBLOOM_BEDS_FISH } from './cinderbloomBeds.ts';
import { CLOAKROOM_FISH } from './cloakroom.ts';
import { COPPERWOOD_FISH } from './copperwood.ts';
import { CORAL_STEPS_FISH } from './coralSteps.ts';
import { CROOKGABLE_FISH } from './crookgable.ts';
import { DANGLES_FISH } from './dangles.ts';
import { DAWDLER_FISH } from './dawdler.ts';
import { DRIZZLE_END_FISH } from './drizzleEnd.ts';
import { DULLSTONE_FISH } from './dullstone.ts';
import { DUSKQUILL_FISH } from './duskquill.ts';
import { EBB_STREET_FISH } from './ebbStreet.ts';
import { EMBERJAW_CALDERA_FISH } from './emberjawCaldera.ts';
import { EMBERJAW_WITHIN_FISH } from './emberjawWithin.ts';
import { ENOUGH_FISH } from './enough.ts';
import { EVENING_FISH } from './everybodysEvening.ts';
import { FESTIVAL_FISH } from './festivals.ts';
import { FLEETING_FISH } from './fleeting.ts';
import { FORT_FISH } from './fortPretend.ts';
import { FROSTSPIRE_REACH_FISH } from './frostspireReach.ts';
import { GLASSWRACK_FISH } from './glasswrack.ts';
import { GLOWERING_FISH } from './glowering.ts';
import { GODSDEEP_FISH } from './godsdeep.ts';
import { GRACEFALL_FISH } from './gracefall.ts';
import { GREAT_FISH } from './greatFish.ts';
import { HALF_MADE_FISH } from './halfMadeIsland.ts';
import { HALF_PINT_FISH } from './halfPint.ts';
import { HALF_PINT_LOWER_FISH } from './halfPintLower.ts';
import { HALF_PINT_UPPER_FISH } from './halfPintUpper.ts';
import { HIGHLORN_FISH } from './highlorn.ts';
import { HOLLOWKEEL_FISH } from './hollowkeel.ts';
import { KETTLE_ROCK_FISH } from './kettleRock.ts';
import { KITEHOOK_BLUFF_FISH } from './kitehookBluff.ts';
import { DRIFT_FISH } from './lanternDrift.ts';
import { LANTERNQUAY_FISH } from './lanternquay.ts';
import { LASHINGS_FISH } from './lashings.ts';
import { LASHINGS_BELOW_FISH } from './lashingsBelow.ts';
import { LATE_GIANTS } from './lateGiants.ts';
import { LATE_FISH } from './lateIsles.ts';
import { LENDING_FISH } from './lendingRocks.ts';
import { LODESTONE_FISH } from './lodestoneRock.ts';
import { LONG_LEGS_FISH } from './longLegs.ts';
import { LONG_WAY_DOWN_FISH } from './longWayDown.ts';
import { LONGWHILE_FISH } from './longwhile.ts';
import { LOW_HARBOUR_FISH } from './lowHarbour.ts';
import { LOW_HOLD_FISH } from './lowHold.ts';
import { MISTMERE_FEN_FISH } from './mistmereFen.ts';
import { MISTMERE_WITHIN_FISH } from './mistmereWithin.ts';
import { MOTHWICK_WOOD_FISH } from './mothwickWood.ts';
import { NINEPENNY_LINE_FISH } from './ninepennyLine.ts';
import { NODAWAY_FISH } from './nodaway.ts';
import { OFF_THE_TOP_FISH } from './offTheTop.ts';
import { OLD_DAYLIGHT_FISH } from './oldDaylight.ts';
import { OLD_ISLANDS_FISH } from './oldIslands.ts';
import { ONCE_FISH } from './once.ts';
import { ONE_ROOT_FISH } from './oneRoot.ts';
import { OPEN_PALM_FISH } from './openPalm.ts';
import { OPEN_SEA_FISH } from './openSea.ts';
import { OVERLOCK_FISH } from './overlock.ts';
import { WOOD_FISH } from './overnightWood.ts';
import { OWLIGHT_FISH } from './owlight.ts';
import { PAINTBOX_FISH } from './paintbox.ts';
import { PLUGHOLE_FISH } from './plughole.ts';
import { POD_FISH } from './pod.ts';
import { POT_LUCK_FISH } from './potLuck.ts';
import { QUARTERHOLM_FISH } from './quarterholm.ts';
import { RAFTMARKET_FISH } from './raftmarket.ts';
import { REHEARSAL_FISH } from './rehearsal.ts';
import { ROOM_BELOW_FISH } from './roomBelow.ts';
import { ROSEWATER_FISH } from './rosewater.ts';
import { SCULLERY_FISH } from './scullery.ts';
import { SEA_ANIMAL_FISH } from './seaAnimals.ts';
import { SEVEN_ALONE_FISH } from './sevenAlone.ts';
import { SIMMERDOWN_FISH } from './simmerdown.ts';
import { SKYGLASS_FLATS_FISH } from './skyglassFlats.ts';
import { SLAGWATER_CUT_FISH } from './slagwaterCut.ts';
import { RESTS_FISH } from './smallRests.ts';
import { SNUFFED_LIGHT_FISH } from './snuffedLight.ts';
import { STOPCLOCK_FISH } from './stopclock.ts';
import { STORMCROWN_FISH } from './stormcrown.ts';
import { STORMCROWN_BASIN_FISH } from './stormcrownBasins.ts';
import { STRAY_FISH } from './strays.ts';
import { SUNKEN_CHOIR_FISH } from './sunkenChoir.ts';
import { SWALLOW_FISH } from './swallow.ts';
import { SWELTER_FISH } from './swelter.ts';
import { SWELTER_BASIN_FISH } from './swelterBasin.ts';
import { SWELTER_CAVE_FISH } from './swelterCave.ts';
import { SWELTER_HUFF_FISH } from './swelterHuff.ts';
import { UNMOVED_FISH } from './theUnmoved.ts';
import { UPBEAT_FISH } from './theUpbeat.ts';
import { THUNDERHEARTH_FISH } from './thunderhearth.ts';
import { TIDY_FLAT_FISH } from './tidyFlat.ts';
import { TOADSTOOLS_FISH } from './toadstools.ts';
import { UNDERSOLD_FISH } from './undersold.ts';
import { UNLANDED_FISH } from './unlanded.ts';
import { UNPAID_BILL_FISH } from './unpaidBill.ts';
import { FLEET_FISH } from './uprightFleet.ts';
import { UPTURNED_GLASS_FISH, WILD_STREAM_FISH } from './upturnedGlass.ts';
import { WAYFARER_FISH } from './wayfarers.ts';
import { WEIGHHOUSE_FISH } from './weighhouse.ts';
import { WHISTLING_ARCHES_FISH } from './whistlingArches.ts';
import { WINDFALL_ORCHARD_FISH } from './windfallOrchard.ts';

/** Every species, area by area. A new area adds its list here. */
export const FISH: readonly FishSpecies[] = [
  ...LANTERNQUAY_FISH,
  ...CORAL_STEPS_FISH,
  ...OLD_ISLANDS_FISH,
  ...MISTMERE_FEN_FISH,
  ...EMBERJAW_CALDERA_FISH,
  ...FROSTSPIRE_REACH_FISH,
  ...SWELTER_FISH,
  ...OLD_DAYLIGHT_FISH,
  ...DANGLES_FISH,
  ...STORMCROWN_FISH,
  ...STORMCROWN_BASIN_FISH,
  ...SUNKEN_CHOIR_FISH,
  ...GODSDEEP_FISH,
  ...PAINTBOX_FISH,
  ...SWELTER_BASIN_FISH,
  ...SWELTER_HUFF_FISH,
  ...SWELTER_CAVE_FISH,
  ...ROOM_BELOW_FISH,
  ...SCULLERY_FISH,
  ...MISTMERE_WITHIN_FISH,
  ...EMBERJAW_WITHIN_FISH,
  ...LOW_HARBOUR_FISH,
  ...UNDERSOLD_FISH,
  ...SWALLOW_FISH,
  ...HALF_PINT_FISH,
  ...UNLANDED_FISH,
  ...HALF_PINT_UPPER_FISH,
  ...HALF_PINT_LOWER_FISH,
  ...ONE_ROOT_FISH,
  ...OPEN_SEA_FISH,
  ...POT_LUCK_FISH,
  ...OFF_THE_TOP_FISH,
  ...WINDFALL_ORCHARD_FISH,
  ...LONG_LEGS_FISH,
  ...MOTHWICK_WOOD_FISH,
  ...SEVEN_ALONE_FISH,
  ...TOADSTOOLS_FISH,
  ...RESTS_FISH,
  ...DULLSTONE_FISH,
  ...CANDLEMOUTH_FISH,
  ...LONG_WAY_DOWN_FISH,
  ...NINEPENNY_LINE_FISH,
  ...OVERLOCK_FISH,
  ...UPTURNED_GLASS_FISH,
  ...EBB_STREET_FISH,
  ...UNMOVED_FISH,
  ...COPPERWOOD_FISH,
  ...LODESTONE_FISH,
  ...FORT_FISH,
  ...EVENING_FISH,
  ...UPBEAT_FISH,
  ...BRUSHWORK_FISH,
  ...WOOD_FISH,
  ...FLEETING_FISH,
  ...WILD_STREAM_FISH,
  ...CLOAKROOM_FISH,
  ...TIDY_FLAT_FISH,
  ...LATE_FISH,
  ...HALF_MADE_FISH,
  ...DRIFT_FISH,
  ...ENOUGH_FISH,
  ...LENDING_FISH,
  ...PLUGHOLE_FISH,
  ...REHEARSAL_FISH,
  ...FLEET_FISH,
  ...QUARTERHOLM_FISH,
  ...LASHINGS_FISH,
  ...LASHINGS_BELOW_FISH,
  ...UNPAID_BILL_FISH,
  ...WHISTLING_ARCHES_FISH,
  ...DAWDLER_FISH,
  ...DRIZZLE_END_FISH,
  ...KETTLE_ROCK_FISH,
  ...SIMMERDOWN_FISH,
  ...SNUFFED_LIGHT_FISH,
  ...HOLLOWKEEL_FISH,
  ...CROOKGABLE_FISH,
  ...OWLIGHT_FISH,
  ...ROSEWATER_FISH,
  ...BURNISHAW_FISH,
  ...HIGHLORN_FISH,
  ...GRACEFALL_FISH,
  ...LONGWHILE_FISH,
  ...THUNDERHEARTH_FISH,
  ...GLOWERING_FISH,
  ...DUSKQUILL_FISH,
  ...NODAWAY_FISH,
  ...OPEN_PALM_FISH,
  ...SKYGLASS_FLATS_FISH,
  ...LOW_HOLD_FISH,
  ...SLAGWATER_CUT_FISH,
  ...BELLOWS_FISH,
  ...GLASSWRACK_FISH,
  ...CINDERBLOOM_BEDS_FISH,
  ...KITEHOOK_BLUFF_FISH,
  ...STOPCLOCK_FISH,
  ...WEIGHHOUSE_FISH,
  ...RAFTMARKET_FISH,
  ...GREAT_FISH,
  ...WAYFARER_FISH,
  ...STRAY_FISH,
  ...POD_FISH,
  ...ONCE_FISH,
  ...SEA_ANIMAL_FISH,
  ...LATE_GIANTS,
  ...FESTIVAL_FISH,
];
