import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { QUARTERHOLM_LAMPS, QUARTERHOLM_THINGS } from '../quarterholm.ts';
import { clear } from '../swelter/shape.ts';
import {
  CUCKOO_HOUSE,
  JETTY,
  LEVEL,
  LEVER,
  LEVER_TURN,
  NOON_DOOR,
  SPOTS,
  WORKS_DOOR,
} from './at.ts';
import {
  FELL,
  HOLES,
  KNOLL,
  LAKE,
  LAWN_GROUND,
  type Outline,
  POND_MIDDLES,
  ROADS,
  SHAPE,
} from './shape.ts';

/**
 * What stands on Longwhile: the clocks between the seasons, the groves of the four quarters, the
 * Threshing Floor, the Cuckoo's and whatever Quarterholm had in its gardens. A tree is one shape in
 * every season; what it wears is a colour that the page gives it (`apps/client/src/longwhile`).
 */
const { lawn: LAWN, sand: SAND, fell: FELL_TOP, knoll: KNOLL_TOP, ice: ICE } = LEVEL;
const { flowers, stones, tower } = SHAPE;

/** Twelve stones on the round way, one for each hour, and each faces the tower. */
const HOURS: readonly Row[] = stones.map(([x = 0, z = 0], i): Row => {
  const out = Math.hypot(x, z);
  // Beside the way and not on it.
  const at = (out + 4.6) / out;
  return [
    'while-stone',
    Math.round(x * at * 100) / 100,
    LAWN,
    Math.round(z * at * 100) / 100,
    Math.round((Math.atan2(-x, -z) * 180) / Math.PI),
    i,
  ];
});

export const LAMPS: readonly Row[] = [
  ...QUARTERHOLM_LAMPS,
  // In pairs along the four roads.
  ...[24, 40, 52, 66, 80].flatMap((z): Row[] => [
    ['while-lamp', -3.4, LAWN, z],
    ['while-lamp', 3.4, LAWN, z],
  ]),
  ...[-26, -42, -70].flatMap((z): Row[] => [
    ['while-lamp', -3.4, LAWN, z],
    ['while-lamp', 3.4, LAWN, z],
  ]),
  ...[-78, -46, -28, 28, 46, 80].flatMap((x): Row[] => [
    ['while-lamp', x, LAWN, -3.4],
    ['while-lamp', x, LAWN, 3.4],
  ]),
  ['while-lamp', -21, LAWN, -58.6],
  ['while-lamp', -29.6, FELL_TOP, -69],
  ['while-lamp', 38.8, LAWN, -58.6],
  ['while-lamp', 45.4, KNOLL_TOP, -71.4],
  ['while-lamp', -53.4, LAWN, -29],
  ['while-lamp', -19, LAWN, 72.6],
  ['while-lamp', -34.6, LAWN, 71.6],
  ['while-lamp', 20, LAWN, 70.2],
];

