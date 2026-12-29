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
  PAVED,
} from './lanternquayIsland.ts';
import { cornersOn, laidOn } from './quayPlaces.ts';
import {
  CLIFF,
  LAWN,
  pathStones,
  placements,
  type Row,
  SAND,
  type Scatter,
  scatter,
  seeded,
  TERRACE,
} from './rows.ts';

/**
 * Where everything stands on Lanternquay, as lists of placements. What is built
 * there is written district by district in `lanternquayIsland.ts`, round the
 * places named in `quayPlaces.ts`; here are the trees and rocks, those placed by
 * hand and those scattered from a seed. It is game data so that the room can
 * tell where players may walk (see `lanternquay.ts`); the page builds the scene
 * from it in `apps/client/src/scene/places.ts`.
 *
 * x runs east and z north, out to sea from the pier. Turns are in degrees: 0
 * faces north and 90 east.
 */

export { CLIFF, DECK, LAWN, SAND, TERRACE } from './rows.ts';

/** The wardrobe on Lanternquay, from the game data, beside the door of the clothes shop until that opens. */
function wardrobeRow(): Row {
  const wardrobe = LOOKS.wardrobes.find((one) => one.area === 'lanternquay');
  if (!wardrobe) throw new Error('Lanternquay has no wardrobe');
  return ['wardrobe', wardrobe.x, LAWN, wardrobe.z, 90];
}

/** The beach and the sea floor. */
export const SHORE = placements([['isle-shore', 0, 0, 0]]);
/** The cliff in the east, where the lighthouse stands. */
export const CLIFF_FACES = placements([['isle-cliffs', 0, 0, 0]]);
/** The grass, which stands on the sand. */
export const GREEN = placements([['isle-green', 0, SAND, 0]]);

/** Built things that can be walked on. */
export const WALKWAYS = placements(ISLAND_WALKWAYS);

/**
 * Everything with a lamp, most important first: only the first few get a
 * light that shines on the ground, and how many depends on the quality level.
 * The rest still glow.
 */
export const LAMPS = placements(ISLAND_LAMPS);

export const BUILDINGS = placements(ISLAND_BUILDINGS);

export const PROPS = placements([wardrobeRow(), ...ISLAND_PROPS]);

/** The paved ground, piece by piece: cobbles are turned about, so that no two lie alike. */
const PAVING = placements(
  PAVED.flatMap(({ model, x, z, across, down, variant }, index) => {
    const random = seeded(300 + index);
    return Array.from({ length: across * down }, (_, i): Row => {
      const [a, d] = [i % across, Math.floor(i / across)];
      return [
        model,
        x + (a - (across - 1) / 2) * 3,
        LAWN,
        z + (d - (down - 1) / 2) * 3,
        model === 'cobbles' ? Math.floor(random() * 4) * 90 : 0,
        variant ?? Math.floor(random() * 3),
      ];
    });
  }),
);

/** Whether a spot lies on paved ground, where a path needs no stones of its own. */
const paved = (x: number, z: number): boolean =>
  PAVING.some((one) => Math.abs(one.x - x) < 1.5 && Math.abs(one.z - z) < 1.5);

/** The paved ground, and the stones of the paths between. */
export const PATHS = [
  ...PAVING,
  ...ISLAND_PATHS.flatMap((path, index) => pathStones(path, LAWN, 100 + index)).filter(
    ({ x, z }) => !paved(x, z),
  ),
];

