import { BELLOWS_HATCH } from './bellows.ts';
import { CALDERA_HIDDEN, CALDERA_TITLES } from './calderaQuests.ts';
import { CAVE_HIDDEN } from './caves.ts';
import { CHOIR_ERRAND_TITLES } from './choirErrands.ts';
import { CHOIR_HIDDEN } from './choirFolk.ts';
import { CHOIR_TITLES } from './choirTale.ts';
import { CLAMORNE_TITLES } from './clamorneGear.ts';
import { PUNT_HIDDEN, PUNT_TITLES } from './danglesPunts.ts';
import { DANGLES_HIDDEN, DANGLES_TITLES } from './danglesTale.ts';
import { DAYLIGHT } from './daylight.ts';
import { DAYLIGHT_HIDDEN, DAYLIGHT_TITLES } from './daylightTale.ts';
import { placeNamed } from './districts.ts';
import { DRIFT_HIDDEN, DRIFT_TITLES } from './drift.ts';
import { FAR_TOWN_TITLES } from './farTownErrands.ts';
import { FIRST_TITLES } from './firsts.ts';
import { FROST_TITLES } from './frostGear.ts';
import { FROST_HIDDEN, FROST_PLACE_TITLES } from './frostQuests.ts';
import { GODSDEEP_ERRAND_TITLES } from './godsdeepErrands.ts';
import { GODSDEEP_HIDDEN } from './godsdeepFolk.ts';
import { GODSDEEP_TITLES } from './godsdeepTale.ts';
import { HALF_MADE_HIDDEN, HALF_MADE_TITLES } from './halfMadeFolk.ts';
import { HALF_PINT_HIDDEN, HALF_PINT_TITLES } from './halfPintFolk.ts';
import { HALF_PINT_LOWER_HIDDEN, HALF_PINT_LOWER_TITLES } from './halfPintLowerFolk.ts';
import { HALF_PINT_UPPER_HIDDEN, HALF_PINT_UPPER_TITLES } from './halfPintUpperFolk.ts';
import { HUNT_TITLES } from './huntGear.ts';
import { CANDLE_HIDDEN } from './insides/candleFolk.ts';
import { CARRIED_HIDDEN, CARRIED_TITLES } from './insides/carriedFolk.ts';
import { CLOAKROOM_HIDDEN } from './insides/cloakroomFolk.ts';
import { CORAL_HIDDEN, CORAL_TITLES } from './insides/coralTale.ts';
import { CITY_HIDDEN } from './insides/crookgableTale.ts';
import { EAR_HIDDEN, EAR_TITLES } from './insides/emberTale.ts';
import { FEN_WITHIN_HIDDEN, FEN_WITHIN_TITLES } from './insides/fenTale.ts';
import { GEODE_HIDDEN } from './insides/geodeFolk.ts';
import { KEEL_HIDDEN } from './insides/hollowkeelTale.ts';
import { inRoom } from './insides/index.ts';
import { LASH_HIDDEN, LASH_TITLES } from './insides/lashTale.ts';
import { QUAY_HIDDEN, QUAY_TITLES } from './insides/quayTale.ts';
import { WINTER_HIDDEN } from './insides/restOfWinterFolk.ts';
import { flatHidden } from './insides/tidyFlat.ts';
import { UNDERSOLD_HIDDEN, UNDERSOLD_TITLES } from './insides/undersoldTale.ts';
import { UNLANDED_HIDDEN, UNLANDED_TITLES } from './insides/unlandedTale.ts';
import { CRUST_HIDDEN } from './insides/upperCrustFolk.ts';
import { LATE_HIDDEN, LATE_TITLES } from './lateFolk.ts';
import { LEVEL_TITLES } from './levelTitles.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { NOTICING_TITLES } from './noticingQuests.ts';
import { DOORMAN_TITLES } from './nuisance.ts';
import { ORROWEN_TITLES } from './orrowenGear.ts';
import { BELLOWS_HIDDEN } from './places/bellowsFolk.ts';
import { BRUSHWORK_HIDDEN } from './places/brushworkFolk.ts';
import { BURNISHAW_HIDDEN } from './places/burnishawTale.ts';
import { COPPERWOOD_HIDDEN } from './places/copperwoodFolk.ts';
import { CREW_TITLES } from './places/crews/crews.ts';
import { DUSKQUILL_HIDDEN } from './places/duskquillTale.ts';
import { EBB_HIDDEN } from './places/ebbFolk.ts';
import { EMBER_HIDDEN } from './places/emberQuests.ts';
import { ENOUGH_HIDDEN, ENOUGH_TITLES } from './places/enoughFolk.ts';
import { EVENING_HIDDEN } from './places/eveningFolk.ts';
import { FAR_HIDDEN } from './places/farQuests.ts';
import { FLEETING_HIDDEN, FLEETING_TITLES } from './places/fleetingFolk.ts';
import { FORT_HIDDEN } from './places/fortFolk.ts';
import { GLASS_HIDDEN } from './places/glassFolk.ts';
import { GLOWERING_HIDDEN } from './places/gloweringTale.ts';
import { GRACEFALL_HIDDEN } from './places/gracefallTale.ts';
import { HIGHLORN_HIDDEN } from './places/highlornTale.ts';
import { LASHINGS_HIDDEN, LASHINGS_TITLES } from './places/lashingsQuests.ts';
import { LENDING_HIDDEN, LENDING_TITLES } from './places/lendingFolk.ts';
import { LODESTONE_HIDDEN } from './places/lodestoneFolk.ts';
import { LONGWHILE_HIDDEN } from './places/longwhileTale.ts';
import { LOOKOUT_TITLES } from './places/lookout.ts';
import { LOWERING_HIDDEN } from './places/loweringFolk.ts';
import { ISLES_HIDDEN } from './places/midwayHidden.ts';
import { NEAR_HIDDEN } from './places/nearQuests.ts';
import { NODAWAY_HIDDEN } from './places/nodawayTale.ts';
import { OWL_HIDDEN } from './places/owlightTale.ts';
import { QUARTERHOLM_HIDDEN } from './places/quarterholmGives.ts';
import { ROSE_HIDDEN } from './places/rosewaterTale.ts';
import { SEVEN_HIDDEN } from './places/sevenFolk.ts';
import { SIMMER_HIDDEN } from './places/simmerdownTale.ts';
import { SLAGWATER_HIDDEN } from './places/slagwaterFolk.ts';
import { THUNDERHEARTH_HIDDEN } from './places/thunderhearthTale.ts';
import { TOAD_HIDDEN } from './places/toadFolk.ts';
import { UNMOVED_HIDDEN } from './places/unmovedFolk.ts';
import { UPBEAT_HIDDEN } from './places/upbeatFolk.ts';
import { POSTHASTE_TITLES } from './posthaste.ts';
import { QUIET_HIDDEN, QUIET_TITLES } from './quietStory.ts';
import { CRAB_HIDDEN, CRAB_TITLES } from './roofCrabs.ts';
import { SEA } from './sea.ts';
import { SHELTER_TITLES } from './shelter.ts';
import { STILL_TITLES } from './stillOnLineGear.ts';
import { STORM_WITHIN_HIDDEN } from './stormErrands.ts';
import { STORM_HIDDEN } from './stormFolk.ts';
import { STORM_TITLES } from './stormTale.ts';
import { SWALLOW_HIDDEN, SWALLOW_TITLES } from './swallow.ts';
import { SWELTER_HIDDEN } from './swelterFolk.ts';
import { SWELTER_MORE_HIDDEN, SWELTER_TITLES } from './swelterTale.ts';
import { TOWN_TITLES } from './townErrands.ts';
import { TALE_TITLES } from './townTales.ts';
import { TURTLE_TITLES } from './turtle.ts';
import type { HiddenPlace, Title } from './types.ts';
import { UNDERTOW_HIDDEN, UNDERTOW_TITLES } from './undertowFolk.ts';
import { WEATHERBACK_TITLES } from './weatherbackGear.ts';

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
const round = (metres: number): number => Math.round(metres * 100) / 100;
const at = (x: number, y: number, z: number, reach: number) => ({
  x: round(fen.x + x),
  y,
  z: round(fen.z + z),
  reach,
});

