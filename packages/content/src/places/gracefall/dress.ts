import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { clear } from '../swelter/shape.ts';
import { COAT_DOOR, JETTY, LEVEL, SPOTS } from './at.ts';
import {
  FRONT,
  GARDEN,
  type Outline,
  PRIZE_POOL,
  RAIN,
  ROADS,
  SHAPE,
  TERRACE as TERRACE_GROUND,
} from './shape.ts';

/**
 * What stands on Gracefall: what is left of the halls, the hedges of the Turnabout as far as they
 * never move, low plinths for the Listeners, and what has grown since nobody comes with shears.
 */
const { shore: SHORE, garden: LAWN, terrace: TERRACE } = LEVEL;
const { dome, gallery, rose, maze, pools } = SHAPE;
const round = (value: number): number => Math.round(value * 100) / 100;

// --- The Long Gallery ------------------------------------------------------------------------------

const BAY = 6.1;
const HEAD = round(gallery.z - gallery.deep / 2);
const FOOT = round(gallery.z + gallery.deep / 2);
const LEFT = round(gallery.x - gallery.wide / 2);
const bayX = (i: number): number => round(LEFT + BAY * (i + 0.5));
/** The row of columns that bears the roof, a little out from the middle. */
const ROW = round(HEAD + 8.6);
const GALLERY: readonly Row[] = [
  // The north wall: windows, blind mirrors and whoever hung between them.
  ...[0, 1, 2, 0, 1, 2, 3].map((kind, i): Row => ['grace-wall', bayX(i), TERRACE, HEAD, 0, kind]),
  ...[2, 0, 3].map(
    (kind, i): Row => ['grace-wall', LEFT, TERRACE, round(FOOT - 3.2 - i * BAY), 90, kind],
  ),
  // The south side is down to its foot, and open where the stair comes up.
  ...[0, 1, 2, 5, 6].map((i): Row => ['grace-wall', bayX(i), TERRACE, FOOT, 180, i === 0 ? 3 : 4]),
  ...[0, 1, 2, 3, 4, 5, 6].map(
    (i): Row => [
      'grace-column',
      round(LEFT + BAY * (i + 1)),
      TERRACE,
      ROW,
      i * 40,
      [0, 0, 0, 0, 1, 0, 2][i],
    ],
  ),
  ...[0, 1, 1, 0, 2].map(
    (kind, i): Row => ['grace-roof', bayX(i), TERRACE, round((HEAD + ROW) / 2), 0, kind],
  ),
];

// --- The Rose Court ----------------------------------------------------------------------------------

const [WALL_W, WALL_E] = [round(rose.x - rose.wide / 2 + 0.4), round(rose.x + rose.wide / 2 - 1)];
const NORTH = round(rose.z - rose.deep / 2 + 1);
const ROSES: readonly Row[] = [
  ['grace-wall', round(WALL_W + 3.3), TERRACE, NORTH, 0, 0],
  ['grace-wall', round(WALL_W + 9.4), TERRACE, NORTH, 0, 3],
  ['grace-wall', WALL_W, TERRACE, round(NORTH + 3.6), 90, 0],
  ['grace-wall', WALL_W, TERRACE, round(NORTH + 9.7), 90, 3],
  ['grace-wall', WALL_W, TERRACE, round(NORTH + 15.8), 90, 4],
  ['grace-wall', WALL_E, TERRACE, round(NORTH + 4), -90, 4],
  ['grace-fountain', 33.4, TERRACE, -43.4],
  ['grace-roses', 28.6, TERRACE, -48.6, 90, 1],
  ['grace-roses', 28.4, TERRACE, -42.4, 90, 2],
  ['grace-roses', 28.6, TERRACE, -36.4, 90, 1],
  ['grace-roses', 38.6, TERRACE, -49.6, -90, 1],
  ['grace-roses', 38.6, TERRACE, -45.6, -90, 0],
  ['grace-roses', 34.2, TERRACE, -50.6, 0, 2],
];

// --- The Turnabout ---------------------------------------------------------------------------------------

