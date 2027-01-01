/**
 * The server's half of the game data, and the whole set together. How and
 * when each fish is caught, and the odds of each rarity.
 *
 * Only the server and the balance tools may import this. The book reveals
 * these facts to a player as they master each fish, so they must never be in
 * the files a browser downloads.
 */

import { ALTAR, RELICS } from './altar.ts';
import { AQUARIUM } from './aquarium.ts';
import { ARCHES } from './arches.ts';
import { AREAS } from './areas.ts';
import { BAGS } from './bags.ts';
import { BAITS } from './baits.ts';
import { BELL } from './bell.ts';
import { BREATH } from './bellows.ts';
import { BIRD } from './bird.ts';
import { BOAT_DOCKS, BOATS } from './boats.ts';
import { BOBBERS } from './bobbers.ts';
import { BOOK } from './book.ts';
import { BOSSES } from './bosses.ts';
import { HARBOUR } from './burnishaw.ts';
import { SLEEPER } from './caldera.ts';
import { CANDLEMOUTH_RULES } from './candlemouth.ts';
import { CAST_RULES } from './cast.ts';
import { CAVES } from './caves.ts';
import { CHARMS } from './charms.ts';
import { CHOIR } from './choir.ts';
import { CHOIR_ROUND } from './choirRound.ts';
import { BEDS } from './cinderbloom.ts';
import { COMFORTS } from './comforts.ts';
import { CRATES } from './crates.ts';
import { CUPS } from './cups.ts';
import { DAILY } from './daily.ts';
import { DANGLES } from './dangles.ts';
import { PUNTS } from './danglesPunts.ts';
import { DAWDLER } from './dawdler.ts';
import { DAYLIGHT } from './daylight.ts';
import { DRAUGHTS } from './draughts.ts';
import { DREAMS } from './dreams.ts';
import { LANTERN_DRIFT } from './drift.ts';
import { DRINKS, POURERS } from './drinks.ts';
import { DUSKQUILL_RULES } from './duskquill.ts';
import { ENCHANTS } from './enchants.ts';
import { ENOUGH } from './enough.ts';
import { FESTIVALS } from './festivals.ts';
import { FLEETING } from './fleeting.ts';
import { FLOTSAM } from './flotsam.ts';
import { FROST } from './frost.ts';
import { KILN } from './glasswrackKiln.ts';
import { GLIDES } from './gliders.ts';
import { GLOWERING_RULES } from './glowering.ts';
import { GODSDEEP } from './godsdeep.ts';
import { LEDGE_RULES } from './godsdeepRooms.ts';
import { ROPE_ROUND } from './godsdeepRound.ts';
import { GRAB } from './grab.ts';
import { GUESTS } from './guests.ts';
import { GUIDE } from './guide.ts';
import { GUILDS } from './guilds.ts';
import { HALF_MADE } from './halfMade.ts';
import { HALF_PINT } from './halfPint.ts';
import { HALL_GUESTS, PRIZE_CHOICES } from './hallGuests.ts';
import { HANDS } from './handActs.ts';
import { HAZARDS } from './hazards.ts';
import { HIDDEN_PLACES, TITLES } from './hidden.ts';
import { HOLD_RULES } from './hold.ts';
import { HOMES } from './homes.ts';
import { HUNTS } from './hunts.ts';
import { FISH } from './index.ts';
import { INSIDES } from './insides/index.ts';
import { ISLES } from './isles.ts';
import { JAR } from './jar.ts';
import { JOBS } from './jobs.ts';
import { KITE } from './kitehook.ts';
import { LAMP_ROUND } from './lamps.ts';
import { LATE } from './latePlaces.ts';
import { LENDING } from './lending.ts';
import { POST } from './letters.ts';
import { LEVELS } from './levels.ts';
import { LINES } from './lines.ts';
import { LONGWHILE_RULES } from './longwhile.ts';
import { LOOKS } from './looks.ts';
import { SEA_MAP } from './maps/lanternquay.ts';
import { NAMELESS_CARDS } from './namelessCards.ts';
import { NUISANCE } from './nuisance.ts';
import { ONCE } from './onceFish.ts';
import { OVERLOCK_RULES } from './overlock.ts';
import { PARTS, STOCK } from './parts.ts';
import { PASSERS } from './passers.ts';
import { PAST_FOLK } from './past.ts';
import { PETS } from './pets.ts';
import { CREW_RULES } from './places/crews/crews.ts';
import { HAGGLE } from './places/crews/haggle.ts';
import { PARROT } from './places/crews/people.ts';
import { CASES } from './plates.ts';
import { POUR } from './pour.ts';
import { PASSAGES, PUZZLES, QUESTS, REQUESTS } from './quests.ts';
import { RAFTMARKET } from './raftmarket.ts';
import { RARITIES } from './rarities.ts';
import { BENCH, KEY_THINGS, RECIPES } from './recipes.ts';
import { REEL_RULES } from './reel.ts';
import { RING } from './ring.ts';
import { RODS } from './rods.ts';
import { ROOT_WINDOW } from './rootWindow.ts';
import { ROUND } from './round.ts';
import { SEA } from './sea.ts';
import { BELLOWS_SECRETS } from './secret/bellows.ts';
import { BIRD_ODDS } from './secret/bird.ts';
import { BOSS_SECRETS } from './secret/bosses.ts';
import { BRUSHWORK_SECRETS } from './secret/brushworkCove.ts';
import { BURNISHAW_SECRETS } from './secret/burnishaw.ts';
import { CANDLEMOUTH_SECRETS } from './secret/candlemouth.ts';
import { CARRIED_SECRETS } from './secret/carried.ts';
import { CINDERBLOOM_BEDS_SECRETS } from './secret/cinderbloomBeds.ts';
import { CLOAKROOM_SECRETS } from './secret/cloakroom.ts';
import { COPPERWOOD_SECRETS } from './secret/copperwood.ts';
import { CORAL_STEPS_SECRETS } from './secret/coralSteps.ts';
import { CROOKGABLE_SECRETS } from './secret/crookgable.ts';
import { DANGLES_SECRETS } from './secret/dangles.ts';
import { DAWDLER_SECRETS } from './secret/dawdler.ts';
import { DRIZZLE_END_SECRETS } from './secret/drizzleEnd.ts';
import { DULLSTONE_SECRETS } from './secret/dullstone.ts';
import { DUSKQUILL_SECRETS } from './secret/duskquill.ts';
import { EBB_STREET_SECRETS } from './secret/ebbStreet.ts';
import { EMBERJAW_CALDERA_SECRETS } from './secret/emberjawCaldera.ts';
import { EMBERJAW_WITHIN_SECRETS } from './secret/emberjawWithin.ts';
import { ENOUGH_SECRETS, GOLD_ODDS } from './secret/enough.ts';
import { EVENING_SECRETS } from './secret/everybodysEvening.ts';
import { FESTIVAL_ODDS, FESTIVAL_SECRETS } from './secret/festivals.ts';
import { FIGHT_RULES } from './secret/fight.ts';
import { FLEETING_SECRETS } from './secret/fleeting.ts';
import { FLOTSAM_ODDS } from './secret/flotsam.ts';
import { FORT_SECRETS } from './secret/fortPretend.ts';
import { FROST_ODDS } from './secret/frost.ts';
import { FROSTSPIRE_REACH_SECRETS } from './secret/frostspireReach.ts';
import { GLASSWRACK_SECRETS } from './secret/glasswrack.ts';
import { GLOWERING_SECRETS } from './secret/glowering.ts';
import { GODSDEEP_SECRETS } from './secret/godsdeep.ts';
import { GRAB_ODDS } from './secret/grab.ts';
import { GRACEFALL_SECRETS } from './secret/gracefall.ts';
import { GREAT_FISH_SECRETS } from './secret/greatFish.ts';
import { HALF_MADE_SECRETS } from './secret/halfMadeIsland.ts';
import { HALF_PINT_SECRETS } from './secret/halfPint.ts';
import { HALF_PINT_LOWER_SECRETS } from './secret/halfPintLower.ts';
import { HALF_PINT_UPPER_SECRETS } from './secret/halfPintUpper.ts';
import { HIGHLORN_SECRETS } from './secret/highlorn.ts';
import { HOLLOWKEEL_SECRETS } from './secret/hollowkeel.ts';
import { HUNTERS } from './secret/hunters.ts';
import { HUNT_SECRETS } from './secret/hunts.ts';
import { KETTLE_ROCK_SECRETS } from './secret/kettleRock.ts';
import { KITEHOOK_BLUFF_SECRETS } from './secret/kitehookBluff.ts';
import { DRIFT_SECRETS } from './secret/lanternDrift.ts';
import { LANTERNQUAY_SECRETS } from './secret/lanternquay.ts';
import { LASHINGS_BELOW_SECRETS, LASHINGS_SECRETS } from './secret/lashings.ts';
import { LATE_GIANT_SECRETS } from './secret/lateGiants.ts';
import { LATE_SECRETS, PAINTBOX_SECRETS } from './secret/lateIsles.ts';
import { LENDING_SECRETS } from './secret/lendingRocks.ts';
import { DRIFTING_LIGHTS } from './secret/lights.ts';
import { LODESTONE_SECRETS } from './secret/lodestoneRock.ts';
import { LONG_LEGS_SECRETS } from './secret/longLegs.ts';
import { LONGWHILE_SECRETS } from './secret/longwhile.ts';
import { LOW_HARBOUR_SECRETS } from './secret/lowHarbour.ts';
import { LOW_HOLD_SECRETS } from './secret/lowHold.ts';
import { MISTMERE_FEN_SECRETS } from './secret/mistmereFen.ts';
import { MISTMERE_WITHIN_SECRETS } from './secret/mistmereWithin.ts';
import { MOTHWICK_WOOD_SECRETS } from './secret/mothwickWood.ts';
import { NODAWAY_SECRETS } from './secret/nodaway.ts';
import { CATCH_ODDS } from './secret/odds.ts';
import { OFF_THE_TOP_SECRETS } from './secret/offTheTop.ts';
import { OLD_DAYLIGHT_SECRETS } from './secret/oldDaylight.ts';
import { OLD_ISLANDS_SECRETS } from './secret/oldIslands.ts';
import { ONCE_CHANCE, ONCE_SECRETS } from './secret/once.ts';
import { ONE_ROOT_SECRETS } from './secret/oneRoot.ts';
import { OPEN_PALM_SECRETS } from './secret/openPalm.ts';
import { OPEN_SEA_SECRETS } from './secret/openSea.ts';
import { WOOD_SECRETS } from './secret/overnightWood.ts';
import { OWLIGHT_SECRETS } from './secret/owlight.ts';
import { PASSER_ODDS } from './secret/passers.ts';
import { PERSUASIONS } from './secret/persuasions.ts';
import { PLUGHOLE_SECRETS } from './secret/plughole.ts';
import { POD_SECRETS } from './secret/pod.ts';
import { POT_LUCK_SECRETS } from './secret/potLuck.ts';
import { PUZZLE_ANSWERS } from './secret/puzzles.ts';
import { QUARTERHOLM_SECRETS } from './secret/quarterholm.ts';
import { QUICK_WATERS } from './secret/quickWaters.ts';
import { RAFTMARKET_SECRETS } from './secret/raftmarket.ts';
import { REHEARSAL_SECRETS } from './secret/rehearsal.ts';
import { RIDDLES } from './secret/riddles.ts';
import { ROOM_BELOW_SECRETS } from './secret/roomBelow.ts';
import { ROSEWATER_SECRETS } from './secret/rosewater.ts';
import { CATCH_RULES } from './secret/rules.ts';
import { SCULLERY_SECRETS } from './secret/scullery.ts';
import { SEA_ANIMAL_CHANCE, SEA_ANIMAL_SECRETS } from './secret/seaAnimals.ts';
import { SEVEN_ALONE_SECRETS } from './secret/sevenAlone.ts';
import { SHADOW_ODDS } from './secret/shadows.ts';
import { SHOAL_RULES } from './secret/shoals.ts';
import { SIMMERDOWN_SECRETS } from './secret/simmerdown.ts';
import { SKYGLASS_FLATS_SECRETS } from './secret/skyglassFlats.ts';
import { SLAGWATER_CUT_SECRETS } from './secret/slagwaterCut.ts';
import { RESTS_SECRETS } from './secret/smallRests.ts';
import { SNUFFED_LIGHT_SECRETS } from './secret/snuffedLight.ts';
import { STOPCLOCK_SECRETS } from './secret/stopclock.ts';
import { STORMCROWN_SECRETS } from './secret/stormcrown.ts';
import { STRAY_ODDS, STRAY_SECRETS } from './secret/strays.ts';
import { SUNKEN_CHOIR_SECRETS } from './secret/sunkenChoir.ts';
import { SWALLOW_SECRETS } from './secret/swallow.ts';
import { SWELTER_SECRETS } from './secret/swelter.ts';
import { SWELTER_BASIN_SECRETS } from './secret/swelterBasin.ts';
import { SWELTER_CAVE_SECRETS } from './secret/swelterCave.ts';
import { SWELTER_HUFF_SECRETS } from './secret/swelterHuff.ts';
import { UNMOVED_SECRETS } from './secret/theUnmoved.ts';
import { UPBEAT_SECRETS } from './secret/theUpbeat.ts';
import { THUNDERHEARTH_SECRETS } from './secret/thunderhearth.ts';
import { TIDY_FLAT_SECRETS } from './secret/tidyFlat.ts';
import { TOADSTOOLS_SECRETS } from './secret/toadstools.ts';
import { UNDERSOLD_SECRETS } from './secret/undersold.ts';
import { UNLANDED_SECRETS } from './secret/unlanded.ts';
import { UNPAID_BILL_SECRETS } from './secret/unpaidBill.ts';
import { FLEET_SECRETS } from './secret/uprightFleet.ts';
import { UPTURNED_GLASS_SECRETS, WILD_STREAM_SECRETS } from './secret/upturnedGlass.ts';
import { TRAVELLER_ODDS, WAYFARER_SECRETS } from './secret/wayfarers.ts';
import { WEATHER_ODDS } from './secret/weather.ts';
import { WEIGHHOUSE_SECRETS } from './secret/weighhouse.ts';
import { WHISTLING_ARCHES_SECRETS } from './secret/whistlingArches.ts';
import { WINDFALL_ORCHARD_SECRETS } from './secret/windfallOrchard.ts';
import { SHADOWS } from './shadows.ts';
import { SHOPS } from './shops.ts';
import { SHRINE } from './shrine.ts';
import { CRUST } from './slagwaterCut.ts';
import { SOCIAL } from './social.ts';
import { STALLS } from './stalls.ts';
import { STOPCLOCK } from './stopclock.ts';
import { STORM } from './storm.ts';
import { SWALLOW } from './swallow.ts';
import { TEMPLE } from './temple.ts';
import { THUNDERHEARTH_RULES } from './thunderhearth.ts';
import { TOGETHER } from './together.ts';
import { ONCE_GIFTS, TOPICS } from './topics.ts';
import { CAMPS, FOLLOWERS, INNS, KNOWERS, WALKERS } from './townLife.ts';
import { TOWNS } from './towns.ts';
import { TOWNSFOLK } from './townsfolk.ts';
import { TOYS } from './toys.ts';
import { NETS, TRAPS } from './traps.ts';
import { TRAVELS } from './travellers.ts';
import type { Content, FishSecret } from './types.ts';
import { MARKET } from './undersold.ts';
import { UNDERTOW } from './undertow.ts';