/**
 * Places with something in them that nothing points to. Each has a small tell
 * in the world. The quest book lists them all from the first landing on their
 * island, by their hints alone, and by name once the player has found them.
 */
export const HIDDEN_PLACES: readonly HiddenPlace[] = [
  ...QUAY_HIDDEN,
  ...UNDERSOLD_HIDDEN,
  ...UNLANDED_HIDDEN,
  ...SWALLOW_HIDDEN,
  ...HALF_PINT_HIDDEN,
  ...HALF_PINT_UPPER_HIDDEN,
  ...HALF_PINT_LOWER_HIDDEN,
  ...CORAL_HIDDEN,
  ...ISLES_HIDDEN,
  {
    id: 'bell-yard',
    island: 'mistmere-fen',
    name: "The bell-wright's yard",
    hint: 'The old boards point at it and stop.',
    ...at(11.2, 0.55, -21.6, 3),
    lines: [
      'A mould for a bell far wider than the one in the tower, and a cracked bell still in its hoist.',
      'Whoever worked here meant to be back in the morning.',
    ],
  },
  {
    id: 'supper-loft',
    island: 'mistmere-fen',
    name: 'The supper loft',
    hint: 'Somebody is cooking under the long roof.',
    ...at(24.7, 0.55, 3.6, 1.2),
    lines: ['Supper for eight, on a floor swept clean. Seven are eating. Nobody asks who you are.'],
  },
  {
    id: 'water-house',
    island: 'mistmere-fen',
    name: 'The Water House',
    hint: 'It is lit after dark, and it is not there.',
    ...at(-8.4, 0.75, 54.4, 1.8),
    lines: [
      'Six chairs, and one of them wet. Every window is lit, and from in here the lamps look dry.',
      'You could swear that the floor is the ceiling you have seen from the reeds.',
    ],
  },
  {
    id: 'room-of-faces',
    island: 'mistmere-fen',
    name: 'The room of faces',
    hint: 'Moss does not grow gold for nothing.',
    label: 'Look inside',
    ...at(22.8, 0.6, -18.5, 1.8),
    lines: [
      'Rows of white faces, all of them blank, and three great hooks with nothing on them.',
      'One small face has been left out for somebody. It fits.',
    ],
  },
  {
    id: 'humming-well',
    island: 'mistmere-fen',
    name: 'The humming well',
    hint: 'One bucket is wet. The other is sooty.',
    label: 'Climb in',
    ...at(52, 0.6, -1.7, 1.8),
    leads: { x: round(fen.x + 38.8), z: round(fen.z + 21.5) },
    lines: [
      'It is not a well. It is a chimney, and it comes out by the quay, a good deal sootier than it went in.',
    ],
  },
  {
    id: 'still-reeds',
    island: 'mistmere-fen',
    name: 'The still reeds',
    hint: 'All the reeds breathe, except these.',
    label: 'Look under the cover',
    ...at(-7.1, 0.7, 36.6, 2),
    lines: [
      'A punt with a warm lamp and nobody in it. Under the seat is a box, and a note: "For the rent."',
    ],
    prize: { coins: 3000, xp: 0, bait: { id: 'goldleaf-minnow', count: 10 } },
  },
  {
    id: 'dark-shrine',
    island: 'mistmere-fen',
    name: 'The dark shrine',
    hint: 'One lamp in Mistmere has gone out.',
    label: 'Light the lamp',
    ...at(-10.7, 0.6, 24.7, 1.8),
    light: true,
    lines: [
      '"I stand where I have never stood, with every window lit."',
      '"Come in while I am standing up, and borrow the lamp in it."',
    ],
    leaves: {
      model: 'dark-shrine',
      variant: 1,
      ...at(-10.47, 0.605, 25.46, 0),
      turn: -135,
      scale: 1.015,
    },
  },
  ...FEN_WITHIN_HIDDEN,
  ...NEAR_HIDDEN,
  ...SIMMER_HIDDEN,
  ...KEEL_HIDDEN,
  ...CITY_HIDDEN,
  ...OWL_HIDDEN,
  ...ROSE_HIDDEN,
  ...BURNISHAW_HIDDEN,
  ...HIGHLORN_HIDDEN,
  ...GRACEFALL_HIDDEN,
  ...LONGWHILE_HIDDEN,
  ...THUNDERHEARTH_HIDDEN,
  ...GLOWERING_HIDDEN,
  ...DUSKQUILL_HIDDEN,
  ...NODAWAY_HIDDEN,
  ...QUARTERHOLM_HIDDEN,
  ...LASHINGS_HIDDEN,
  ...LASH_HIDDEN,
  ...FAR_HIDDEN,
  ...SLAGWATER_HIDDEN,
  ...BELLOWS_HIDDEN(BELLOWS_HATCH, JAW.tongue),
  ...EMBER_HIDDEN,
  ...CALDERA_HIDDEN,
  ...FROST_HIDDEN,
  ...STORM_HIDDEN,
  ...STORM_WITHIN_HIDDEN,
  ...CHOIR_HIDDEN,
  ...GODSDEEP_HIDDEN,
  ...LATE_HIDDEN,
  ...QUIET_HIDDEN,
  ...flatHidden(inRoom),
  ...SWELTER_HIDDEN,
  ...SWELTER_MORE_HIDDEN,
  ...DAYLIGHT_HIDDEN,
  ...DANGLES_HIDDEN,
  ...PUNT_HIDDEN,
  ...SEVEN_HIDDEN,
  ...TOAD_HIDDEN,
  ...LOWERING_HIDDEN,
  ...EBB_HIDDEN,
  ...UNMOVED_HIDDEN,
  ...COPPERWOOD_HIDDEN,
  ...LODESTONE_HIDDEN,
  ...FORT_HIDDEN,
  ...EVENING_HIDDEN,
  ...UPBEAT_HIDDEN,
  ...BRUSHWORK_HIDDEN,
  ...FLEETING_HIDDEN,
  ...HALF_MADE_HIDDEN,
  ...DRIFT_HIDDEN,
  ...ENOUGH_HIDDEN,
  ...LENDING_HIDDEN,
  ...UNDERTOW_HIDDEN,
  ...CRUST_HIDDEN,
  ...WINTER_HIDDEN,
  ...GEODE_HIDDEN,
  ...GLASS_HIDDEN,
  ...CLOAKROOM_HIDDEN,
  ...CANDLE_HIDDEN,
  ...CARRIED_HIDDEN,
  ...CRAB_HIDDEN,
  ...EAR_HIDDEN,
  ...CAVE_HIDDEN,
];

