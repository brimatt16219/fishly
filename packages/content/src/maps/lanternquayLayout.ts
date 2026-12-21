import { LOOKS } from '../looks.ts';
import type { Placement } from '../types.ts';

/**
 * Where everything stands on Lanternquay: a dock, a tackle shop on a rise, a
 * few houses and a lighthouse. This file is only a list. It is game data so
 * that the room can tell where players may walk (see `lanternquay.ts`); the
 * page builds the scene from it in `apps/client/src/scene/dockScene.ts`.
 *
 * x runs to the right and z towards the viewer; the dock leaves the island at
 * x = 2 and runs towards +z. Turns are in degrees: 0 faces +z, the open sea,
 * and 90 faces +x.
 */

/** Heights of the level places, in metres above the sea. */
export const SAND = 0.5;
export const LAWN = 0.95;
export const TERRACE = 1.65;
export const DECK = 0.8;
export const HEADLAND = 1.3;
/** The tops of the piles that stand up through the dock. */
const PILE = 1.3;
const END_PILE = 1.5;

/** One row of the lists below: model, x, height, z, turn in degrees, version, size. */
type Row = readonly [
  model: string,
  x: number,
  y: number,
  z: number,
  turn?: number,
  variant?: number,
  scale?: number,
  lean?: number,
];

function placements(rows: readonly Row[]): Placement[] {
  return rows.map(([model, x, y, z, turn = 0, variant = 0, scale = 1, lean = 0]) => ({
    model,
    variant,
    x,
    y,
    z,
    turn: (turn * Math.PI) / 180,
    scale,
    lean: (lean * Math.PI) / 180,
  }));
}

/** The wardrobe on Lanternquay, from the game data, facing the sea. */
function wardrobeRow(): Row {
  const wardrobe = LOOKS.wardrobes.find((one) => one.area === 'lanternquay');
  if (!wardrobe) throw new Error('Lanternquay has no wardrobe');
  return ['wardrobe', wardrobe.x, LAWN, wardrobe.z, 20];
}

/** The beach, the headland and the sea floor. */
export const SHORE = placements([['isle-shore', 0, 0, 0]]);
/** The grass, which stands on the sand. */
export const GREEN = placements([['isle-green', 0, SAND, 0]]);

/** Built things that can be walked on. */
export const WALKWAYS = placements([
  ['quay', 2, 0, 7.4],
  ['dock-straight', 2, 0, 10.4],
  ['dock-straight', 2, 0, 13.4],
  ['dock-straight', 2, 0, 16.4],
  ['dock-straight', 2, 0, 19.4],
  ['dock-straight', 2, 0, 22.4],
  ['dock-end', 2, 0, 25.7],
  ['stone-steps', -3.4, LAWN, 0.45],
]);

/**
 * Everything with a lamp, most important first: only the first few get a
 * light that shines on the ground, and how many depends on the quality level.
 * The rest still glow.
 */
export const LAMPS = placements([
  ['lantern-post', -0.4, DECK, 27.1],
  ['lantern-post', 1.0, DECK, 16.4],
  ['lantern-post', -0.9, DECK, 8.3],
  ['lantern-line', 2, LAWN, 5.5],
  ['lantern-post', 2.9, LAWN, 2.2],
  ['lantern-line', -3.6, TERRACE, -1.25],
  ['lantern-post', 3.0, DECK, 21.4],
  ['lantern-post', 4.9, DECK, 8.3],
  ['fishing-boat', -0.5, 0, 20.5],
  ['lantern-post', 4.4, DECK, 24.3],
  ['lantern-post', 3.3, LAWN, -1.7],
  ['lighthouse', 11, HEADLAND, -7.2, -30],
  ['lantern-post', -8.4, LAWN, 1.2],
]);

export const BUILDINGS = placements([
  ['tackle-shop', -3.9, TERRACE, -4.0],
  ['hut', 5.3, LAWN, -3.5, -35],
  ['shack', -6.3, LAWN, 2.2, 25, 0],
  ['shack', 2.2, LAWN, -7.2, 8, 1],
  ['well', 1.1, LAWN, 0.9, 20],
  ['fish-stall', 5.6, LAWN, 2.9, -90],
]);

