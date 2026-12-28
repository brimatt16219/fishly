import { LOOKS } from '../looks.ts';
import type { Footprints, Placement } from '../types.ts';
import footprints from './footprints.json' with { type: 'json' };
import shape from './lanternquay.json' with { type: 'json' };
import {
  ISLAND_AFLOAT,
  ISLAND_BUILDINGS,
  ISLAND_LAMPS,
  ISLAND_PATHS,
  ISLAND_PROPS,
  ISLAND_WALKWAYS,
} from './lanternquayIsland.ts';
import {
  CLIFF,
  DECK,
  LAWN,
  pathStones,
  placements,
  type Row,
  SAND,
  type Scatter,
  scatter,
  TERRACE,
} from './rows.ts';

/**
 * Where everything stands on Lanternquay. The old quay in the middle of the
 * north coast (the dock, the green, the tackle shop on its terrace) is listed
 * here; the rest of the island and its paths are in `lanternquayIsland.ts`;
 * the wood, meadows and rocks are scattered from a seed at the end of this
 * file. It is game data so that the room can tell where players may walk (see
 * `lanternquay.ts`); the page builds the scene from it in
 * `apps/client/src/scene/places.ts`.
 *
 * x runs to the right and z towards the viewer; the dock leaves the island at
 * x = 2 and runs towards +z. Turns are in degrees: 0 faces +z, the open sea,
 * and 90 faces +x.
 */

export { CLIFF, DECK, LAWN, SAND, TERRACE } from './rows.ts';

/** The tops of the piles that stand up through the dock. */
const PILE = 1.3;
const END_PILE = 1.5;

/** The wardrobe on Lanternquay, from the game data, among the market stalls, facing the lane. */
function wardrobeRow(): Row {
  const wardrobe = LOOKS.wardrobes.find((one) => one.area === 'lanternquay');
  if (!wardrobe) throw new Error('Lanternquay has no wardrobe');
  return ['wardrobe', wardrobe.x, LAWN, wardrobe.z, 90];
}

/** The beach and the sea floor. */
export const SHORE = placements([['isle-shore', 0, 0, 0]]);
/** The cliff in the north-east corner, where the lighthouse stands. */
export const CLIFF_FACES = placements([['isle-cliffs', 0, 0, 0]]);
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
  ...ISLAND_WALKWAYS,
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
  ['lighthouse', 37, CLIFF, -1, 20],
  ['lantern-post', -8.4, LAWN, 1.2],
  ...ISLAND_LAMPS,
]);

export const BUILDINGS = placements([
  ['tackle-shop', -3.9, TERRACE, -4.0],
  // Set back from the green, so the market lane passes its front.
  ['hut', 4.6, LAWN, -4.4, -35],
  ['shack', 2.2, LAWN, -7.2, 8, 1],
  ['well', 1.1, LAWN, 0.9, 20],
  ['fish-stall', 5.6, LAWN, 2.9, -90],
  ...ISLAND_BUILDINGS,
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
  ['bench', -0.6, LAWN, 0.9, 90],
  ['barrel', 4.6, LAWN, 3.9],
  ['fish-crate', 4.5, LAWN, 2.2, -80],
  ['crate', 6.4, LAWN, 1.3, 40, 1],
  ['fence', 7.2, LAWN, 0.2, 80],
  ['fence', 6.9, LAWN, 4.6, 55],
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
  ...ISLAND_PROPS,
]);

/**
 * Paving stones: from the quay to the well, then to the shop's steps and the
 * hut; and the paths in `lanternquayIsland.ts`.
 */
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
  ['flagstone', 3.9, LAWN, -2.8, 150, 0],
  ['flagstone', 4.1, LAWN, 3.0, 280, 1],
  ['flagstone', -3.5, TERRACE, -1.5, 60, 0],
  ['flagstone', -3.8, TERRACE, -1.95, 190, 2],
]).concat(ISLAND_PATHS.flatMap((path, index) => pathStones(path, LAWN, 100 + index)));