export { WALL_TUNE } from './secret/undertow.ts';

import { UNLANDED } from './unlanded.ts';
import { UNPAID_BILL } from './unpaidBill.ts';
import { VARIANTS } from './variants.ts';
import { WEATHER } from './weather.ts';
import { WEEK } from './week.ts';
import { WEIGHHOUSE } from './weighhouse.ts';
import { WORLD_RULES } from './world.ts';

export type {
  BedWave,
  BossPhaseSecret,
  BossSecret,
  IceWave,
  NaveWave,
  RingWave,
  SeaWave,
  WaveKind,
} from './bossTypes.ts';
export type { HuntSecret } from './huntTypes.ts';
export type { Haunt, Kinds, PasserOdds } from './passerTypes.ts';
export { BONE_SEED } from './secret/bones.ts';
export { MOTH_ODDS } from './secret/moths.ts';
export { OPENING_CATCH } from './secret/opening.ts';
export { GRAFTED } from './secret/orchard.ts';
export { WAKE_WAIT } from './secret/pod.ts';
export { ODD_DAY_WAIT } from './secret/quarterholm.ts';
export { type Plenty, SEA_MARK_ODDS } from './secret/seaMarks.ts';
export { NIGHT_SECRETS } from './secret/unquietNight.ts';
export type {
  Behaviour,
  ByTempo,
  CatchOdds,
  CatchRules,
  CoatOdds,
  Content,
  FightRules,
  FishSecret,
  FlotsamOdds,
  LightRules,
  MoveRules,
  OwnMoveId,
  PuzzleAnswer,
  Season,
  ShoalRules,
  TimeOfDay,
  Weather,
  WeatherOdds,
} from './types.ts';
export { BEHAVIOURS, SEASONS, TIMES_OF_DAY, WEATHERS } from './types.ts';
export { validate } from './validate.ts';
export { letterProblems } from './validatePost.ts';
export { CATCH_ODDS, CATCH_RULES, FIGHT_RULES };

