import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { clear } from '../swelter/shape.ts';
import { JETTY, LEVEL } from './at.ts';
import {
  BRINK,
  CROWN,
  LEE,
  NEEDLE,
  type Outline,
  POOLS,
  ROADS,
  SHAPE,
  TARN_WATER,
  VILLAGE_GROUND,
} from './shape.ts';

/**
 * What stands on Highlorn. There is little of it, and room round everything: four houses, shrines
 * along the brink, stone lanterns by the ways, and what grows or lies where no way goes.
 */
const { lee: SHORE, village: VILLAGE, brink: LEDGE, crown: TOP, cloud: CLOUD } = LEVEL;

/** Where the columns of wind stand and where they set one down, and both ends of each rope. */
export const WINDS = {
  lee: { from: [11, SHORE, 34], to: [8.6, VILLAGE, 21.4] },
  village: { from: [-49.8, VILLAGE, 11.6], to: [-59.6, LEDGE, 11] },
  brink: { from: [-59, LEDGE, -32], to: [-49.6, TOP, -33] },
} as const;
export const ROPES = {
  needle: { from: [57, TOP, -25], to: [44.4, 4.4, 37.4] },
  crown: { from: [4.6, TOP, -15.6], to: [2.6, SHORE, 47] },
  brink: { from: [-59.4, LEDGE, 19.6], to: [-35.4, VILLAGE, 27] },
} as const;

const lampsAt = (y: number, spots: readonly Corner[]): Row[] =>
  spots.map(([x, z]): Row => ['lorn-lamp', x, y, z]);
/** Whatever has a light in it. */
export const LAMPS: readonly Row[] = [
  ['lorn-house', 1.6, VILLAGE, 9.6, 0, 2],
  ['lorn-house', -17, VILLAGE, 15.4, 0, 0],
  ['lorn-house', -38, VILLAGE, 12, 0, 1],
  ['lorn-house', 10.4, VILLAGE, 6.6, 0, 1],
  ['lorn-shrine', -57.6, LEDGE, -20.6, 0, 0],
  ['lorn-shrine', 58.4, TOP, -36.4, 0, 0],
  ['lorn-shrine', -66.2, LEDGE, 3.6, 90, 1],
  ['lorn-shrine', -67.2, LEDGE, -9.6, 90, 1],
  ['lorn-shrine', -65.6, LEDGE, -24.4, 90, 1],
  ['lorn-shrine', -51.4, TOP, -21.4, 60, 1],
  ['lorn-shrine', 12.6, SHORE, 28.4, 0, 1],
  ...lampsAt(SHORE, [
    [-4.4, 43],
    [4.6, 43],
    [10.6, 41.4],
  ]),
  ...lampsAt(VILLAGE, [
    [-5.6, 20.8],
    [3.6, 20.8],
    [-20.6, 21],
    [-33.6, 21.6],
    [-41, 17],
  ]),
  ...lampsAt(LEDGE, [
    [-64.4, 13],
    [-65, -3],
    [-64, -17],
    [-62.4, -36],
    [-38, -7.4],
    [-20, -7.6],
    [6, -4.6],
  ]),
  ...lampsAt(TOP, [
    [-9, -14.4],
    [-37, -14.4],
    [14.8, -18],
    [-51.6, -41],
    [15.4, -39.4],
    [49.6, -39],
    [62.6, -28],
  ]),
];