const PLACED_NATURE = placements([
  // Broad trees on the green.
  ['tree-round', 7.0, LAWN, 0.9, 0, 0],
  ['tree-round', -8.4, LAWN, -0.6, 90, 1],
  ['tree-round', 0.4, LAWN, -8.4, 200, 2],
  ['tree-round', 3.6, LAWN, -11.4, 40, 0, 0.9],
  ['tree-round', -4.2, LAWN, 4.3, 140, 1, 0.85],
  // Pines behind the shop.
  ['tree-pine', -7.3, TERRACE, -5.0, 0, 1],
  ['tree-pine', -5.5, TERRACE, -6.9, 0, 0],
  ['tree-pine', -1.2, TERRACE, -6.8, 0, 2],
  ['tree-pine', -0.3, TERRACE, -4.0, 0, 0, 0.85],
  ['tree-pine', -3.6, LAWN, -8.9, 0, 1, 0.9],
  ['tree-pine', 4.4, LAWN, -8.4, 0, 2],
  // Bushes and flowers.
  ['bush', -7.5, TERRACE, -2.7, 0, 0],
  ['bush', -0.2, TERRACE, -2.9, 80, 1],
  ['bush', 3.1, LAWN, 4.7, 30, 1],
  ['bush', 6.3, LAWN, 4.0, 200, 2],
  ['bush', -2.7, LAWN, 3.1, 120, 0],
  ['bush', 9.6, LAWN, -0.4, 60, 2],
  ['bush', -8.7, LAWN, -4.2, 10, 1],
  ['bush', 1.5, LAWN, -4.4, 250, 0],
  ['bush', -5.6, LAWN, -9.0, 100, 2],
  ['flowers', 0.2, LAWN, 0.3, 0, 0],
  ['flowers', 2.0, LAWN, 1.6, 50, 2],
  ['flowers', -1.9, LAWN, 2.6, 0, 1],
  ['flowers', 3.3, LAWN, -2.6, 90, 0],
  ['flowers', 8.4, LAWN, 0.9, 10, 2],
  ['flowers', 5.2, LAWN, 4.9, 0, 1],
  ['flowers', -5.3, TERRACE, -1.3, 0, 2],
  ['flowers', -1.7, TERRACE, -1.3, 70, 0],
  ['flowers', -6.6, LAWN, -0.6, 0, 1],
  ['flowers', 0.9, LAWN, -5.6, 30, 2],
  ['flowers', -3.4, LAWN, 5.2, 0, 0],
  // Rocks along the shore, and boulders standing in the sea.
  ['rock', 6.6, 0.35, 7.3, 60, 2],
  ['rock', -2.6, 0.35, 8.9, 300, 3],
  ['boulder', 9.8, -0.6, 9.9, 100, 2],
  ['boulder', -6.4, -0.7, 11.6, 170, 2, 0.8],
  // Boulders off the cliff and the open shores.
  ['boulder', 33, -0.6, 13, 40, 0],
  ['boulder', 44.4, -0.5, 4, 120, 1],
  ['boulder', 43.6, -0.6, -18, 200, 2],
  ['boulder', 41, -0.4, -36, 300, 1],
  ['boulder', 30, -0.5, -50, 20, 0],
  ['boulder', 14, -0.5, -55.6, 90, 2],
  ['boulder', -16, -0.6, -55, 250, 1, 0.9],
  ['boulder', -35, -0.5, -46, 10, 2],
  ['boulder', -43.4, -0.6, -24, 160, 0],
  ['boulder', -42.8, -0.4, -2, 70, 1],
  ['boulder', -36, -0.5, 10.8, 130, 2, 0.8],
  ['rock', 41.2, CLIFF, 1.4, 0, 1],
]);

/** Boats and buoys, afloat. */
export const AFLOAT = placements([
  ['rowboat', 0.05, 0, 13.6, 0, 0],
  ['buoy', 11.0, 0, 27.5],
  ['buoy', -8.4, 0, 25.6],
  ['buoy', -4.6, 0, 15.2],
  ...ISLAND_AFLOAT,
]);

/** Everything that stands before the wilds are scattered round it. */
const BUILT = [...WALKWAYS, ...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...PLACED_NATURE];

