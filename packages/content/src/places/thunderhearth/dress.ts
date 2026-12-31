import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { offJetty } from '../simmerdown/at.ts';
import { clear } from '../swelter/shape.ts';
import {
  HEARTH,
  HOUSES,
  JETTY,
  LEVEL,
  MAST,
  PINS,
  RINGING,
  SHOP,
  SPLASH,
  SPOTS,
  VENTS,
} from './at.ts';
import { BELLS } from './old.ts';
import { heightAt, LANDINGS, LAVA, type Outline, ROADS, SHAPE } from './shape.ts';

/**
 * What stands on Thunderhearth: the houses of Emberwick, the great splash and the great rod, the
 * Organ, and whatever grows in warm ash. A row's height is that of the ground at its spot.
 */
const { ash: ASH, sand: SAND } = LEVEL;
const on = (
  model: string,
  x: number,
  z: number,
  turn = 0,
  variant = 0,
  size = 1,
  lift = 0,
): Row => [model, x, (heightAt(x, z) ?? ASH) + lift, z, turn, variant, size];

const LAMP_SPOTS: readonly Corner[] = [
  // From the landing to Emberwick, and on up to the first stairs.
  [-7.6, 87],
  [-1.6, 78],
  [-10.6, 72.6],
  [-9.2, 62.8],
  [-22, 56.8],
  [-26.4, 44],
  [-26.6, 30.4],
  [-34.2, 14.6],
  [-52, 15.6],
  [-73.6, -6.4],
  [-88.2, -21],
  [-71.4, -18.4],
  [-56.6, 5.4],
  [-30.2, 10],
  [-40, 6],
  [-66.6, -14],
  [-59.6, -24.6],
  [-33.4, -0.6],
  // Along the gorge and over it.
  [0.6, 61.6],
  [13.8, 63.2],
  [8.4, 45],
  [15.4, 37],
  [35.6, 30],
  [49, 17.6],
  [66.4, 17.6],
  [79, 24.4],
  [29, 84],
  // The Glasswood, and up to Copperwood.
  [55.4, -9.4],
  [54.6, -27],
  [48.6, -38],
  [66, -40.4],
  [77, -51],
  [41, -9],
  [20.6, -40],
  [5.4, -57],
  // The Organ and the back way.
  [-1.4, -71],
  [15.6, -78.6],
  [-9, -78.6],
  [-29, -80],
  [-58, -80.6],
  [-80.6, -61],
  [-90, -33],
  [-90, -4],
  [-89.6, 30.6],
  [-68.6, 53],
  [-46, 58.6],
  // The garden and its terraces.
  [-48.8, 42.4],
  [-68.8, 41.2],
  [-69, 33.6],
];
export const LAMPS: readonly Row[] = [
  ...LAMP_SPOTS.map(([x, z]) => on('flint-lamp', x, z)),
  on('flint-stall', SHOP.x, SHOP.z, SHOP.turn),
  on('flint-hearth', HEARTH.x, HEARTH.z),
];