/** The secret half of every species, by fish id. A new area adds its list here. */
export const FISH_SECRETS: Readonly<Record<string, FishSecret>> = {
  ...LANTERNQUAY_SECRETS,
  ...CORAL_STEPS_SECRETS,
  ...OLD_ISLANDS_SECRETS,
  ...MISTMERE_FEN_SECRETS,
  ...EMBERJAW_CALDERA_SECRETS,
  ...FROSTSPIRE_REACH_SECRETS,
  ...SWELTER_SECRETS,
  ...OLD_DAYLIGHT_SECRETS,
  ...DANGLES_SECRETS,
  ...STORMCROWN_SECRETS,
  ...SUNKEN_CHOIR_SECRETS,
  ...GODSDEEP_SECRETS,
  ...SWELTER_BASIN_SECRETS,
  ...SWELTER_HUFF_SECRETS,
  ...SWELTER_CAVE_SECRETS,
  ...ROOM_BELOW_SECRETS,
  ...SCULLERY_SECRETS,
  ...MISTMERE_WITHIN_SECRETS,
  ...EMBERJAW_WITHIN_SECRETS,
  ...LOW_HARBOUR_SECRETS,
  ...UNDERSOLD_SECRETS,
  ...SWALLOW_SECRETS,
  ...HALF_PINT_SECRETS,
  ...UNLANDED_SECRETS,
  ...HALF_PINT_UPPER_SECRETS,
  ...HALF_PINT_LOWER_SECRETS,
  ...ONE_ROOT_SECRETS,
  ...OPEN_SEA_SECRETS,
  ...WAYFARER_SECRETS,
  ...STRAY_SECRETS,
  ...POD_SECRETS,
  ...ONCE_SECRETS,
  ...SEA_ANIMAL_SECRETS,
  ...LATE_GIANT_SECRETS,
  ...FESTIVAL_SECRETS,
  ...POT_LUCK_SECRETS,
  ...OFF_THE_TOP_SECRETS,
  ...WINDFALL_ORCHARD_SECRETS,
  ...LONG_LEGS_SECRETS,
  ...MOTHWICK_WOOD_SECRETS,
  ...SEVEN_ALONE_SECRETS,
  ...TOADSTOOLS_SECRETS,
  ...RESTS_SECRETS,
  ...DULLSTONE_SECRETS,
  ...CANDLEMOUTH_SECRETS,
  ...CARRIED_SECRETS,
  ...UPTURNED_GLASS_SECRETS,
  ...EBB_STREET_SECRETS,
  ...UNMOVED_SECRETS,
  ...COPPERWOOD_SECRETS,
  ...LODESTONE_SECRETS,
  ...FORT_SECRETS,
  ...EVENING_SECRETS,
  ...UPBEAT_SECRETS,
  ...BRUSHWORK_SECRETS,
  ...WOOD_SECRETS,
  ...FLEETING_SECRETS,
  ...HALF_MADE_SECRETS,
  ...DRIFT_SECRETS,
  ...ENOUGH_SECRETS,
  ...LENDING_SECRETS,
  ...WILD_STREAM_SECRETS,
  ...CLOAKROOM_SECRETS,
  ...TIDY_FLAT_SECRETS,
  ...LATE_SECRETS,
  ...PLUGHOLE_SECRETS,
  ...REHEARSAL_SECRETS,
  ...FLEET_SECRETS,
  ...PAINTBOX_SECRETS,
  ...QUARTERHOLM_SECRETS,
  ...LASHINGS_SECRETS,
  ...LASHINGS_BELOW_SECRETS,
  ...UNPAID_BILL_SECRETS,
  ...WHISTLING_ARCHES_SECRETS,
  ...DAWDLER_SECRETS,
  ...DRIZZLE_END_SECRETS,
  ...KETTLE_ROCK_SECRETS,
  ...SIMMERDOWN_SECRETS,
  ...SNUFFED_LIGHT_SECRETS,
  ...HOLLOWKEEL_SECRETS,
  ...CROOKGABLE_SECRETS,
  ...OWLIGHT_SECRETS,
  ...ROSEWATER_SECRETS,
  ...BURNISHAW_SECRETS,
  ...HIGHLORN_SECRETS,
  ...GRACEFALL_SECRETS,
  ...LONGWHILE_SECRETS,
  ...THUNDERHEARTH_SECRETS,
  ...GLOWERING_SECRETS,
  ...DUSKQUILL_SECRETS,
  ...NODAWAY_SECRETS,
  ...OPEN_PALM_SECRETS,
  ...SKYGLASS_FLATS_SECRETS,
  ...LOW_HOLD_SECRETS,
  ...SLAGWATER_CUT_SECRETS,
  ...BELLOWS_SECRETS,
  ...GLASSWRACK_SECRETS,
  ...CINDERBLOOM_BEDS_SECRETS,
  ...KITEHOOK_BLUFF_SECRETS,
  ...STOPCLOCK_SECRETS,
  ...WEIGHHOUSE_SECRETS,
  ...RAFTMARKET_SECRETS,
  ...GREAT_FISH_SECRETS,
};

