/**
 * Lanternquay as a place: what stands where (`lanternquayLayout.ts`), the
 * shape of the land, its walls and waters (`lanternquay.json`, which Blender
 * also reads to build the ground), and how much room each model takes up
 * (`footprints.json`, written by `pnpm models`).
 */
import type { Corner, Footprints, IslandMap } from '../types.ts';
import footprintsData from './footprints.json' with { type: 'json' };
import shape from './lanternquay.json' with { type: 'json' };
import { AFLOAT, BUILDINGS, LAMPS, NATURE, PROPS, WALKWAYS } from './lanternquayLayout.ts';

export { AQUARIUM, BOAT_DOCK, ISLAND_PATHS, STAIRS } from './lanternquayIsland.ts';
export * from './lanternquayLayout.ts';

/**
 * Models that stand in a player's way, and how much of the box each covers
 * at body height counts: a rock or a bush is round, so the corners of its box
 * are open, and a pine's low branches are no wall. Small things underfoot, such as buckets, flowers and paving,
 * block nothing.
 */
export const BLOCKING: Readonly<Record<string, number>> = {
  'tackle-shop': 1,
  hut: 1,
  'house-tall': 1,
  'house-narrow': 1,
  cottage: 1,
  warehouse: 1,
  'aquarium-hall': 1,
  harbourmaster: 1,
  'market-stall': 1,
  'notice-board': 1,
  'stone-wall': 1,
  shack: 1,
  lighthouse: 0.85,
  well: 1,
  'fish-stall': 1,
  wardrobe: 1,
  'net-rack': 1,
  crate: 1,
  barrel: 1,
  'fish-crate': 1,
  anchor: 1,
  bench: 1,
  fence: 1,
  'log-pile': 1,
  stump: 1,
  'crab-trap': 1,
  'dock-post': 1,
  rowboat: 1,
  signpost: 0.5,
  'lantern-post': 0.5,
  rock: 0.8,
  boulder: 0.8,
  bush: 0.5,
  'tree-round': 1,
  'tree-pine': 0.2,
};

type Outline = readonly Corner[];

export const LANTERNQUAY_MAP: IslandMap = {
  area: 'lanternquay',
  wade: shape.wade,
  openWater: shape.openWater,
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: shape.walls as unknown as readonly Outline[],
  waters: shape.waters as unknown as IslandMap['waters'],
  stillWaters: shape.still as unknown as readonly Outline[],
  walkways: WALKWAYS,
  // Boats afloat and the like are in the water already, where no one walks.
  obstacles: [...LAMPS, ...BUILDINGS, ...PROPS, ...NATURE, ...AFLOAT].filter(
    (spot) => spot.model in BLOCKING,
  ),
  blocking: BLOCKING,
  footprints: footprintsData as unknown as Footprints,
};