export const THINGS: readonly Row[] = [
  ...BELLS,
  ['landing-bell', offJetty(JETTY, 3.2, -2.4).x, SAND, offJetty(JETTY, 3.2, -2.4).z, -20],
  // Windows glow by themselves, without a light of their own.
  ...HOUSES.map(([x, z, turn, which]) => on('flint-house', x, z, turn, which)),
  on('flint-awning', -20.6, 53, -10, 1),
  on('flint-awning', -30.6, 65.6, 0, 0),
  // The landmarks.
  ['flint-organ', 0, LEVEL.pipes, -92.4],
  on('flint-splash', SPLASH.x, SPLASH.z, 0, 0, 0.84),
  on('flint-mast', MAST.x, MAST.z),
  ...PINS.map(({ x, z, kind }) => on('flint-pin', x, z, kind * 40, kind)),
  ...VENTS.map(([x, z, which], i) => on('flint-vent', x, z, i * 50, which)),
  // The seven that ring, each with its own note.
  ...RINGING.map(({ x, z }, i) => on('flint-ringing', x, z, i * 51, i)),
  // Along the black shore: a ship that is half glass, trees that came by sea, and what the tide leaves.
  on('flint-wreck', -64, 69, -33),
  on('flint-driftwood', -42, 81, 20, 0),
  on('flint-driftwood', -90.4, 41, 80, 1),
  on('flint-driftwood', 90, -26, 70, 0),
  on('flint-driftwood', 55, -89, 10, 1),
  on('flint-driftwood', -97, -38, 95, 0),
  on('flint-driftwood', 11, 89.4, 5, 1),
  on('flint-pool', -49.6, 75.6, 0, 1),
  on('flint-pool', -77, 60.6, 60, 0),
  on('flint-pool', -34, 82.6, 30, 2),
  on('flint-pool', 95.6, -11, 0, 1),
  on('flint-pool', 93.4, -19, 70, 0),
  on('flint-pool', 83, -33, 20, 2),
  on('flint-pool', 44, -92, 0, 0),
  on('flint-pool', -75, -75.4, 40, 2),
  // Lesser vents, along the back way and on the shelves of the mountain.
  on('flint-horn', -50, -91, 0, 0),
  on('flint-horn', -69.6, -84.6, 60, 1),
  on('flint-horn', -95, -45, 20, 1, 0.9),
  on('flint-horn', 34, -28, 0, 2),
  on('flint-horn', 40.4, -34, 60, 1),
  on('flint-horn', 14, -46.8, 0, 1, 0.9),
  on('flint-horn', -86, -8, 0, 1, 0.8),
  on('flint-horn', -45.6, 68.4, 90, 1, 1),
  on('flint-horn', 44, 8.6, 90, 0, 0.9),
  // Seats: by the lake, on the brow, by the cove, at the Organ and at home.
  on('flint-bench', -4, 23, 160),
  on('flint-bench', 3, 23.6, 190),
  on('flint-bench', -28, -2, 60),
  on('flint-bench', 71, -40.6, 100),
  on('flint-bench', -3, -73.8, 180),
  on('flint-bench', -20.4, 66.4, 142),
  on('flint-bench', -12.2, 65.6, 232),
  on('flint-bench', -50, 72, 200),
];

const STACKS: readonly (readonly [number, number, number, number])[] = [
  [33, 106, 0, 0.9],
  [-22, 100, 2, 1.1],
  [-38, 97, 0, 0.9],
  [97, 44, 0, 1],
  [104, 32, 3, 1],
  [101, -32, 0, 0.9],
  [94, -72, 1, 1],
  [84, -84, 3, 1],
  [70, -95, 0, 1.1],
  [44, -104, 1, 1],
  [28, -105, 2, 1.2],
  [-14, -107, 3, 1],
  [-30, -104, 1, 1],
  [-52, -101, 0, 1],
  [-78, -88, 3, 1.1],
  [-92, -76, 1, 1],
  [-104, -60, 0, 1],
  [-107, -36, 3, 1],
  [-108, -4, 0, 1],
  [-106, 34, 2, 1.1],
];
/** Columns that stand in the sea round the island. */
export const AFLOAT: readonly Row[] = [
  // The needle in the south-east: a stack that was struck until its upper half was glass.
  ['flint-needle', 42, 0, 103, 200],
  ...STACKS.map(([x, z, which, size], i): Row => ['flint-stack', x, 0, z, i * 67, which, size]),
];

// --- What grows ----------------------------------------------------------------------------------

/** A way as a row of squares, to keep it clear. */
const along = (road: readonly Corner[], half: number): Outline[] =>
  road.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = road[i] ?? [bx, bz];
    const count = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / half));
    return Array.from({ length: count + 1 }, (_, k) =>
      clear(ax + ((bx - ax) * k) / count, az + ((bz - az) * k) / count, half),
    );
  });