const PLACED_NATURE = placements([
  // The arrival quay: a tree on each side, and pines behind the tackle shop.
  ['tree-round', -18.6, LAWN, 25.4, 90, 1],
  ...laidOn<Row>('tackle', [
    ['tree-pine', -1.6, TERRACE, -2.9, 0, 0, 0.85],
    ['tree-pine', 2.7, TERRACE, -2.8, 0, 2, 0.9],
    ['tree-pine', 0.3, LAWN, -4.9, 0, 1, 0.9],
    ['bush', 3.7, TERRACE, -2.3, 0, 0],
    ['flowers', -1.4, TERRACE, 2.7, 0, 2],
    ['flowers', 2.2, TERRACE, 2.7, 70, 0],
    ['flowers', -2.7, LAWN, 4.3, 0, 1],
    ['flowers', 3, LAWN, 4.4, 0, 0],
  ]),
  ['bush', -2.6, LAWN, 29.2, 120, 0],
  ['bush', 5.6, LAWN, 28.2, 30, 1],
  ['flowers', -7.6, LAWN, 25.4, 0, 0],
  ['flowers', 3.2, LAWN, 25.4, 50, 2],
  ['flowers', 7, LAWN, 26.2, 10, 1],
  // Behind the street's two sides.
  ['tree-round', -8.2, LAWN, 9.2, 40, 0, 0.9],
  ['tree-round', -8.4, LAWN, -0.4, 200, 2],
  ['tree-round', 8.6, LAWN, -6.2, 0, 2],
  ['bush', -9.8, LAWN, 7.4, 10, 1],
  ['bush', 7.6, LAWN, 10.6, 250, 0],
  ['flowers', 6.8, LAWN, 2.6, 0, 1],
  ['flowers', -5.6, LAWN, 0.2, 40, 2],
  // Round the guild square, one at each corner that no way leaves by.
  ['tree-round', -10.4, LAWN, -18, 30, 0],
  ['tree-round', 8.4, LAWN, -16.6, 90, 1],
  ['tree-round', -8.8, LAWN, -6, 90, 1, 0.9],
  // The low door's garden and the harbour lane.
  ['tree-round', 16.6, LAWN, 13.4, 60, 2],
  ['tree-round', 25.6, LAWN, 4, 0, 1],
  ['tree-round', 17.8, LAWN, -5.2, 80, 0, 0.9],
  ['bush', 24.6, LAWN, 0.6, 30, 1],
  ['tree-pine', 32.6, LAWN, 4.6, 0, 2],
  ['tree-pine', 31, LAWN, -1.8, 0, 0],
  ['tree-pine', 33.6, LAWN, 9, 0, 1, 0.9],
  ['bush', 29.4, LAWN, 7.4, 60, 2],
  ['bush', 33.8, LAWN, -4.4, 200, 0],
  // The quiet quarter: fruit trees in the gardens, and one broad tree to a corner of the green.
  ['tree-round', 27.6, LAWN, -11, 0, 1, 0.9],
  ['tree-round', 34.4, LAWN, -26, 120, 0, 0.85],
  ['tree-round', 42.6, LAWN, -20.2, 0, 2],
  ['tree-round', 41, LAWN, -32, 0, 1],
  ['tree-round', 23.4, LAWN, -37.6, 0, 0],
  ['tree-pine', 34.6, LAWN, -35.4, 0, 1],
  ['tree-round', 10, LAWN, -21, 20, 2, 0.9],
  ['bush', 38.6, LAWN, -15.8, 0, 1],
  // Along the west road, between the caves' door and the wood.
  ['tree-round', -46.4, LAWN, 9.6, 0, 1, 0.9],
  ['tree-round', -37.6, LAWN, -1.4, 70, 2, 0.9],
  ['tree-pine', -49.6, LAWN, 1.2, 0, 1, 0.9],
  ['bush', -38.4, LAWN, -7.4, 30, 1],
  ['flowers', -39.6, LAWN, 0.6, 0, 2],
  ['flowers', -43, LAWN, -7, 0, 0],
  // On the cliff, behind the bench.
  ...laidOn<Row>('lighthouse', [['rock', 4.2, CLIFF, 2.4, 0, 1]]),
  // Rocks along the shore, and boulders standing in the sea round the whole coast.
  ['rock', 4.6, 0.35, 31, 60, 2],
  ['rock', -9.8, 0.35, 29.8, 300, 3],
  ['boulder', 7.4, -0.6, 34.8, 100, 2, 0.8],
  ['boulder', -9.4, -0.7, 34.4, 170, 2, 0.8],
  ['boulder', 49.6, -0.6, 24.6, 40, 0],
  ['boulder', 52.4, -0.5, 6, 120, 1],
  ['boulder', 52, -0.6, -16, 200, 2],
  ['boulder', 49, -0.4, -34, 300, 1],
  ['boulder', 35, -0.5, -46, 20, 0],
  ['boulder', 14, -0.5, -51.6, 90, 2],
  ['boulder', -16, -0.6, -51, 250, 1, 0.9],
  ['boulder', -40, -0.5, -42, 10, 2],
  ['boulder', -57, -0.6, -20, 160, 0],
  ['boulder', -56.4, -0.4, 2, 70, 1],
  ['boulder', -46.6, -0.5, 26, 130, 2, 0.8],
]);

/** Boats and buoys, afloat. */
export const AFLOAT = placements(ISLAND_AFLOAT);

/** Everything that stands before the wilds are scattered round it. */
const BUILT = [...WALKWAYS, ...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...PLACED_NATURE];

