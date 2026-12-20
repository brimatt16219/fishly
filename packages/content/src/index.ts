/**
 * The public half of the game data: what a browser may download. Names,
 * looks, rarity, weights, prices and rod stats.
 *
 * Nothing reachable from this file may import from `./secret`. A test checks
 * that, and that the client never asks for `@fishly/content/secret`.
 */
import { LANTERNQUAY_FISH } from './fish/lanternquay.ts';
import type { FishSpecies } from './types.ts';

export { AREAS } from './areas.ts';
export { CAST_RULES } from './cast.ts';
export { LEVELS } from './levels.ts';
export { RARITIES } from './rarities.ts';
export { REEL_RULES } from './reel.ts';
export { RODS } from './rods.ts';
export type {
  Area,
  AreaId,
  Behaviour,
  CastRules,
  FinLook,
  FishColors,
  FishLook,
  FishSpecies,
  Habitat,
  Levels,
  Rarity,
  RarityId,
  ReelRules,
  Rod,
  RodPath,
  RodStats,
  Season,
  TimeOfDay,
  Weather,
  WorldRules,
} from './types.ts';
export { AREA_IDS, RARITY_IDS, SEASONS, TIMES_OF_DAY, WEATHERS } from './types.ts';
export { WORLD_RULES } from './world.ts';

/** Every species, area by area. A new area adds its list here. */
export const FISH: readonly FishSpecies[] = [...LANTERNQUAY_FISH];