export const PROPS = placements([
  // The end of the dock.
  ['crate', 3.9, DECK, 25.0, 17, 0],
  ['crate', 3.7, DECK, 26.1, -11, 1],
  ['barrel', 0.2, DECK, 26.6],
  ['fish-crate', 3.6, DECK, 27.1, 80],
  ['bucket', 0.9, DECK, 26.9, 29],
  ['rope-coil', -0.1, DECK, 25.4],
  ['crab-trap', -0.2, DECK, 24.5, 15, 1],
  ['gull', 4.6, END_PILE, 27.2, 140],
  ['gull', 3.1, PILE, 15.2, -60],
  ['gull', 0.9, PILE, 9.2, 100],
  // Along the dock.
  ['dock-post', 0.98, DECK, 12.6],
  ['dock-post', 3.02, DECK, 17.8],
  ['dock-post', 0.98, DECK, 22.8],
  ['rope-coil', 2.9, DECK, 13.0, 40],
  ['bucket', 1.1, DECK, 19.2, -50],
  // The quay.
  ['crate', -0.7, DECK, 6.6, 8, 0],
  ['crate', 0.2, DECK, 6.4, 24, 1],
  ['barrel', 4.7, DECK, 6.6],
  ['barrel', 5.1, DECK, 7.4],
  ['fish-crate', 3.9, DECK, 7.9, 10],
  ['crab-trap', 0.1, DECK, 8.2, -8, 0],
  ['anchor', 4.0, DECK, 6.3, 30],
  // The green behind the quay.
  ['signpost', 4.7, LAWN, 5.0, -20],
  ['bench', -1.2, LAWN, 4.8],
  // Where clothes are changed. Its place is game data: the server checks players stand by it.
  [...wardrobeRow()],
  ['bench', -0.5, LAWN, 1.3, 90],
  ['barrel', 4.6, LAWN, 3.9],
  ['fish-crate', 4.5, LAWN, 2.2, -80],
  ['crate', 6.4, LAWN, 1.3, 40, 1],
  ['fence', 7.2, LAWN, 0.2, 80],
  ['fence', 6.9, LAWN, 4.6, 55],
  ['log-pile', 7.5, LAWN, -2.0, 60],
  ['stump', 6.9, LAWN, -5.7],
  ['bucket', 1.9, LAWN, 0.5, 10],
  // The rise where the tackle shop stands.
  ['fence', -6.75, TERRACE, -1.3, -27],
  ['fence', -0.55, TERRACE, -1.6, 44],
  ['barrel', -1.5, TERRACE, -2.5],
  ['crate', -6.2, TERRACE, -1.9, -15, 0],
  ['net-rack', 0.0, TERRACE, -4.6, 75],
  // The beach to the west, where boats are pulled up.
  ['net-rack', -5.0, SAND, 7.3, 12],
  ['rowboat', -7.3, SAND + 0.16, 5.9, 125, 1, 1, 9],
  ['anchor', -4.4, SAND, 6.4, -40],
  ['crab-trap', -3.2, SAND, 7.6, 30, 1],
  ['crab-trap', -2.2, SAND, 7.9, -20, 0],
  ['barrel', -4.9, LAWN, 3.6],
  ['log-pile', -8.0, LAWN, -2.4, -20],
]);

/** Paving stones: from the quay to the well, then to the shop's steps and the hut. */
export const PATHS = placements([
  ['flagstone', 2.0, LAWN, 5.3, 0, 0],
  ['flagstone', 1.8, LAWN, 4.3, 70, 1],
  ['flagstone', 2.2, LAWN, 3.4, 200, 2],
  ['flagstone', 1.9, LAWN, 2.5, 130, 0],
  ['flagstone', 0.4, LAWN, 2.4, 20, 1],
  ['flagstone', -0.9, LAWN, 2.2, 300, 2],
  ['flagstone', -2.0, LAWN, 1.5, 90, 0],
  ['flagstone', -2.9, LAWN, 1.1, 160, 1],
  ['flagstone', 3.2, LAWN, 1.4, 240, 2],
  ['flagstone', 3.9, LAWN, 0.3, 40, 0],
  ['flagstone', 4.0, LAWN, -0.9, 110, 1],
  ['flagstone', 4.2, LAWN, -1.9, 10, 2],
  ['flagstone', 4.1, LAWN, 3.0, 280, 1],
  ['flagstone', -3.5, TERRACE, -1.5, 60, 0],
  ['flagstone', -3.8, TERRACE, -1.95, 190, 2],
]);

