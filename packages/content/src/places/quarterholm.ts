/**
 * Quarterholm (task 4.7): a round island cut like a cake, a season to each
 * quarter whatever the season is elsewhere. Its outlines are in
 * `quarterholm.json`, which Blender reads too (`place_quarterholm.py`).
 *
 * Two lines of kerb stones cut it, along x and along z, and the pier runs in
 * along one of them, so that the first picture has a summer on its right and an
 * autumn on its left, with snow beyond. Where the lines cross is a basin under
 * a lid (`quarterholm.ts`). Whatever is tall stands far back in its quarter, for
 * the first camera looks from +x and +z.
 */

import { edgeWalls, sideWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { DECK, LAWN, placements, type Row, SAND, scatter } from '../maps/rows.ts';
import type { Corner, Footprints, Placement, Season } from '../types.ts';
import shape from './quarterholm.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const QUARTERHOLM_AT = { x: -470, z: -478 } as const;
/** How high the water of its ponds lies, and that of the basin in the middle, inside its rim. */
const POND_AT = 0.76;
export const BASIN = { water: LAWN + 0.42, lid: LAWN + 0.52, rim: 2.42 } as const;
/** Where the vane stands that points to the season of the world. */
export const VANE = { x: -3.3, z: -3.3, top: LAWN + 2.24 } as const;

const land = shape.land as unknown as Record<'sand' | 'lawn', readonly Corner[]>;
const pools = shape.pools as unknown as Record<Season, readonly Corner[]>;
const basin = shape.basin as unknown as readonly Corner[];

/** A stair of a hill is as wide as this. */
const STEP = 1.8;
/**
 * Three quarters have a hill at their far edge, each with a short stair on the
 * side of the middle: the highest in winter, the lowest in autumn. Summer lies
 * nearest to the first camera and stays flat.
 */
export const HILLS = (['winter', 'spring', 'autumn'] as const).map((season) => {
  const { rise, stair } = shape.hills[season];
  const { x, z, length } = stair;
  // It goes up towards the shore, which in spring is on the other side.
  const out = Math.sign(x);
  return {
    season,
    top: LAWN + rise,
    outline: shape.hills[season].outline as unknown as readonly Corner[],
    stair: { x, z, width: length, depth: STEP },
    gap: { x: x + (out * length) / 2, z, width: 1.2, depth: STEP },
    turn: out < 0 ? 0 : 180,
  };
});
const HILL = Object.fromEntries(HILLS.map(({ season, top }) => [season, top])) as Record<
  (typeof HILLS)[number]['season'],
  number
>;

const WALKWAYS: readonly Row[] = [
  ['dock-straight', 0, 0, 24.9],
  ['dock-straight', 0, 0, 27.9],
  ['dock-end', 0, 0, 31.2],
  ...HILLS.map(({ stair, turn }, i): Row => ['quarter-steps', stair.x, LAWN, stair.z, turn, i]),
];

/** The four lines, each from the ring round the basin to the shore: the version, and which way it runs. */
const KERBS: readonly Row[] = (
  [
    [0, 1, 0],
    [0, -1, 2],
    [1, 0, 3],
    [-1, 0, 1],
  ] as const
).flatMap(([x, z, kerb]) =>
  Array.from({ length: 12 }, (_, i): Row => {
    const along = 5.6 + i * 1.5;
    const y = along < 19 ? LAWN - 0.02 : SAND - 0.02;
    return ['quarter-kerb', x * along, y, z * along, z === 0 ? 90 : 0, kerb];
  }),
);

const LAMPS: readonly Row[] = [
  ['lantern-post', 1.2, DECK, 30.8],
  ['lantern-post', -1.6, LAWN, 17.2],
  ['lantern-post', 5.4, LAWN, -1.4],
  ['lantern-post', -5.6, LAWN, 1.6],
  ['ice-tent', -14.6, LAWN, -12.8, 38],
  ['quarter-lantern', -15.6, HILL.winter, -2.2, 45, 0],
  ['quarter-lantern', 15.2, HILL.spring, -5.6, 45, 1],
  ['quarter-lantern', -15.0, HILL.autumn, 9.0, 45, 2],
];

const THINGS: readonly Row[] = [
  ['odd-basin', 0, LAWN, 0],
  ['season-vane', VANE.x, LAWN, VANE.z],
  ['landing-bell', 2.6, SAND, 21.2, -15],

  // Summer, to the right of the pier: low things, for it lies nearest to the camera.
  ['straw-hive', 16.0, LAWN, 6.4, 30, 0],
  ['straw-hive', 17.2, LAWN, 4.6, 48, 1],
  ['hay-cock', 5.0, LAWN, 15.8, 200],
  ['hay-cock', 16.4, LAWN, 9.4, 80, 0, 0.8],
  ['summer-tree', 14.6, LAWN, 2.6, 30, 0, 0.92],
  ['deck-chair', 11.8, LAWN, 14.4, 20],
  ['sunflowers', 4.0, LAWN, 13.0, 0, 0],
  ['sunflowers', 5.2, LAWN, 12.2, 0, 1],
  ['sunflowers', 4.4, LAWN, 11.2, 20, 2],
  ['summer-wheat', 7.4, LAWN, 16.0, 10, 0],
  ['summer-wheat', 9.0, LAWN, 16.4, 100, 1],
  ['summer-wheat', 7.8, LAWN, 17.4, 40, 2],
  ['summer-wheat', 5.4, LAWN, 3.4, 60, 1],
  ['summer-wheat', 6.6, LAWN, 2.4, 10, 0],
  ['pond-petals', 8.0, POND_AT, 8.0, 0, 1],
  ['pond-petals', 11.2, POND_AT, 10.4, 80, 1],

  // Autumn, to its left.
  ['maple-tree', -13.6, LAWN, 13.0, 20, 0],
  ['maple-tree', -16.4, HILL.autumn, 8.2, 60, 1],
  ['maple-tree', -9.4, LAWN, 16.6, 0, 2],
  ['maple-tree', -14.8, LAWN, 2.8, 100, 3],
  ['maple-tree', -4.6, LAWN, 3.6, 40, 2, 0.8],
  ['toadstools', -12.4, LAWN, 2.4, 30, 0],
  ['toadstools', -5.4, LAWN, 13.2, 0, 1],
  ['toadstools', -17.4, HILL.autumn, 5.2, 80, 1],
  ['leaf-heap', -3.0, LAWN, 13.0, 0, 0],
  ['leaf-heap', -5.2, LAWN, 16.0, 40, 1],
  ['leaf-barrow', -4.8, LAWN, 11.0, 200],
  ['pumpkins', -7.2, LAWN, 14.2, 20, 0],
  ['pumpkins', -8.0, LAWN, 3.8, 60, 1],
  ['pond-petals', -8.4, POND_AT, 10.6, 0, 2],
  ['pond-petals', -10.6, POND_AT, 8.4, 70, 2],
  ['pond-petals', -9.6, POND_AT, 11.4, 200, 2],

  // Winter, beyond: the tallest, as a wall of snow behind all the rest.
  ['snow-pine', -5.0, LAWN, -17.0, 0, 1],
  ['snow-pine', -8.2, LAWN, -16.6, 40, 0],
  ['snow-pine', -11.4, LAWN, -15.4, 80, 1],
  ['snow-pine', -16.6, HILL.winter, -8.4, 20, 1],
  ['snow-pine', -17.6, HILL.winter, -5.0, 60, 0],
  ['snow-pine', -18.2, HILL.winter, -2.4, 0, 2],
  ['snow-pine', -3.0, LAWN, -14.0, 50, 2],
  ['snowman', -5.6, LAWN, -12.8, 40],
  // The gap to the rest of it (`insides/restOfWinter.ts`).
  ['snow-gap', -8.9, LAWN, -14.2, 0],
  ['ice-stool', -12.6, LAWN, -5.4, 20],
  ['fish-crate', -11.8, LAWN, -5.2, 25],
  ['fish-crate', -10.8, LAWN, -5.0, -10],
  ['sledge', -6.2, LAWN, -4.0, 120],
  ['ice-rock', -14.4, SAND, -17.6, 0, 0],
  ['ice-rock', -20.6, SAND, -9.4, 60, 1],
  ['ice-rock', -7.6, SAND, -21.8, 90, 2],

  // Spring, to the right of the snow.
  ['spring-cherry', 5.0, LAWN, -16.4, 0, 1],
  ['spring-cherry', 9.4, LAWN, -15.8, 60, 0],
  ['spring-cherry', 14.0, LAWN, -12.8, 20, 1],
  ['spring-cherry', 16.2, HILL.spring, -8.4, 80, 2],
  ['spring-cherry', 4.4, LAWN, -9.6, 10, 2, 0.86],
  ['spring-nest', 17.2, HILL.spring, -3.0, 40],
  ['spring-lamb', 5.8, LAWN, -3.8, 200, 0],
  ['spring-lamb', 7.2, LAWN, -3.2, 60, 1],
  ['spring-lamb', 16.8, HILL.spring, -5.2, 300, 1, 0.9],
  ['tulips', 6.2, LAWN, -6.0, 0, 0],
  ['tulips', 7.4, LAWN, -5.4, 20, 1],
  ['tulips', 8.7, LAWN, -5.0, 0, 2],
  ['tulips', 5.4, LAWN, -7.2, 60, 3],
  ['tulips', 10.0, LAWN, -4.8, 0, 3],
  ['tulips', 14.6, HILL.spring, -8.0, 50, 0],
  ['pond-petals', 8.4, POND_AT, -9.6, 0, 0],
  ['pond-petals', 10.8, POND_AT, -8.6, 60, 0],
  ['pond-petals', 9.6, POND_AT, -11.0, 170, 0],

  // What the island keeps to itself, where winter ends (`quarterholmFolk.ts`).
  ['mud-boot', 1.0, SAND, -21.0, 20, 0],

  // On the shore.
  ['deck-chair', 16.6, SAND, 14.2, 60],
  ['shells', 13.0, SAND, 17.6, 0],
  ['driftwood', -14.4, SAND, 16.0, 40, 1],
  ['rowboat', -9.6, SAND, 19.8, 70, 0],
  ['rock', 20.6, SAND - 0.2, -6.0, 30, 3],
  ['rock', 18.4, SAND - 0.2, -11.6, 80, 1],
];

const placed: Placement[] = [
  ...placements([...WALKWAYS, ...LAMPS, ...THINGS]),
  // Nothing stands on a line, or beside one.
  ...placements(KERBS).map((kerb) => ({ ...kerb, model: 'flagstone', variant: 0 })),
];
const footprints = footprintsData as unknown as Footprints;
const quarter = (sx: number, sz: number): readonly Corner[] => [
  [0, 0],
  [sx * 30, 0],
  [sx * 30, sz * 30],
  [0, sz * 30],
];
const others = (sx: number, sz: number) =>
  [quarter(1, 1), quarter(-1, 1), quarter(-1, -1), quarter(1, -1)].filter(
    ([, x, , z]) => x?.[0] !== sx * 30 || z?.[1] !== sz * 30,
  );
const grown = (
  sx: number,
  sz: number,
  seed: number,
  count: number,
  models: readonly (readonly [string, number])[],
): Placement[] =>
  scatter(
    {
      models,
      area: land.lawn,
      avoid: [
        ...Object.values(pools),
        ...HILLS.map(({ outline }) => outline),
        shape.ice as unknown as Corner[],
        ...others(sx, sz),
      ],
      y: LAWN,
      count,
      gap: 0.35,
      sizes: [0.8, 1.1],
      seed,
    },
    placed,
    footprints,
  );
const GROWN = [
  ...grown(1, 1, 471, 9, [
    ['summer-wheat', 3],
    ['summer-wheat', 3],
    ['flowers', 3],
  ]),
  ...grown(-1, 1, 472, 7, [
    ['toadstools', 1],
    ['leaf-heap', 1],
  ]).map((spot) => ({ ...spot, variant: 1 })),
  ...grown(1, -1, 473, 14, [['tulips', 4]]),
];

const asRow = ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }: Placement): Row => [
  model,
  x,
  y,
  z,
  (turn * 180) / Math.PI,
  variant,
  scale,
];