const cliffs = [shape.land.cliff] as unknown as Scatter['avoid'];
const lawn = shape.land.lawn as unknown as Scatter['area'];
const sand = shape.land.sand as unknown as Scatter['area'];
const terrace = shape.land.terrace as unknown as Scatter['area'];
/** The stream, the pond at its head and their sandy banks, where nothing grows. */
const STREAMS: readonly Scatter['area'][] = [
  [
    [-34.2, 30],
    [-22.4, 30],
    [-22.6, 14],
    [-25, 6],
    [-26.6, 0],
    [-35.8, 0],
    [-35.8, 6],
    [-34, 14],
  ],
  // The pond: a ring of corners round it.
  cornersOn(
    'pond',
    Array.from({ length: 12 }, (_, i): [number, number] => [
      Math.round(Math.cos((i / 6) * Math.PI) * 80) / 10,
      Math.round(Math.sin((i / 6) * Math.PI) * 80) / 10,
    ]),
  ),
];
const TREES = [
  ['tree-pine', 3],
  ['tree-round', 3],
] as const;
/** The wood in the south-west, south of the pond and along the west shore. */
const WOOD: Scatter['area'] = [
  [-49, -7],
  [-43, -7],
  [-39, -14],
  [-30, -14.6],
  [-22, -11.6],
  [-13.6, -17],
  [-11.4, -27],
  [-12, -36],
  [-20, -39],
  [-29, -36.6],
  [-41, -29],
  [-47.6, -20],
];
/** A grove between the stream's mouth and the caves' door. */
const GROVE: Scatter['area'] = [
  [-47.6, 7],
  [-44, 14],
  [-39.4, 20],
  [-35.6, 22.6],
  [-34.6, 14],
  [-36, 11],
  [-43.4, 9.6],
];
/** The clearings: before the Lie-Down no tree, or nobody sees who stands there, and the one by the west shore. */
const CLEARINGS: readonly Scatter['area'][] = [
  cornersOn('lieDown', [
    [-4, -3],
    [4, -3],
    [4, 6.4],
    [-4, 6.4],
  ]),
  cornersOn('clearing', [
    [-5.4, -5],
    [4, -5],
    [4, 6],
    [-5.4, 6],
  ]),
];
/** Open ground with a few trees. */
const MEADOWS: readonly Scatter['area'][] = [
  // Between the street and the pond.
  [
    [-19.6, 10],
    [-10, 12],
    [-9.4, 4],
    [-9.4, -9],
    [-20, -5],
  ],
  // South of the guild square, west of the hall.
  [
    [-10, -18],
    [-9.4, -31],
    [-4, -31.4],
    [-1, -37.6],
    [-11, -38.6],
    [-12.4, -24],
  ],
  // Between the hall and the quiet quarter.
  [
    [6.4, -13],
    [10.6, -13],
    [10.6, -34],
    [8, -38],
    [3.6, -38],
    [6.6, -28],
  ],
  // The south-east coast.
  [
    [36, -31],
    [43, -31],
    [39, -35],
    [30, -38.6],
    [23, -39],
    [24, -37],
    [34, -36.8],
  ],
];
/** The top of the cliff, inside its edge. */
const CLIFF_TOP: Scatter['area'] = cornersOn('lighthouse', [
  [-5.8, -13],
  [-5.8, 7.4],
  [2.6, 6.6],
  [3.8, -10.6],
]);

const WILDS: readonly Scatter[] = [
  {
    models: TREES,
    area: WOOD,
    avoid: [...STREAMS, ...CLEARINGS],
    y: LAWN,
    count: 50,
    // Trunks well apart, so players can walk between them and be seen.
    gap: 1.5,
    sizes: [0.85, 1.25],
    seed: 11,
  },
  {
    models: TREES,
    area: GROVE,
    avoid: STREAMS,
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
    avoid: [...STREAMS, ...CLEARINGS],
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
      avoid: [...STREAMS, ...CLEARINGS],
      y: LAWN,
      count: 8,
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
    avoid: [...STREAMS, terrace, ...cliffs],
    y: LAWN,
    count: 52,
    gap: 1,
    sizes: [0.85, 1.1],
    seed: 21,
  },
  {
    models: [['flowers', 3]],
    area: lawn,
    avoid: [...STREAMS, terrace, ...cliffs],
    y: LAWN,
    count: 130,
    gap: 1,
    sizes: [0.9, 1.1],
    seed: 22,
  },
  // Rocks on the beaches: on the sand, off the grass and out of the stream.
  {
    models: [['rock', 4]],
    area: sand,
    avoid: [lawn, ...STREAMS, ...cliffs],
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