const { glasswrack, copperwood } = SPOTS;
const garden = SPOTS['cinderbloom-beds'];
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.3)),
  ...LANDINGS,
  ...LAVA,
  ...SHAPE.trees.map(({ x, z }) => clear(x, z + 2.6, 4, 6)),
  clear(MAST.x, MAST.z, 4),
  clear(SPLASH.x, SPLASH.z, 8),
  clear(SPLASH.x, SPLASH.z + 7, 3, 4),
  clear(garden.x, garden.z, 10.4),
  clear(glasswrack.x, glasswrack.z - 1, 12, 9.6),
  clear(copperwood.x, copperwood.z, 6.6, 8),
  clear(SHOP.x, SHOP.z + 2, 4, 4),
  clear(HEARTH.x, HEARTH.z, HEARTH.far),
  ...PINS.map(({ x, z }) => clear(x, z, 2.6)),
  ...RINGING.map(({ x, z }) => clear(x, z, 2)),
  // The rim of the lake, for whoever fishes there, and the raft's landing.
  clear(6, 20, 13, 3.6),
  clear(23, -4, 3.4, 8),
  clear(32, 82, 5, 4),
  clear(0, -92, 13, 3),
];
const STANDING = placements([...LAMPS, ...THINGS]);
const FOOTPRINTS = footprintsData as unknown as Footprints;
type Kinds = readonly (readonly [string, number])[];
const circle = (x: number, z: number, long: number, wide: number, turn: number): Outline => {
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  return Array.from({ length: 14 }, (_, i): Corner => {
    const a = (i / 14) * Math.PI * 2;
    const [u, w] = [Math.sin(a) * wide, Math.cos(a) * long];
    return [x + u * cos + w * sin, z + w * cos - u * sin];
  });
};
/** Whether the ground lies level so far round a spot. */
const isLevel = (x: number, z: number, far: number): boolean => {
  const y = heightAt(x, z);
  return (
    y !== undefined &&
    [
      [far, 0],
      [-far, 0],
      [0, far],
      [0, -far],
    ].every(([dx = 0, dz = 0]) => heightAt(x + dx, z + dz) === y)
  );
};
/** Things strewn over an outline, each at the height of its own spot. */
const strewn = (
  area: Outline,
  models: Kinds,
  count: number,
  seed: number,
  sizes: readonly [number, number],
  level: number,
  avoid: readonly Outline[] = [],
  gap = 0.3,
): Row[] =>
  scatter(
    { models, area, avoid: [...KEPT, ...avoid], y: 0, count, gap, sizes, seed },
    STANDING,
    FOOTPRINTS,
  )
    .filter(({ x, z }) => isLevel(x, z, level))
    .map(
      ({ model, x, z, turn = 0, variant = 0, scale = 1 }): Row => [
        model,
        x,
        heightAt(x, z) ?? ASH,
        z,
        (turn * 180) / Math.PI,
        variant,
        scale,
      ],
    );