export const NATURE = placements([
  // Broad trees on the green.
  ['tree-round', 7.0, LAWN, 0.9, 0, 0],
  ['tree-round', -8.4, LAWN, -0.6, 90, 1],
  ['tree-round', 0.4, LAWN, -8.4, 200, 2],
  ['tree-round', 6.1, LAWN, -6.4, 40, 0, 0.9],
  ['tree-round', -4.2, LAWN, 4.3, 140, 1, 0.85],
  // Pines behind the shop.
  ['tree-pine', -7.3, TERRACE, -5.0, 0, 1],
  ['tree-pine', -5.5, TERRACE, -6.9, 0, 0],
  ['tree-pine', -1.2, TERRACE, -6.8, 0, 2],
  ['tree-pine', -0.3, TERRACE, -4.0, 0, 0, 0.85],
  ['tree-pine', -3.6, LAWN, -8.9, 0, 1, 0.9],
  ['tree-pine', 4.4, LAWN, -8.4, 0, 2],
  ['tree-pine', 12.9, HEADLAND, -5.3, 0, 2, 0.8],
  // Bushes and flowers.
  ['bush', -7.5, TERRACE, -2.7, 0, 0],
  ['bush', -0.2, TERRACE, -2.9, 80, 1],
  ['bush', 3.1, LAWN, 4.7, 30, 1],
  ['bush', 6.3, LAWN, 4.0, 200, 2],
  ['bush', -2.7, LAWN, 3.1, 120, 0],
  ['bush', 8.0, LAWN, -2.5, 60, 2],
  ['bush', -8.7, LAWN, -4.2, 10, 1],
  ['bush', 2.5, LAWN, -4.6, 250, 0],
  ['bush', -5.6, LAWN, -9.0, 100, 2],
  ['flowers', 0.2, LAWN, 0.3, 0, 0],
  ['flowers', 2.0, LAWN, 1.6, 50, 2],
  ['flowers', -1.9, LAWN, 2.6, 0, 1],
  ['flowers', 3.3, LAWN, -2.6, 90, 0],
  ['flowers', 6.6, LAWN, -1.2, 10, 2],
  ['flowers', 5.2, LAWN, 4.9, 0, 1],
  ['flowers', -5.3, TERRACE, -1.3, 0, 2],
  ['flowers', -1.7, TERRACE, -1.3, 70, 0],
  ['flowers', -7.0, LAWN, 0.4, 0, 1],
  ['flowers', 0.9, LAWN, -5.6, 30, 2],
  ['flowers', -3.4, LAWN, 5.2, 0, 0],
  // Rocks along the shore, and boulders standing in the sea.
  ['rock', -10.6, 0.25, 3.6, 0, 0],
  ['rock', -11.7, 0.05, -1.2, 80, 1],
  ['rock', 8.9, 0.3, 5.3, 30, 3],
  ['rock', 10.3, 0.1, 1.0, 200, 2],
  ['rock', -7.2, 0.2, -10.3, 10, 1],
  ['rock', 0.2, 0.15, -11.9, 150, 0],
  ['rock', 6.6, 0.35, 7.3, 60, 2],
  ['rock', -2.6, 0.35, 8.9, 300, 3],
  ['rock', -9.7, 0.3, -7.6, 90, 0],
  ['rock', 9.2, HEADLAND, -8.8, 0, 1],
  ['rock', 12.6, HEADLAND, -9.0, 120, 3],
  ['boulder', -13.8, -0.5, 5.8, 0, 0],
  ['boulder', 9.8, -0.6, 9.9, 100, 2],
  ['boulder', 13.4, -0.45, -1.8, 40, 1],
  ['boulder', 6.2, -0.3, -11.9, 220, 2],
  ['boulder', 15.2, -0.4, -7.8, 300, 0],
  ['boulder', -6.4, -0.7, 11.6, 170, 2, 0.8],
]);

/** Boats and buoys, afloat. */
export const AFLOAT = placements([
  ['rowboat', 0.05, 0, 13.6, 0, 0],
  ['rowboat', 4.0, 0, 18.9, 180, 2],
  ['buoy', 7.2, 0, 22.5],
  ['buoy', -5.8, 0, 27.6],
  ['buoy', 9.8, 0, 14.8],
  ['buoy', -4.6, 0, 15.2],
]);

/** Every list above, for checking them against the catalogue. */
export const ALL_PLACEMENTS: readonly Placement[] = [
  ...SHORE,
  ...GREEN,
  ...WALKWAYS,
  ...LAMPS,
  ...BUILDINGS,
  ...PROPS,
  ...PATHS,
  ...NATURE,
  ...AFLOAT,
];