const cliffs = [shape.land.cliff] as unknown as Scatter['avoid'];
const lawn = shape.land.lawn as unknown as Scatter['area'];
const sand = shape.land.sand as unknown as Scatter['area'];
const terrace = shape.land.terrace as unknown as Scatter['area'];
/** The stream, the pond at its head and their sandy banks, where nothing grows. */
const STREAM: Scatter['area'] = [
  [-27, 8],
  [-27, -4.8],
  [-26.6, -10],
  [-26.2, -14.8],
  [-23.6, -19.6],
  [-18.8, -20.8],
  [-15.4, -21],
  [-14.3, -20.3],
  [-11.6, -22.9],
  [-8, -23.9],
  [-4.3, -22.9],
  [-1.7, -20.3],
  [-0.7, -16.6],
  [-1.7, -13],
  [-4.3, -10.3],
  [-8, -9.3],
  [-11.6, -10.3],
  [-14.3, -13],
  [-16.6, -12],
  [-16.8, -10.4],
  [-17.4, -5],
  [-17, 8],
];
const TREES = [
  ['tree-pine', 3],
  ['tree-round', 3],
] as const;
/** The wood in the south-west, round the head of the stream. */
const WOOD: Scatter['area'] = [
  [-37, -6],
  [-27.6, -6],
  [-27, -14],
  [-22, -19],
  [-15, -14],
  [-10, -20],
  [-8.4, -30],
  [-12, -40],
  [-20, -43],
  [-30, -38],
  [-36.4, -28],
  [-37.4, -16],
];
/** A grove between the stream's mouth and the west coast. */
const GROVE: Scatter['area'] = [
  [-35.4, 0.2],
  [-31.6, 3.6],
  [-28.4, 4.4],
  [-28.4, -1],
  [-33, -4.6],
  [-36.6, -4],
];
/** Before the door of the Lie-Down: no tree, or nobody sees who stands there. */
const SHED_YARD: Scatter['area'] = [
  [-41, -6],
  [-32.6, -6],
  [-32.6, 3.8],
  [-41, 3.8],
];
/** Open ground with a few trees: behind the old quay, east of the houses and south of the aquarium. */
const MEADOWS: readonly Scatter['area'][] = [
  [
    [-10, -9],
    [-1, -9.6],
    [-1.6, -22],
    [-6.6, -24],
    [-8, -34],
    [-6, -41],
    [-11, -41],
  ],
  [
    [28, -17],
    [37, -17],
    [37, -30],
    [31, -38],
    [24, -40],
    [22.6, -32],
    [28, -27],
  ],
  [
    [3, -30],
    [12, -30],
    [12, -38],
    [9, -42],
    [3, -41],
  ],
];
/** The top of the cliff, inside its edge. */
const CLIFF_TOP: Scatter['area'] = [
  [31.2, -14],
  [31.2, 6.4],
  [39.6, 5.6],
  [40.8, -11.6],
];

const WILDS: readonly Scatter[] = [
  {
    models: TREES,
    area: WOOD,
    avoid: [STREAM],
    y: LAWN,
    count: 46,
    // Trunks well apart, so players can walk between them and be seen.
    gap: 1.5,
    sizes: [0.85, 1.25],
    seed: 11,
  },
  {
    models: TREES,
    area: GROVE,
    avoid: [STREAM, SHED_YARD],
    y: LAWN,
    count: 7,
    gap: 1.5,
    sizes: [0.85, 1.15],
    seed: 12,
  },
  {
    models: [
      ['bush', 3],
      ['stump', 1],
      ['log-pile', 1],
    ],
    area: WOOD,
    avoid: [STREAM],
    y: LAWN,
    count: 22,
    gap: 0.3,
    sizes: [0.9, 1.1],
    seed: 13,
  },
  ...MEADOWS.map(
    (area, index): Scatter => ({
      models: [
        ['tree-round', 3],
        ['tree-pine', 3],
        ['bush', 3],
      ],
      area,
      avoid: [STREAM],
      y: LAWN,
      count: 9,
      gap: 2.2,
      sizes: [0.85, 1.15],
      seed: 14 + index,
    }),
  ),
  {
    models: [
      ['tree-pine', 3],
      ['bush', 3],
    ],
    area: CLIFF_TOP,
    avoid: [],
    y: CLIFF,
    count: 7,
    gap: 1.5,
    sizes: [0.8, 1],
    seed: 20,
  },
  // Bushes and flowers over all the grass, as thick as round the old quay's green.
  {
    models: [['bush', 3]],
    area: lawn,
    avoid: [STREAM, terrace, ...cliffs],
    y: LAWN,
    count: 40,
    gap: 1,
    sizes: [0.85, 1.1],
    seed: 21,
  },
  {
    models: [['flowers', 3]],
    area: lawn,
    avoid: [STREAM, terrace, ...cliffs],
    y: LAWN,
    count: 90,
    gap: 1,
    sizes: [0.9, 1.1],
    seed: 22,
  },
  // Rocks on the beaches: on the sand, off the grass and out of the stream.
  {
    models: [['rock', 4]],
    area: sand,
    avoid: [lawn, STREAM, ...cliffs],
    y: 0.35,
    count: 30,
    gap: 3,
    sizes: [0.8, 1.2],
    seed: 23,
  },
];

/** The trees, bushes, flowers and rocks scattered from a seed, each kept clear of the rest. */
export const SCATTERED: Placement[] = [];
for (const spec of WILDS) {
  SCATTERED.push(...scatter(spec, [...BUILT, ...SCATTERED], footprints as unknown as Footprints));
}
/** Every tree, bush, flower and rock: those placed by hand, then those scattered. */
export const NATURE: readonly Placement[] = [...PLACED_NATURE, ...SCATTERED];

/** Every list above, for checking them against the catalogue. */
export const ALL_PLACEMENTS: readonly Placement[] = [
  ...SHORE,
  ...CLIFF_FACES,
  ...GREEN,
  ...WALKWAYS,
  ...LAMPS,
  ...BUILDINGS,
  ...PROPS,
  ...PATHS,
  ...NATURE,
  ...AFLOAT,
];
