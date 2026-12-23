/**
 * The public half of the game data: what a browser may download. Names,
 * looks, rarity, weights, prices and rod stats.
 *
 * Nothing reachable from this file may import from `./secret`. A test checks
 * that, and that the client never asks for `@fishly/content/secret`.
 */
import { CORAL_STEPS_FISH } from './fish/coralSteps.ts';
import { LANTERNQUAY_FISH } from './fish/lanternquay.ts';
import { MISTMERE_FEN_FISH } from './fish/mistmereFen.ts';
import { OPEN_SEA_FISH } from './fish/openSea.ts';
import type { FishSpecies } from './types.ts';

export { AQUARIUM } from './aquarium.ts';
export { AREAS } from './areas.ts';
export { BAGS } from './bags.ts';
export { BAITS } from './baits.ts';
export { BELL } from './bell.ts';
export { BOAT_DOCKS, BOATS } from './boats.ts';
export { BOBBERS } from './bobbers.ts';
export { BOOK } from './book.ts';
export {
  BOSSES,
  type Boss,
  type BossLineRules,
  type BossPhase,
  type BossPrize,
  ITHMERE,
  LINE_ATTACKS,
  type LineAttackKind,
  MARK_KINDS,
  type MarkKind,
} from './bosses.ts';
export { CAST_RULES } from './cast.ts';
export { CHARMS } from './charms.ts';
export { FLOTSAM } from './flotsam.ts';
export { GUIDE } from './guide.ts';
export { HIDDEN_PLACES, TITLES } from './hidden.ts';
export { LEVELS } from './levels.ts';
export { LOOKS } from './looks.ts';
export { BLOCKING, ISLAND_PATHS, LANTERNQUAY_MAP, SEA_MAP } from './maps/lanternquay.ts';
export { NOTICES } from './notices.ts';
export {
  GHOSTS,
  type Ghost,
  GOOD_NIGHTS,
  ghostAt,
  LAST_STROKES,
  PAST_FOLK,
  SUNK_LAMPS,
  SUPPER_TALK,
  TOLLS,
} from './past.ts';
export { PUZZLES, QUESTS, REQUESTS } from './quests.ts';
export { RARITIES } from './rarities.ts';
export { REEL_RULES } from './reel.ts';
export { RODS } from './rods.ts';
export { SEA } from './sea.ts';
export { SHOPS } from './shops.ts';
export { SHRINE } from './shrine.ts';
export { SOCIAL } from './social.ts';
export type * from './socialTypes.ts';
export { TOWNSFOLK } from './townsfolk.ts';
export type {
  AquariumRules,
  Area,
  AreaId,
  AuraKind,
  AuraLayer,
  AuraShape,
  BagSize,
  Bait,
  Behaviour,
  BellRules,
  Boat,
  BoatDock,
  BoatFleet,
  Bobber,
  BookRules,
  CastRules,
  CharacterLook,
  Charm,
  Coat,
  Corner,
  DeckPiece,
  DeckPost,
  Decor,
  DecorKind,
  Earn,
  ExtraPart,
  FinLook,
  FishColors,
  FishFood,
  FishLook,
  FishSpecies,
  FloorRect,
  FlotsamRules,
  Footprints,
  GearEffect,
  GearEffectKind,
  GuideDoneBy,
  GuideMarker,
  GuideRules,
  GuideStep,
  Habitat,
  HallRoom,
  HiddenPlace,
  IslandMap,
  Levels,
  LevelUnlock,
  LookCatalogue,
  LookColourPart,
  LookPart,
  LookStyle,
  LookStylePart,
  MistRules,
  Mooring,
  NoticeRules,
  OrdinaryWeather,
  Place,
  Placement,
  Puzzle,
  Quest,
  QuestKind,
  QuestPrize,
  QuestSight,
  QuestSpot,
  QuestStep,
  QuestTask,
  RareWeather,
  Rarity,
  RarityId,
  ReelRules,
  Requester,
  RequestRules,
  Rod,
  RodPath,
  RodShop,
  RodStats,
  SeaPlace,
  SeaRules,
  Season,
  ShopRules,
  ShrineRules,
  Span,
  StatChange,
  Tank,
  TankHabitat,
  TimeOfDay,
  Title,
  TownsfolkRules,
  Townsperson,
  VariantLook,
  VariantRules,
  Way,
  WayKey,
  Weather,
  WeatherEffects,
  WeatherKind,
  WeatherRules,
  Wish,
  WorldRules,
} from './types.ts';
export {
  AREA_IDS,
  AURA_KINDS,
  AURA_SHAPES,
  BEHAVIOURS,
  BILL_SHAPES,
  BOAT_FLEETS,
  DECOR_KINDS,
  LOOK_COLOUR_PARTS,
  LOOK_STYLE_PARTS,
  ORDINARY_WEATHERS,
  RARE_WEATHERS,
  RARITY_IDS,
  SEASONS,
  SHELL_SHAPES,
  TIMES_OF_DAY,
  WEATHERS,
} from './types.ts';
export { VARIANTS } from './variants.ts';
export { WEATHER } from './weather.ts';
export { WORLD_RULES } from './world.ts';

/** Every species, area by area. A new area adds its list here. */
export const FISH: readonly FishSpecies[] = [
  ...LANTERNQUAY_FISH,
  ...CORAL_STEPS_FISH,
  ...MISTMERE_FEN_FISH,
  ...OPEN_SEA_FISH,
];