const HALF = (maze.cell * maze.count) / 2;
const node = (i: number, j: number): Corner => [
  round(maze.x - HALF + i * maze.cell),
  round(maze.z - HALF + j * maze.cell),
];
/** The two ways in, by the number of the cell on that side: from the waters, and from the south. */
export const GATE = Math.floor(maze.count / 2);
const FROM_MIDDLE = (maze.count - maze.middle) / 2;
const isInMiddle = (at: number): boolean => at > FROM_MIDDLE && at < maze.count - FROM_MIDDLE;
const numbers = (count: number): number[] => Array.from({ length: count }, (_, i) => i);
const HEDGES: readonly Row[] = [
  ...numbers(maze.count + 1).flatMap((i) =>
    numbers(maze.count + 1).flatMap((j): Row[] => {
      const [x, z] = node(i, j);
      return isInMiddle(i) && isInMiddle(j) ? [] : [['grace-hedge-post', x, LAWN, z]];
    }),
  ),
  // The hedge all round never moves.
  ...numbers(maze.count).flatMap((i): Row[] => {
    const at = round(maze.x - HALF + (i + 0.5) * maze.cell);
    const down = round(maze.z - HALF + (i + 0.5) * maze.cell);
    const [near, far] = [round(maze.z + HALF), round(maze.z - HALF)];
    const [west, east] = [round(maze.x - HALF), round(maze.x + HALF)];
    const isGate = i === GATE;
    return [
      ['grace-hedge', at, LAWN, far, 0, i % 3],
      ['grace-hedge', east, LAWN, down, 90, (i + 1) % 3],
      ...(isGate
        ? ([
            ['grace-gate', at, LAWN, near, 0],
            ['grace-gate', west, LAWN, down, 90],
          ] as const)
        : ([
            ['grace-hedge', at, LAWN, near, 0, (i + 2) % 3],
            ['grace-hedge', west, LAWN, down, 90, i % 3],
          ] as const)),
    ];
  }),
];

// --- Along the ways -------------------------------------------------------------------------------------

const lampsAt = (y: number, spots: readonly Corner[]): Row[] =>
  spots.map(([x, z]): Row => ['grace-lamp', x, y, z]);
/** Whatever has a light in it. */
export const LAMPS: readonly Row[] = [
  ...lampsAt(SHORE, [
    [-13.4, 53],
    [1.4, 53],
    [-10, 66],
    [-2, 66],
    [16.6, 55],
    [-22.6, 57],
  ]),
  ...lampsAt(LAWN, [
    [-16.2, 45.6],
    [4.2, 45.6],
    [-12.2, 18],
    [0.2, 18],
    [-15.8, -10.6],
    [3.8, -10.6],
    [24, 21],
    [37, -7.6],
    [37, -0.4],
    [56.4, 18],
    [63.6, 18],
    [-39.4, -13.6],
    [-39.8, 30.6],
    [-58, -14.6],
    [48, -41.4],
    [80, -26],
  ]),
  ...lampsAt(TERRACE, [
    [-16.4, -24],
    [4.4, -24],
    [-57.6, -31],
    [-66.4, -31],
    [31, -27.4],
  ]),
  ...[1, 3, 4].map((i): Row => ['grace-chandelier', bayX(i), TERRACE + 9.4, -50, i * 20, 0]),
  ['grace-chandelier', -21, TERRACE, -49, 40, 1],
  ['grace-lamp', -83.4, TERRACE, -50, 90, 1],
  ['grace-lamp', -56.6, TERRACE, -52.8, 0, 1],
  ['grace-lamp', -68.8, TERRACE, -52.8, 0, 1],
];