export const THINGS: readonly Row[] = [
  // The Lee.
  ['landing-bell', JETTY.x + 2.8, SHORE, JETTY.z - 4, -20],
  ['lorn-bench', -11.6, SHORE, 45.6, 200],
  ['lorn-cairn', 12, SHORE, 44.6, 0, 0],
  ['lorn-rock', -13.4, SHORE, 37, 40, 2],
  ['lorn-rock', 12.6, SHORE, 31, 0, 0],
  ['rowboat', -12.4, SHORE, 41.4, 30, 0],
  // The village.
  ['lorn-wall', 6.6, VILLAGE, 13.6, 0, 0],
  ['lorn-wall', -22, VILLAGE, 12, 90, 1],
  ['lorn-wall', -34.2, VILLAGE, 11.4, 90, 0],
  ['lorn-bench', -13.4, VILLAGE, 28.4, 0],
  ['lorn-bench', -40.6, VILLAGE, 28.6, 0],
  ['lorn-cairn', -5, VILLAGE, 27.8, 0, 1],
  ['lorn-pine', -5.4, VILLAGE, 8, 0, 0],
  ['lorn-pine', -34.2, VILLAGE, 7, 20, 2],
  ['lorn-pine', 11.4, VILLAGE, 12.6, 10, 1],
  ['lorn-pine', -50.6, VILLAGE, 20.4, -10, 0],
  // The Cloudbrink: stones that stood here before anybody did.
  ['lorn-stone', -57, LEDGE, 2.4, 80, 2],
  ['lorn-stone', -56.6, LEDGE, -9.4, 95, 0],
  ['lorn-stone', -58.6, LEDGE, -40, 60, 1],
  ['lorn-bench', -66.6, LEDGE, 8.4, 90],
  ['lorn-bench', -66.6, LEDGE, -16, 90],
  ['lorn-cairn', -61.6, LEDGE, -42, 0, 0],
  ['lorn-cairn', 11.4, LEDGE, -4.6, 0, 0],
  ['lorn-pine', -51, LEDGE, -9, 0, 1],
  ['lorn-pine', -18, LEDGE, 1.8, 10, 0],
  ['lorn-rock', -37, LEDGE, -9.6, 60, 2],
  // The Crown.
  ['lorn-stone', 10.4, TOP, -46, -40, 2],
  ['lorn-stone', 14.6, TOP, -43.4, -60, 1],
  ['lorn-stone', -40, TOP, -20, 10, 0],
  ['lorn-cairn', 14.4, TOP, -27.6, 0, 0],
  ['lorn-bench', -15.4, TOP, -14.4, 180],
  // The Needle.
  ['lorn-cairn', 48.6, TOP, -26.4, 0, 0],
  ['lorn-stone', 63, TOP, -34, -60, 0],
  // Where the wind goes up, and the posts that the ropes are made fast to.
  ...Object.values(WINDS).map(({ from: [x, y, z] }): Row => ['lorn-ring', x, y, z]),
  ...Object.values(ROPES).flatMap(({ from, to }): Row[] => {
    const turn = (Math.atan2(to[0] - from[0], to[2] - from[2]) * 180) / Math.PI;
    const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
    // One stands before the first and is set down after the second.
    return [
      ['lorn-rope-post', from[0] + sin * 1.2, from[1], from[2] + cos * 1.2, turn, 0],
      ['lorn-rope-post', to[0] - sin * 2.2, to[1], to[2] - cos * 2.2, turn, 1],
    ];
  }),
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
const { stairs, bridges } = SHAPE;
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.3)),
  ...Object.values(WINDS).flatMap(({ from, to }) => [
    clear(from[0], from[2], 3.4),
    clear(to[0], to[2], 3.2),
  ]),
  ...Object.values(ROPES).flatMap(({ from, to }) => [
    clear(from[0], from[2], 3.2),
    clear(to[0], to[2], 3.4),
  ]),
  clear(stairs.lee.x, stairs.lee.z + 6, 3.2, 10.5),
  clear(stairs.village.x, stairs.village.z + 6, 3.2, 10.5),
  clear(2, stairs.crown.z, 13, 3.6),
  clear(bridges.bluff.x - 11.6, bridges.bluff.z, 4, 2.8),
  clear(-30, -11, 5.4, 6),
  ...Object.values(POOLS).flatMap((pools) => pools.map(({ outline }) => outline)),
  TARN_WATER,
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
      // Trees and grass all lean the way the wind goes.
      model === 'lorn-rock' ? (turn * 180) / Math.PI : (((turn * 180) / Math.PI) % 50) - 10,
      variant,
      scale,
    ],
  );