/** Groves with clearings between them: the middle, how far, how many trees, and of which kind. */
const FIRE = 'flint-tree';
const COPPER = 'copper-tree';
const GLASS = 'glass-tree';
const GROVES: readonly (readonly [number, number, number, number, string])[] = [
  [-18, 34, 7, 7, FIRE],
  [-40, 34, 8, 9, FIRE],
  [-6, 42, 5, 5, FIRE],
  [-52, 60, 6, 4, FIRE],
  [-36, 76, 6, 5, FIRE],
  [6, 70, 5, 4, FIRE],
  [44, 28, 7, 6, FIRE],
  [32, 12, 5, 4, FIRE],
  [84, 26, 5, 5, FIRE],
  [-56, 16, 8, 5, FIRE],
  [-82, -18, 6, 5, FIRE],
  [-70, -2, 6, 4, FIRE],
  [-50, 6, 5, 4, FIRE],
  [-84, -34, 6, 5, FIRE],
  [-66, -66, 8, 7, FIRE],
  [-44, -78, 6, 5, FIRE],
  [-20, -90, 5, 4, FIRE],
  [14, -30, 6, 6, FIRE],
  [-84, 48, 6, 5, FIRE],
  [28, -48, 5, 4, COPPER],
  [32, -86, 6, 4, COPPER],
  [55, -82, 6, 4, COPPER],
  [30, -66, 5, 4, COPPER],
  [70, -48, 5, 4, COPPER],
  [44, -48, 5, 4, COPPER],
  [56, -72, 5, 3, COPPER],
  [60, -26, 6, 5, GLASS],
  [84, -22, 7, 7, GLASS],
  [44, -20, 6, 4, GLASS],
  [66, -4, 5, 4, GLASS],
  [44, -2, 6, 5, GLASS],
  [76, -30, 5, 4, GLASS],
];
const TREES = GROVES.flatMap(([x, z, r, count, kind], i) =>
  strewn(circle(x, z, r, r, 0), [[kind, 4]], count, 501 + i, [0.95, 1.55], 1.2, [], 0.7),
).filter(([kind, , , , , variant = 0]) => kind !== COPPER || variant < 3);
const trunks = TREES.map(([, x, , z]) => clear(x, z, 0.9));
const UNDER = GROVES.flatMap(([x, z, r, , kind], i) =>
  strewn(
    circle(x, z, r + 1.6, r + 1.6, 0),
    kind === GLASS
      ? [
          ['glass-shoots', 3],
          ['flint-tuft', 3],
        ]
      : [
          ['flint-tuft', 3],
          ['flint-tuft', 3],
          ['flint-bloom', 5],
        ],
    Math.round(r * 1.5),
    601 + i,
    [0.8, 1.3],
    0.6,
    trunks,
    0.15,
  ),
);
/** Drifts of burning flowers: the middle, how long and wide, which way, how many, and which one. */
const DRIFTS: readonly (readonly [number, number, number, number, number, number])[] = [
  // Round the foot of the mountain and along its shelves, where the storm is brightest.
  [-22, 25, 6, 2, 80, 12],
  [-42, 24, 8, 2.4, 80, 16],
  [-66, 12, 8, 2.4, 50, 14],
  [-83, -30, 6, 2, 0, 10],
  [-60, -8, 9, 1.6, 45, 12],
  [-44, 8, 7, 1.4, 70, 10],
  [-70, -36, 5, 1.6, 0, 8],
  [-50, -4, 8, 1.4, 60, 12],
  [-16, 12, 5, 2, 0, 9],
  [14, -14, 5, 3, 30, 11],
  [24, -8, 5, 2, 0, 9],
  // The terraces of the garden.
  [-88, 20, 7, 2, 0, 14],
  [-64, 22, 8, 2, 0, 16],
  [-80, 35, 6, 1.6, 80, 12],
  [-58, 34, 5, 2.2, 0, 12],
  [-60, 48, 6, 1.8, 85, 14],
  [-78, 44.6, 6, 1.6, 85, 13],
  [-54.6, 38, 4, 1.6, 0, 9],
  // Along the ways.
  [-18, 82, 5, 2, 70, 9],
  [4, 78, 5, 2, 20, 8],
  [-16, 46, 6, 2, 30, 10],
  [-2, 34, 6, 2.6, 70, 12],
  [-40, 48, 6, 2, 60, 9],
  [12, 52, 5, 1.8, 0, 9],
  [38, 34, 6, 2, 60, 9],
  [52, 24, 6, 2, 40, 9],
  [36, 0, 5, 2.4, 70, 10],
  [72, 26, 5, 2, 30, 8],
  [34, -18, 5, 2, 60, 8],
  [12, -62, 6, 1.6, 80, 9],
  [-14, -74, 5, 2, 60, 8],
  [-36, -88, 6, 1.6, 85, 9],
  // On the tiers of the Organ.
  [-17, -77, 4, 1.8, 40, 10],
  [16, -88, 4, 1.8, 0, 9],
  [-10, -88.6, 3, 1.4, 80, 7],
  [7.6, -73.4, 3, 1, 80, 5],
  [-7, -69, 4, 1.4, 60, 8],
  [21, -80, 4, 1.4, 60, 8],
  [-2, -84, 3, 1.4, 20, 7],
  [-74, -74, 6, 2, 45, 9],
  [-90, -54, 6, 1.8, 20, 9],
  [-92, 14, 5, 1.4, 0, 8],
];
const BEDS = DRIFTS.flatMap(([x, z, long, wide, turn, count], i) =>
  strewn(
    circle(x, z, long, wide, turn),
    [['flint-bloom', 5]],
    count,
    701 + i,
    [0.95, 1.5],
    0.6,
    trunks,
    0.05,
  ),
);
/** What the sea leaves on the black sand, in drifts: the middle, how long and wide, which way, how many, and whether glass or grass. */
const TIDE: readonly (readonly [number, number, number, number, number, number, boolean])[] = [
  [-56, 73, 5, 1.6, 60, 7, true],
  [-70, 62, 4, 1.6, 50, 6, false],
  [-46, 79, 4, 1.4, 60, 7, false],
  [-28, 85, 5, 1.4, 75, 6, true],
  [-15, 88.6, 4, 1.3, 85, 6, false],
  [-83, 55, 5, 1.6, 40, 7, true],
  [-93.6, 36, 4, 1.4, 20, 6, false],
  [-99, 8, 5, 1.4, 5, 7, true],
  [-99, -16, 5, 1.2, 0, 6, false],
  [-91, -54, 4, 1.4, 20, 5, true],
  [-70, -79, 5, 1.4, 60, 7, false],
  [-48, -91, 4, 1.4, 80, 5, true],
  [18, -97, 5, 1.2, 90, 6, false],
  [36, -93, 4, 1.4, 80, 5, true],
  [62, -84, 5, 1.6, 60, 7, false],
  [73, -76, 4, 1.6, 45, 5, true],
  [77, -40, 4, 1.6, 0, 7, false],
  [87, -30, 4, 1.6, 40, 6, true],
  [96, -4, 6, 1.8, 0, 9, true],
  [95, -15, 4, 1.4, 10, 6, false],
  [96, 18, 4, 1.4, 0, 6, true],
  [88, 33, 4, 1.4, 30, 6, false],
  [12, 88, 4, 1.4, 90, 6, false],
];
const WASHED = TIDE.flatMap(([x, z, long, wide, turn, count, isGlass], i) =>
  strewn(
    circle(x, z, long, wide, turn),
    [[isGlass ? 'flint-shingle' : 'flint-seagrass', 3]],
    count,
    901 + i,
    [0.85, 1.4],
    0.7,
    [],
    0.05,
  ),
);
const besideDrifts = DRIFTS.map(([x, z]) => clear(x, z, 3));
const box = (minX: number, minZ: number, maxX: number, maxZ: number): Outline =>
  clear((minX + maxX) / 2, (minZ + maxZ) / 2, (maxX - minX) / 2, (maxZ - minZ) / 2);