const [upper, lower] = [pools['long-upper'], pools['long-lower']];
const alongPool = (outline: readonly (readonly number[])[], x: number, every: number): Corner[] => {
  const zs = outline.map(([, z = 0]) => z);
  const [from, to] = [Math.min(...zs), Math.max(...zs)];
  const count = Math.round((to - from) / every);
  return numbers(count + 1).map((i) => [x, round(from + ((to - from) * i) / count)]);
};
/** Clipped trees in two rows outside the narrow waters, as far as they are still in line. */
const ROWS: readonly Row[] = [
  ...alongPool([...upper, ...lower], -25.2, 7.4).map(
    ([x, z], i): Row => ['grace-yew', x, LAWN, z, i * 50, i % 4],
  ),
  ...alongPool([...upper, ...lower], 13.4, 7.4).map(
    ([x, z], i): Row => ['grace-yew', x, LAWN, z, i * 70, (i + 2) % 4],
  ),
];
/** The ten plinths of the Listeners: six are taken, and nobody ever saw who by. */
export const PLINTHS: readonly { x: number; y: number; z: number }[] = [
  { x: 14.6, y: SHORE, z: 63 },
  { x: -29.4, y: LAWN, z: 30 },
  { x: 21, y: LAWN, z: 32.6 },
  { x: -34.4, y: LAWN, z: -8 },
  { x: 29.4, y: LAWN, z: -12.6 },
  { x: -73, y: LAWN, z: -20 },
  { x: 80.6, y: LAWN, z: 19.6 },
  { x: 52.6, y: LAWN, z: -30.6 },
  { x: -49, y: TERRACE, z: -39 },
  { x: 31, y: TERRACE, z: -31.8 },
];

export const THINGS: readonly Row[] = [
  ...GALLERY,
  ...ROSES,
  ...HEDGES,
  ...ROWS,
  ...PLINTHS.map(({ x, y, z }): Row => ['grace-plinth', x, y, z]),
  ['landing-bell', JETTY.x + 2.8, SHORE, JETTY.z - 3, -20],
  // Along the edge of the terrace, on both sides of the great stairs, and what hangs over it.
  ...[-35.4, -20.4, -17.2].map((x, i): Row => ['grace-balustrade', x, TERRACE, -22.7, 0, i % 3]),
  ...[5, 8.2, 11.4, 20.6, 23.8].map(
    (x, i): Row => ['grace-balustrade', x, TERRACE, -22.7, 0, [0, 2, 0, 1, 2][i]],
  ),
  ...[-80, -76.8, -73.6, -70.4].map(
    (x, i): Row => ['grace-balustrade', x, TERRACE, -29.7, 0, (i * 2) % 3],
  ),
  ...[-53, -49.8, -46.6].map((x, i): Row => ['grace-balustrade', x, TERRACE, -29.7, 0, i]),
  // Along the edge of the gardens, over the Carriage Steps.
  ...[-23, -19.8, -16.6, 3.6, 6.8, 10].map(
    (x, i): Row => ['grace-balustrade', x, LAWN, 47.4, 0, [2, 0, 1, 0, 2, 0][i]],
  ),
  // Colonnades that go nowhere now: beside the ballroom, and by the cross way.
  ['grace-column', 30, LAWN, 12.4, 0, 1],
  ['grace-column', 26.4, LAWN, 4.6, 40, 2],
  ['grace-column', 30, LAWN, -2, 80, 4],
  ['grace-column', 18, SHORE, 51.6, 0, 3],
  ['grace-column', -22.6, SHORE, 51.4, 60, 1],
  ['grace-column', -38.6, TERRACE, -33.6, 0, 2],
  // What fell, beside the ways: a rib of the dome over the terrace wall, drums and corners in the grass.
  ['grace-rib', 24.6, LAWN, -13.6],
  ['grace-blocks', 28.6, LAWN, -17.6, 30, 0],
  ['grace-blocks', 27, LAWN, 9, 100, 1],
  ['grace-blocks', -34, LAWN, 6, 200, 2],
  ['grace-blocks', -31, LAWN, -2.6, 20, 0],
  ['grace-blocks', 34.4, LAWN, 12.8, 250, 2],
  ['grace-blocks', -48, TERRACE, -26.4, 0, 1],
  ['grace-blocks', 17.6, SHORE, 60.6, 60, 0],
  ['grace-blocks', 36.6, TERRACE, -58, 140, 2],
  // The roots of the Gatecrasher, where they have come out over the wall.
  ['grace-roots', 16.2, TERRACE, -22, 0, 0],
  ['grace-roots', -31.4, TERRACE, -22, 0, 1],
  // A supper that nobody has cleared away, and who sat there.
  ['grace-table', -76, TERRACE, -40.4, 0],
  ['grace-chair', -77.2, TERRACE, -41.8, 0],
  ['grace-chair', -74.8, TERRACE, -41.8, 10],
  ['grace-chair', -76.4, TERRACE, -38.8, 180],
  ['grace-chair', -73.6, TERRACE, -38.6, 230, 1],
  ['grace-chair', -52, TERRACE, -51.4, 30],
  ['grace-chair', -60.6, TERRACE, -51.6, -60, 1],
  // What the people keep by them: a counter with its bricks and a mirror, an easel, a barrow, candles.
  ['grace-weigh-stone', 9.4, SHORE, 52.8],
  ['grace-bricks', 12.6, SHORE, 50.2, 4, 0],
  ['grace-bricks', 7.2, SHORE, 49.8, 20, 1],
  ['grace-bricks', 15.4, SHORE, 50.4, -16, 2],
  ['grace-mirror', 4.6, SHORE, 51.2, 6],
  ['grace-easel', -58.9, TERRACE, -43.4, 24],
  ['grace-barrow', 38.6, LAWN, 5.2, 160],
  ['grace-candle-box', 2.2, TERRACE, -30.3, -20],
  // And what is to be found by whoever looks.
  ['grace-carriage', -20.6, SHORE, 52.4],
  ['grace-small-ball', -47.7, TERRACE, -45, 20],
  ['grace-parcel', 18.3, TERRACE, -23.6, 10],
  // The Cloakroom, in the wall under the terrace.
  ['gracefall-coat-door', COAT_DOOR.x, LAWN, COAT_DOOR.z],
  // Trees that were small once.
  ['grace-linden', 19.4, LAWN, 38, 0, 0],
  ['grace-linden', 31.4, LAWN, 24.8, 60, 2],
  ['grace-linden', -31, LAWN, 38, 30, 1],
  ['grace-linden', 20.6, LAWN, 10, 80, 1],
  ['grace-linden', 19.6, LAWN, -14, 10, 2],
  ['grace-linden', -30, LAWN, -15, 200, 0],
  ['grace-linden', -79.4, LAWN, 24.6, 0, 2],
  ['grace-linden', -83, LAWN, -9.4, 40, 0],
  ['grace-linden', -47, LAWN, 30.6, 90, 2],
  ['grace-linden', 75, LAWN, -26.6, 40, 1],
  ['grace-linden', 88, LAWN, 3, 70, 0],
  ['grace-linden', 42, LAWN, 25.6, 90, 1],
  ['grace-linden', 64, LAWN, 24.2, 10, 2],
  ['grace-linden', 70, LAWN, -29.8, 70, 2],
  ['grace-linden', -78, LAWN, -25, 10, 1],
];

