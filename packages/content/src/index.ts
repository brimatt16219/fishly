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
export { RARITIES } from './rarities.ts';
export { RODS } from './rods.ts';
export type {
  Area,
  AreaId,
  FinLook,
  FishColors,
  FishLook,
  FishSpecies,
  Habitat,
  Rarity,
  RarityId,
  Rod,
  RodPath,
  RodStats,
} from './types.ts';
export { AREA_IDS, RARITY_IDS } from './types.ts';

/** Every species, area by area. A new area adds its list here. */
export const FISH: readonly FishSpecies[] = [...LANTERNQUAY_FISH];