const HEIGHTS: readonly Outline[] = [line(SHAPE.crown)];
function line(corners: readonly (readonly number[])[]): Outline {
  return corners as unknown as Outline;
}
const PEAKS: readonly Outline[] = SHAPE.peaks.map(([x = 0, z = 0, across = 0]) =>
  clear(x, z, across * 0.8),
);
export const STREWN: readonly Row[] = [
  ...strewn(
    LEE,
    SHORE,
    [
      ['lorn-rock', 4],
      ['lorn-tuft', 2],
    ],
    16,
    3,
  ),
  ...strewn(VILLAGE_GROUND, VILLAGE, [['lorn-tuft', 3]], 70, 5, [0.9, 1.5], [BRINK]),
  ...strewn(
    VILLAGE_GROUND,
    VILLAGE,
    [
      ['lorn-rock', 4],
      ['lorn-pine', 3],
    ],
    15,
    7,
    [0.7, 1.1],
    [BRINK],
  ),
  ...strewn(BRINK, LEDGE, [['lorn-tuft', 3]], 46, 9, [0.8, 1.3], HEIGHTS),
  ...strewn(
    BRINK,
    LEDGE,
    [
      ['lorn-rock', 4],
      ['lorn-drift', 2],
    ],
    26,
    11,
    [0.7, 1.15],
    HEIGHTS,
  ),
  ...strewn(
    CROWN,
    TOP,
    [
      ['lorn-rock', 4],
      ['lorn-drift', 2],
      ['lorn-drift', 2],
    ],
    46,
    13,
    [0.8, 1.4],
    PEAKS,
  ),
  ...strewn(
    NEEDLE,
    TOP,
    [
      ['lorn-rock', 4],
      ['lorn-drift', 2],
    ],
    10,
    15,
    [0.7, 1.1],
    PEAKS,
  ),
];

// --- The sea of clouds ------------------------------------------------------------------------

const { west, north } = SHAPE.clouds;
/** The outer edge of the clouds, where they roll over and down to the sea. */
const RIM: readonly (readonly Corner[])[] = [
  [[-55, 27], ...line(west).slice(9).reverse().slice(0, 6)],
  line(north).slice(10),
];
const heads = (area: Outline, count: number, seed: number): Row[] =>
  scatter(
    {
      models: [['lorn-cloud', 3]],
      area,
      avoid: [],
      y: CLOUD,
      count,
      gap: 1.7,
      sizes: [0.85, 1.35],
      seed,
    },
    [],
    FOOTPRINTS,
  ).map(
    ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }): Row => [
      model,
      x,
      y,
      z,
      (turn * 180) / Math.PI,
      variant,
      scale,
    ],
  );
export const CLOUDS: readonly Row[] = [
  ...heads(line(west), 40, 17),
  ...heads(line(north), 62, 19),
  ...RIM.flatMap((edge) =>
    edge.slice(1).flatMap(([bx, bz], i): Row[] => {
      const [ax, az] = edge[i] ?? [bx, bz];
      const long = Math.hypot(bx - ax, bz - az);
      const count = Math.max(1, Math.round(long / 3.9));
      return Array.from({ length: count }, (_, k): Row => {
        const t = (k + 0.5) / count;
        const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
        // Its broad side looks out, away from the mountain.
        const out = (Math.atan2(x + 20, z + 20) * 180) / Math.PI;
        return ['lorn-cloud', x, CLOUD + 0.2, z, out, 3, 0.95 + ((i * 7 + k * 5) % 4) * 0.08];
      });
    }),
  ),
];

export const HIGHLORN_BLOCKING: Readonly<Record<string, number>> = {
  'lorn-house': 0.96,
  'lorn-shrine': 0.94,
  'lorn-lamp': 1,
  'lorn-cairn': 1,
  'lorn-stone': 1,
  'lorn-pine': 1,
  'lorn-rock': 0.84,
  'lorn-wall': 1,
  'lorn-bench': 0.9,
  'lorn-rope-post': 1,
};