// --- What nobody put there ---------------------------------------------------------------------

/** A way as a row of squares, to keep it clear. */
const along = (road: readonly Corner[], half: number): Outline[] =>
  road.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = road[i] ?? [bx, bz];
    const count = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / half));
    return Array.from({ length: count + 1 }, (_, k) =>
      clear(ax + ((bx - ax) * k) / count, az + ((bz - az) * k) / count, half),
    );
  });
const basinsAnd = (margin: number): Outline[] =>
  Object.values(pools).map((corners) => {
    const xs = corners.map(([x = 0]) => x);
    const zs = corners.map(([, z = 0]) => z);
    const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    return clear((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + margin, (z1 - z0) / 2 + margin);
  });
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.2)),
  ...basinsAnd(0.8),
  RAIN,
  PRIZE_POOL,
  // The ground of the hedges, of the Unmoved, of the halls and under the great stairs.
  clear(maze.x, maze.z, HALF + 0.8),
  clear(SPOTS.unmoved.x, SPOTS.unmoved.z - 6, 19.6, 17),
  clear(SPOTS.unmoved.x, SPOTS.unmoved.z + 12.4, 10, 4.6),
  clear(gallery.x, gallery.z, gallery.wide / 2 + 1, gallery.deep / 2 + 1),
  clear(-6, -14, 9.6, 9),
  clear(-6, 50, 6.4, 5),
  clear(-62, -22, 3.4, 10),
  clear(52, -38, 9, 3.4),
];
/** Banners of the last ball: on the pillars of the gallery, under the cornice of the dome, and on the wall by the great stairs. */
const BANNERS: readonly Row[] = [
  ...[1, 2, 4, 5].map(
    (i): Row => ['grace-banner', round(LEFT + BAY * i), TERRACE + 8.6, HEAD + 0.6, 0, i % 3],
  ),
  ...[-100, -48, 168, 140].map((angle, i): Row => {
    const a = (angle * Math.PI) / 180;
    const out = dome.r - 1.7;
    return [
      'grace-banner',
      round(dome.x + out * Math.sin(a)),
      TERRACE + 14.6,
      round(dome.z + out * Math.cos(a)),
      angle + 180,
      i % 3,
      1.35,
    ];
  }),
  ['grace-banner', -16.4, TERRACE - 0.1, -21.4, 0, 0, 0.62],
  ['grace-banner', 4.4, TERRACE - 0.1, -21.4, 0, 1, 0.62],
];
const STANDING = placements([...LAMPS, ...THINGS]);
const FOOTPRINTS = footprintsData as unknown as Footprints;
type Kinds = readonly (readonly [string, number])[];
const strewn = (
  area: Outline,
  y: number,
  models: Kinds,
  count: number,
  seed: number,
  sizes: readonly [number, number] = [0.8, 1.25],
  avoid: readonly Outline[] = [],
): Row[] =>
  scatter(
    { models, area, avoid: [...KEPT, ...avoid], y, count, gap: 0.5, sizes, seed },
    STANDING,
    FOOTPRINTS,
  ).map(
    ({ model, x, z, turn = 0, variant = 0, scale = 1 }): Row => [
      model,
      x,
      y,
      z,
      (turn * 180) / Math.PI,
      variant,
      scale,
    ],
  );