const HABITATS: Readonly<Record<Season, string>> = {
  spring: 'blossom-pond',
  summer: 'midsummer-pool',
  autumn: 'leaffall-tarn',
  winter: 'ice-hole',
};

export const QUARTERHOLM: PlaceData = {
  sea: {
    id: 'quarterholm',
    name: 'Quarterholm',
    note: 'Four seasons side by side, all year. Fish round all of them, and a day is left over.',
    ...QUARTERHOLM_AT,
    radius: 38,
    // Summer, spring, winter and autumn, on from the corner between +z and +x.
    sky: { season: ['summer', 'spring', 'winter', 'autumn'], turned: 45 },
  },
  area: 'far-isles',
  shore: [
    ['isle-quarterholm', 0, 0, 0],
    ['isle-quarterholm-ponds', 0, 0, 0],
    ['isle-quarterholm-ring', 0, LAWN, 0],
  ],
  cliffs: [['isle-quarterholm-hills', 0, 0, 0]],
  lawn: [['isle-quarterholm-green', 0, 0, 0]],
  walkways: WALKWAYS,
  lamps: LAMPS,
  things: [...KERBS, ...THINGS, ...GROWN.map(asRow)],
  afloat: [
    ['buoy', 9, 0, 33],
    ['ice-floe', -21.6, 0, -18.6, 20, 0],
    ['ice-floe', -28.2, 0, -8.4, 80, 1],
    ['ice-floe', -12.4, 0, -27.4, 140, 2],
    ['ice-floe', -25.6, 0, -14.0, 200, 1],
    ['ice-floe', -5.2, 0, -29.6, 60, 0],
    ['rock', 26.4, -0.3, -9.0, 60, 3, 1.4],
    ['rock', -26.2, -0.3, 11.0, 0, 1, 1.5],
  ],
  land,
  walls: [
    ...[...Object.values(pools), basin.map(([x, z]): Corner => [x * 1.2, z * 1.2])].flatMap(
      (outline) => edgeWalls(outline, []),
    ),
    ...HILLS.flatMap(({ outline, gap, stair }) => [
      ...edgeWalls(outline, [gap]),
      ...sideWalls(stair, 'x'),
    ]),
  ],
  terraces: HILLS.map(({ top, outline }) => ({ y: top, outline })),
  waters: [],
  pools: [
    ...(Object.keys(HABITATS) as Season[]).map((season) => ({
      habitat: HABITATS[season],
      y: POND_AT,
      outline: pools[season],
    })),
    { habitat: 'odd-day', y: BASIN.water, outline: basin },
  ],
  blocking: {
    'quarter-lantern': 0.5,
    'season-vane': 0.9,
    'spring-cherry': 0.14,
    'maple-tree': 0.14,
    'summer-tree': 0.2,
    'snow-pine': 0.3,
    'spring-nest': 0.4,
    'straw-hive': 0.95,
    'hay-cock': 0.6,
    'deck-chair': 0.8,
    toadstools: 0.5,
    'leaf-barrow': 0.75,
    pumpkins: 0.7,
    snowman: 0.5,
    'ice-tent': 0.85,
    'snow-gap': 0.9,
    'ice-stool': 0.8,
    sledge: 0.9,
    'ice-rock': 0.7,
  },
  dock: {
    x: 1.6,
    z: 21.9,
    reach: 2.4,
    name: 'Quarterholm',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 29.3, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 35.9, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