/** Between them little: a stone that the mountain threw, and grass that catches the light. */
const OPEN = (
  [
    [-104, -100, 0, 0, 60],
    [0, -100, 104, 0, 46],
    [-104, 0, 0, 96, 56],
    [0, 0, 104, 96, 50],
  ] as const
).flatMap(([ax, az, bx, bz, count], i) =>
  strewn(
    box(ax, az, bx, bz),
    [
      ['flint-boulder', 4],
      ['flint-tuft', 3],
    ],
    count,
    801 + i,
    [0.8, 1.5],
    1.6,
    [...trunks, ...besideDrifts],
  ),
);
export const STREWN: readonly Row[] = [...TREES, ...UNDER, ...BEDS, ...WASHED, ...OPEN].filter(
  // Whatever stood in an old place already has its own spot there.
  ([, x, , z]) => !insideOutline(clear(garden.x, garden.z, 10), x, z),
);

export const THUNDERHEARTH_BLOCKING: Readonly<Record<string, number>> = {
  'flint-lamp': 0.6,
  'flint-tree': 0.18,
  'flint-boulder': 0.7,
  'flint-horn': 0.72,
  'flint-house': 0.8,
  'flint-stall': 0.9,
  'flint-bench': 0.9,
  'flint-organ': 0.8,
  'flint-stack': 0.8,
  'flint-mast': 0.1,
  'flint-splash': 0.1,
  'flint-hearth': 0.8,
  'flint-ringing': 0.4,
  'flint-awning': 0.1,
  'flint-vent': 0.6,
  'flint-pin': 0.6,
  'flint-pool': 0.7,
  'flint-driftwood': 0.7,
  'flint-wreck': 0.7,
  'flint-needle': 0.7,
};