/** Everything, as the checker and the server take it. */
export const CONTENT: Content = {
  rarities: RARITIES,
  areas: AREAS,
  fish: FISH,
  rods: RODS,
  baits: BAITS,
  charms: CHARMS,
  bobbers: BOBBERS,
  bags: BAGS,
  boats: BOATS,
  boatDocks: BOAT_DOCKS,
  secrets: FISH_SECRETS,
  odds: CATCH_ODDS,
  rules: CATCH_RULES,
  levels: LEVELS,
  book: BOOK,
  variants: VARIANTS,
  reel: REEL_RULES,
  fight: FIGHT_RULES,
  cast: CAST_RULES,
  world: WORLD_RULES,
  weather: WEATHER,
  weatherOdds: WEATHER_ODDS,
  looks: LOOKS,
  shops: SHOPS,
  townsfolk: TOWNSFOLK,
  pastFolk: PAST_FOLK,
  guide: GUIDE,
  maps: [SEA_MAP],
  sea: SEA,
  flotsam: FLOTSAM,
  flotsamOdds: FLOTSAM_ODDS,
  shoals: SHOAL_RULES,
  lights: DRIFTING_LIGHTS,
  quickWaters: QUICK_WATERS,
  riddles: RIDDLES,
  isles: ISLES,
  sleeper: SLEEPER,
  shadows: SHADOWS,
  shadowOdds: SHADOW_ODDS,
  passers: PASSERS,
  passerOdds: PASSER_ODDS,
  hunters: HUNTERS,
  travels: TRAVELS,
  guests: GUESTS,
  hands: HANDS,
  once: ONCE,
  onceChance: ONCE_CHANCE,
  seaAnimalChance: SEA_ANIMAL_CHANCE,
  strayOdds: STRAY_ODDS,
  travellerOdds: TRAVELLER_ODDS,
  hold: HOLD_RULES,
  crust: CRUST,
  pour: POUR,
  temple: TEMPLE,
  daylight: DAYLIGHT,
  dangles: DANGLES,
  punts: PUNTS,
  storm: STORM,
  choir: CHOIR,
  godsdeep: GODSDEEP,
  ledges: LEDGE_RULES,
  late: LATE,
  swallow: SWALLOW,
  candle: CANDLEMOUTH_RULES,
  lock: OVERLOCK_RULES,
  lines: LINES,
  harbour: HARBOUR,
  longwhile: LONGWHILE_RULES,
  thunderhearth: THUNDERHEARTH_RULES,
  glowering: GLOWERING_RULES,
  duskquill: DUSKQUILL_RULES,
  fleeting: FLEETING,
  halfMade: HALF_MADE,
  drift: LANTERN_DRIFT,
  enough: ENOUGH,
  goldOdds: GOLD_ODDS,
  lending: LENDING,
  cards: NAMELESS_CARDS,
  daft: NUISANCE,
  rootWindow: ROOT_WINDOW,
  undertow: UNDERTOW,
  halfPint: HALF_PINT,
  unlanded: UNLANDED,
  jar: JAR,
  ring: RING,
  bells: CHOIR_ROUND,
  rope: ROPE_ROUND,
  breath: BREATH,
  frost: FROST,
  frostOdds: FROST_ODDS,
  aquarium: AQUARIUM,
  quests: QUESTS,
  puzzles: PUZZLES,
  answers: PUZZLE_ANSWERS,
  requests: REQUESTS,
  stock: STOCK,
  parts: PARTS,
  relics: RELICS,
  bench: BENCH,
  recipes: RECIPES,
  keyThings: KEY_THINGS,
  traps: TRAPS,
  nets: NETS,
  bird: BIRD,
  birdOdds: BIRD_ODDS,
  pets: PETS,
  hidden: HIDDEN_PLACES,
  passages: PASSAGES,
  insides: INSIDES,
  cups: CUPS,
  comforts: COMFORTS,
  glides: GLIDES,
  together: TOGETHER,
  daily: DAILY,
  festivals: FESTIVALS,
  festivalOdds: FESTIVAL_ODDS,
  topics: TOPICS,
  onceGifts: ONCE_GIFTS,
  drinks: DRINKS,
  pourers: POURERS,
  toys: TOYS,
  draughts: DRAUGHTS,
  hallGuests: HALL_GUESTS,
  prizeChoices: PRIZE_CHOICES,
  homes: HOMES,
  dreams: DREAMS,
  market: MARKET,
  caves: CAVES,
  lamps: LAMP_ROUND,
  bill: UNPAID_BILL,
  grab: GRAB,
  grabOdds: GRAB_ODDS,
  cases: CASES,
  persuasions: PERSUASIONS,
  titles: TITLES,
  social: SOCIAL,
  guilds: GUILDS,
  bosses: BOSSES,
  bossSecrets: BOSS_SECRETS,
  hunts: HUNTS,
  huntSecrets: HUNT_SECRETS,
  bell: BELL,
  arches: ARCHES,
  dawdler: DAWDLER,
  kiln: KILN,
  beds: BEDS,
  kite: KITE,
  stopclock: STOPCLOCK,
  weighhouse: WEIGHHOUSE,
  raftmarket: RAFTMARKET,
  stalls: STALLS,
  crates: CRATES,
  shrine: SHRINE,
  enchants: ENCHANTS,
  altar: ALTAR,
  week: WEEK,
  towns: TOWNS,
  jobs: JOBS,
  post: POST,
  round: ROUND,
  inns: INNS,
  camps: CAMPS,
  knowers: KNOWERS,
  walkers: WALKERS,
  followers: FOLLOWERS,
  hazards: HAZARDS,
  crews: CREW_RULES,
  haggle: HAGGLE,
  parrot: PARROT,
};