const BALLROOM = clear(dome.x, dome.z, dome.r - 3);
export const STREWN: readonly Row[] = [
  ...strewn(GARDEN, LAWN, [['grace-meadow', 4]], 210, 3, [0.9, 1.5], [TERRACE_GROUND]),
  ...strewn(GARDEN, LAWN, [['grace-grass', 3]], 50, 4, [0.9, 1.4], [TERRACE_GROUND]),
  ...strewn(
    GARDEN,
    LAWN,
    [
      ['grace-roses', 4],
      ['grace-yew', 4],
      ['grace-roses', 4],
    ],
    46,
    5,
    [0.8, 1.2],
    [TERRACE_GROUND],
  ),
  ...strewn(
    FRONT,
    SHORE,
    [
      ['grace-grass', 3],
      ['grace-meadow', 4],
    ],
    26,
    7,
  ),
  ...strewn(
    TERRACE_GROUND,
    TERRACE,
    [
      ['grace-grass', 3],
      ['grace-meadow', 4],
    ],
    80,
    9,
    [0.7, 1.1],
    [BALLROOM],
  ),
  ...BANNERS,
];

export const GRACEFALL_BLOCKING: Readonly<Record<string, number>> = {
  'grace-wall': 0.98,
  'grace-column': 0.92,
  'grace-hedge': 0.98,
  'grace-hedge-post': 1,
  'grace-yew': 0.8,
  'grace-linden': 1,
  'grace-roses': 0.8,
  'grace-lamp': 1,
  'grace-fountain': 0.94,
  'grace-plinth': 0.92,
  'grace-balustrade': 0.95,
  'grace-chandelier': 0.9,
  'grace-rib': 1,
  'grace-roots': 1,
  'grace-blocks': 0.9,
  'grace-table': 1,
  'grace-weigh-stone': 1,
  'grace-bricks': 0.9,
  'grace-mirror': 0.9,
  'grace-easel': 0.85,
  'grace-barrow': 0.8,
  'grace-carriage': 0.9,
  'grace-candle-box': 0.9,
  'gracefall-coat-door': 0.95,
  'grace-chair': 0.8,
};