export const THINGS: readonly Row[] = [
  ...QUARTERHOLM_THINGS,
  ...HOURS,
  ['landing-bell', JETTY.x + 3.2, SAND, JETTY.z - 2.4, -20],
  // Under and beside the tower.
  ['while-lever', LEVER.x, LAWN, LEVER.z, LEVER_TURN],
  ['while-works-door', WORKS_DOOR.x, LAWN, WORKS_DOOR.z],
  ['while-noon-door', NOON_DOOR.x, LAWN, NOON_DOOR.z, 90],
  ['while-bench', 19, LAWN, 19, 225],
  ['while-bench', -19, LAWN, 19, 135],
  ['while-bench', 19, LAWN, -19, 315],
  ['while-bench', -19, LAWN, -19, 45],
  // The other clocks, and none of them agree.
  ['while-flower-clock', flowers.x, LAWN, flowers.z],
  ['while-water-clock', -76, LAWN, 16.4, 0],
  ['while-ice-dial', -40.6, FELL_TOP, -78.6, 0],
  ['while-cuckoo-house', CUCKOO_HOUSE.x, KNOLL_TOP, CUCKOO_HOUSE.z, 0],
  // The Threshing Floor.
  ['while-barn', -21, LAWN, 61, 0, 0],
  ['while-barn', -32.6, LAWN, 62.6, 20, 1],
  ['while-barn', -38, LAWN, 74.6, 90, 2],
  ['while-stall', -16, LAWN, 74.4, 180],
  ['while-sheaf', -11, LAWN, 63.4, 0, 0],
  ['while-sheaf', -12.8, LAWN, 62.4, 40, 1],
  ['while-sheaf', -27.4, LAWN, 74.8, 80, 0],
  ['while-sheaf', -29.2, LAWN, 75.8, 10, 1],
  ['while-bench', -10.6, LAWN, 73, 180],
  // A mark for each hole of the Long Ice, so that one sees it from the shore.
  ...HOLES.map((hole): Row => {
    const x = hole.reduce((sum, [at]) => sum + at, 0) / hole.length;
    const z = hole.reduce((sum, [, at]) => sum + at, 0) / hole.length;
    return ['while-mark', Math.round(x * 100) / 100 + 1.7, ICE, Math.round(z * 100) / 100 - 0.6];
  }),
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
const round = (at: { x: number; z: number }, halfX: number, halfZ = halfX): Outline =>
  clear(at.x, at.z, halfX, halfZ);
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.4)),
  ...Object.values(POND_MIDDLES).map(([x, z]) => clear(x, z, 8.4)),
  clear(0, 0, tower.half + 11),
  LAKE,
  round(flowers, 9),
  clear(-76, 15, 6),
  clear(-26, 68, 17, 10),
  round(SPOTS.weighhouse, 14.6),
  round(SPOTS['upturned-glass'], 30, 16),
  // The feet of both hills, and the snowbank with its gap.
  clear(-24, -56, 4.4, 6),
  clear(34, -60, 4.4, 6),
  clear(-42, -58, 7, 5),
];
const HILLS: readonly Outline[] = [FELL, KNOLL];
const STANDING = placements([...LAMPS, ...THINGS]);
const FOOTPRINTS = footprintsData as unknown as Footprints;
type Kinds = readonly (readonly [string, number])[];
const strewn = (
  area: Outline,
  y: number,
  models: Kinds,
  count: number,
  seed: number,
  sizes: readonly [number, number],
  avoid: readonly Outline[] = [],
  gap = 0.5,
): Row[] =>
  scatter(
    { models, area, avoid: [...KEPT, ...avoid], y, count, gap, sizes, seed },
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
const TREES = strewn(LAWN_GROUND, LAWN, [['while-tree', 4]], 104, 21, [0.85, 1.4], HILLS, 1.6);
const KNOLL_TREES = strewn(
  KNOLL,
  KNOLL_TOP,
  [['while-tree', 4]],
  5,
  22,
  [0.8, 1.05],
  [clear(40.6, -77, 9, 8)],
  2.4,
);
const FELL_TREES = strewn(
  FELL,
  FELL_TOP,
  [['while-tree', 4]],
  9,
  23,
  [0.8, 1.1],
  [clear(-40.6, -77, 6.4)],
  2.4,
);
const GROWN = [...TREES, ...KNOLL_TREES, ...FELL_TREES];
const low = (area: Outline, y: number, count: number, seed: number, avoid: readonly Outline[]) =>
  strewn(
    area,
    y,
    [
      ['while-bush', 3],
      ['while-meadow', 4],
      ['while-meadow', 4],
      ['while-drift', 3],
    ],
    count,
    seed,
    [0.8, 1.35],
    [...avoid, ...GROWN.map(([, x, , z]) => clear(x, z, 1.1))],
  );
export const STREWN: readonly Row[] = [
  ...GROWN,
  ...low(LAWN_GROUND, LAWN, 420, 24, HILLS),
  ...low(KNOLL, KNOLL_TOP, 14, 25, [clear(40.6, -77, 7, 6)]),
  ...low(FELL, FELL_TOP, 26, 26, [clear(-40.6, -77, 4)]),
];

export const LONGWHILE_BLOCKING: Readonly<Record<string, number>> = {
  'while-lamp': 0.6,
  'while-stone': 0.92,
  'while-tree': 0.18,
  'while-bush': 0.7,
  'while-lever': 0.9,
  'while-works-door': 0.95,
  'while-noon-door': 0.95,
  'while-bench': 0.9,
  'while-flower-clock': 0.9,
  'while-water-clock': 0.95,
  'while-ice-dial': 0.9,
  'while-cuckoo-house': 0.95,
  'while-barn': 0.96,
  'while-stall': 0.95,
  'while-sheaf': 0.8,
  'while-mark': 0.7,
};