/** Titles that are not for mastering a fish. Worn under the name, and chosen in the quest book. */
export const TITLES: readonly Title[] = [
  {
    id: 'knows-the-way',
    name: 'Knows the Way',
    // The first seven of the Fen: a title already earned never asks for more.
    earn: {
      by: 'places',
      ids: [
        'bell-yard',
        'supper-loft',
        'water-house',
        'room-of-faces',
        'humming-well',
        'still-reeds',
        'dark-shrine',
      ],
    },
  },
  { id: 'last-page', name: 'Who Read It All', earn: { by: 'book' } },
  { id: 'tenth-lamp', name: 'Lamp of Ten', earn: { by: 'quest', quest: 'a-step-down' } },
  ...QUAY_TITLES,
  ...UNDERSOLD_TITLES,
  ...UNLANDED_TITLES,
  ...FLEETING_TITLES,
  ...HALF_MADE_TITLES,
  ...DRIFT_TITLES,
  ...ENOUGH_TITLES,
  ...LENDING_TITLES,
  ...DOORMAN_TITLES,
  ...POSTHASTE_TITLES,
  ...FIRST_TITLES,
  ...UNDERTOW_TITLES,
  ...SWALLOW_TITLES,
  ...HALF_PINT_TITLES,
  ...CRAB_TITLES,
  ...HALF_PINT_UPPER_TITLES,
  ...HALF_PINT_LOWER_TITLES,
  ...CORAL_TITLES,
  ...FEN_WITHIN_TITLES,
  ...CALDERA_TITLES,
  ...FROST_TITLES,
  ...ORROWEN_TITLES,
  ...WEATHERBACK_TITLES,
  ...CLAMORNE_TITLES,
  ...STILL_TITLES,
  ...FROST_PLACE_TITLES,
  ...STORM_TITLES,
  ...CHOIR_TITLES,
  ...CHOIR_ERRAND_TITLES,
  ...GODSDEEP_TITLES,
  ...GODSDEEP_ERRAND_TITLES,
  ...LATE_TITLES,
  ...QUIET_TITLES,
  ...SWELTER_TITLES,
  ...DAYLIGHT_TITLES,
  ...DANGLES_TITLES,
  ...PUNT_TITLES,
  {
    id: DAYLIGHT.evenings.titleId,
    name: 'Thirteenth',
    earn: { by: 'evenings', count: DAYLIGHT.evenings.title },
  },
  ...LASHINGS_TITLES,
  ...CARRIED_TITLES,
  ...LASH_TITLES,
  ...EAR_TITLES,
  ...TURTLE_TITLES,
  { id: 'room-for-two', name: 'Room for Two', earn: { by: 'together', did: 'bench' } },
  { id: 'sooty', name: 'Sooty', earn: { by: 'places', ids: ['humming-well'] } },
  { id: 'good-company', name: 'In Good Company', earn: { by: 'guildPoints', points: 1_000 } },
  { id: 'steady-oar', name: 'Steady Oar', earn: { by: 'guildPoints', points: 10_000 } },
  { id: 'never-alone', name: 'Never Rows Alone', earn: { by: 'guildPoints', points: 50_000 } },
  { id: 'ten-hands', name: 'Worth Ten Hands', earn: { by: 'guildPoints', points: 200_000 } },
  { id: 'saw-its-face', name: 'Saw Its Face', earn: { by: 'boss', boss: 'ithmere', wins: 1 } },
  ...HUNT_TITLES,
  ...NOTICING_TITLES,
  ...TOWN_TITLES,
  ...SHELTER_TITLES,
  ...FAR_TOWN_TITLES,
  ...TALE_TITLES,
  ...LOOKOUT_TITLES,
  ...LEVEL_TITLES,
  ...CREW_TITLES,
];
