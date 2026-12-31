import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, placements, type Row, scatter } from '../../maps/rows.ts';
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
  COGS,
  HILLS,
  HOLES,
  heightAt,
  LAKE,
  LANDINGS,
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
const { lawn: LAWN, sand: SAND, ice: ICE, court: COURT, crown: CROWN, meadow: MEADOW } = LEVEL;
const { fell: FELL, knoll: KNOLL, ridge: RIDGE } = LEVEL;
const { flowers, stones, tower, carousel, bowls, hall } = SHAPE;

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
  // At the foot and the head of what one climbs.
  ['while-lamp', -21, LAWN, -51.6],
  ['while-lamp', -27.2, FELL, -66],
  ['while-lamp', -37, CROWN, -73.6],
  ['while-lamp', 44.6, LAWN, -50.2],
  ['while-lamp', 37, SHAPE.levels.bloom, -61.6],
  ['while-lamp', 45.4, KNOLL, -71.4],
  ['while-lamp', 57.4, LAWN, 12.4],
  ['while-lamp', 67.6, MEADOW, 10.6],
  ['while-lamp', -57.2, LAWN, 16.4],
  ['while-lamp', -67, RIDGE, 9],
  ['while-lamp', -63.4, RIDGE, 31.6],
  ['while-lamp', 65.4, LAWN, 39.6],
  ['while-lamp', -53.4, LAWN, -29],
  ['while-lamp', -19, LAWN, 72.6],
  ['while-lamp', -34.6, LAWN, 71.6],
  ['while-lamp', 20, LAWN, 70.2],
];

/** Where ways fork or end, a face without hands lies in the ground: x, z, turn and size. */
const FACES: readonly (readonly [number, number, number, number])[] = [
  [29, -50, 20, 1],
  [50, 29, 70, 1],
  [-50, 29, -40, 1],
  [-45, -30, 10, 1],
  [0, 58, 0, 1.2],
  [0, -56, 0, 1.2],
  [58, 0, 0, 1.2],
  [-58, 0, 0, 1.2],
  [-23.4, -72.6, 30, 0.8],
  [-68.4, 14, 0, 0.7],
  [37, -69.6, 0, 0.7],
];
const DUNES: readonly (readonly [number, number, number, number, number])[] = [
  [19, 82.4, 20, 0, 1],
  [28, 80, -10, 1, 1.1],
  [36.6, 76.6, 30, 0, 0.9],
  [99.4, 12, 80, 1, 1.1],
  [100.4, 22, 96, 0, 1],
  [98, 33, 60, 1, 1],
  [94, 47, 40, 0, 0.9],
  [95, -3, 100, 0, 0.9],
];

export const THINGS: readonly Row[] = [
  ...QUARTERHOLM_THINGS,
  ...HOURS,
  ['landing-bell', JETTY.x + 3.2, SAND, JETTY.z - 2.4, -20],
  // Under and beside the tower.
  ['while-lever', LEVER.x, COURT, LEVER.z, LEVER_TURN],
  ['while-works-door', WORKS_DOOR.x, COURT, WORKS_DOOR.z],
  ['while-noon-door', NOON_DOOR.x, COURT, NOON_DOOR.z, 90],
  ['while-bench', 19, LAWN, 19, 225],
  ['while-bench', -19, LAWN, 19, 135],
  ['while-bench', 19, LAWN, -19, 315],
  ['while-bench', -19, LAWN, -19, 45],
  // The other clocks, and none of them agree.
  ['while-flower-clock', flowers.x, MEADOW, flowers.z],
  ['while-dial-needle', flowers.x, MEADOW, flowers.z],
  ['while-water-clock', -77, RIDGE, 33.8, 0],
  ['while-ice-dial', -17.6, FELL, -73.4, 0],
  ['while-cuckoo-house', CUCKOO_HOUSE.x, KNOLL, CUCKOO_HOUSE.z, 0],
  // What each quarter has built to the time, in the stone, the blue and the gold of the tower.
  ['while-carousel-stand', carousel.x, CROWN, carousel.z],
  ['while-great-bowls', bowls.x, LAWN, bowls.z],
  ...SHAPE.peaks.map(
    ([x = 0, z = 0, size = 1, which = 0]): Row => ['while-peak', x, LAWN, z, x * 7, which, size],
  ),
  ...SHAPE.saddles.map(
    ([x = 0, z = 0, size = 1, turn = 0]): Row => ['while-saddle', x, LAWN, z, turn, 0, size],
  ),
  // Cogs that have stopped, and faces of clocks laid into the ground.
  ...COGS.filter(([, , , , , , speed]) => speed === 0).map(
    ([x, y, z, turn, size, variant]): Row => ['while-cog', x, y, z, turn, variant, size],
  ),
  ...FACES.map(([x, z, turn, size]): Row => ['while-face', x, heightAt(x, z), z, turn, 0, size]),
  // Trees that stand where two seasons meet, and wear both.
  ['while-two-tree', 91.4, LAWN, 0, 0, 0],
  ['while-two-tree', -86.8, LAWN, 0, 90, 0],
  ['while-two-tree', 0, LAWN, -85, 40, 0],
  ...DUNES.map(
    ([x, z, turn, variant, size]): Row => ['while-dune', x, SAND, z, turn, variant, size],
  ),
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
  clear(flowers.x, flowers.z - 4, 10.4, 7.4),
  clear(-77, 34.6, 4, 3.4),
  clear(-17.8, -72.4, 4.4, 4.6),
  round(carousel, 7.6),
  round(bowls, 6),
  round(hall, 9, 5.4),
  clear(CUCKOO_HOUSE.x, -77, 7, 7),
  round({ x: 76.6, z: 37.4 }, 9.4, 4.8),
  ...LANDINGS,
  clear(-26, 68, 17, 10),
  round(SPOTS.weighhouse, 14.6),
  round(SPOTS['upturned-glass'], 30, 16),
  // The snowbank with its gap, and the ice below the Fell.
  clear(-42, -58, 7, 5),
  clear(-56, -61, 5, 6),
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
/** Whether the ground lies level so far round a spot, and is lawn. */
const isLevel = (x: number, z: number, far: number): boolean =>
  [
    [0, 0],
    [far, 0],
    [-far, 0],
    [0, far],
    [0, -far],
  ].every(
    ([dx = 0, dz = 0]) =>
      insideOutline(LAWN_GROUND, x + dx, z + dz) && heightAt(x + dx, z + dz) === heightAt(x, z),
  );
const circle = (x: number, z: number, r: number): Outline =>
  Array.from(
    { length: 14 },
    (_, i): Corner => [
      x + r * Math.sin((i / 14) * Math.PI * 2),
      z + r * Math.cos((i / 14) * Math.PI * 2),
    ],
  );
/** Trees in pairs along the four roads, wherever there is room beside them. */
const AVENUE: readonly Row[] = [27.4, 46, 63, 72].flatMap((out, i): Row[] =>
  [0, 90, 180, 270].flatMap((turn): Row[] => {
    const angle = (turn * Math.PI) / 180;
    return [-6.8, 6.8].flatMap((side): Row[] => {
      const x = Math.round((Math.sin(angle) * out + Math.cos(angle) * side) * 100) / 100;
      const z = Math.round((Math.cos(angle) * out - Math.sin(angle) * side) * 100) / 100;
      const isFree = isLevel(x, z, 1.4) && !KEPT.some((kept) => insideOutline(kept, x, z));
      return isFree ? [['while-tree', x, heightAt(x, z), z, i * 77 + turn, 2, 1.05]] : [];
    });
  }),
);
const besideAvenue = AVENUE.map(([, x, , z]) => clear(x, z, 2.6));
/** Groves, with clearings between them: `GROVES` in `tools/models/shape_longwhile.py`. */
const GROVES = SHAPE.groves.map(([x = 0, z = 0, r = 0, count = 0]) => ({ x, z, r, count }));
const TREES = GROVES.flatMap(({ x, z, r, count }, i) =>
  strewn(
    circle(x, z, r),
    heightAt(x, z),
    [['while-tree', 4]],
    count,
    201 + i,
    [0.95, 1.75],
    besideAvenue,
    0.7,
  ).filter(([, tx, y, tz]) => isLevel(tx, tz, 1.3) && heightAt(tx, tz) === y),
);
const GROWN = [...AVENUE, ...TREES];
const trunks = GROWN.map(([, x, , z]) => clear(x, z, 1.1));
const DRIFTS: Kinds = [
  ['while-meadow', 4],
  ['while-meadow', 4],
  ['while-bush', 3],
  ['while-drift', 3],
];
/** Undergrowth in and round the groves, flowers in long drifts between them, and little on the open lawn. */
const UNDER = GROVES.flatMap(({ x, z, r }, i) =>
  strewn(
    circle(x, z, r + 1.8),
    heightAt(x, z),
    DRIFTS,
    Math.round(r * 2.4),
    301 + i,
    [0.8, 1.35],
    trunks,
    0.2,
  ),
);
/** Drifts of flowers: the middle, how long and wide, and which way, in degrees. */
const FLOWERS: readonly (readonly [number, number, number, number, number])[] = [
  [9, 40, 9, 2.2, 0],
  [30, 58, 6, 2, 60],
  [70, 24.4, 5, 2.2, 90],
  [84, 26, 5, 2, 40],
  [73, 9.4, 6, 1.8, 90],
  [88, 17, 6, 1.6, 0],
  [30, 9, 7, 2, 90],
  [66, -7, 8, 2, 80],
  [-9, 47, 7, 2, 0],
  [-30, 9, 7, 2, 90],
  [-46, 23, 5, 2, 20],
  [-57, 42, 5, 2, 60],
  [-9, -30, 8, 2, 0],
  [-31, -9, 8, 2, 90],
  [-70, -11, 8, 2.4, 80],
  [-85, -40, 6, 2, 0],
  [9, -46, 6, 2, 0],
  [30, -9, 7, 2, 90],
  [27, -61, 6, 2, 80],
  [45, -82, 6, 2, 80],
  [55, -66, 5, 2, 40],
  [58, -20, 7, 2, 50],
  [10, -82, 7, 2, 10],
];
const BEDS = FLOWERS.flatMap(([x, z, long, wide, turn], i) => {
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  const bed = circle(0, 0, 1).map(
    ([a, b]): Corner => [x + a * wide * cos + b * long * sin, z + b * long * cos - a * wide * sin],
  );
  return strewn(
    bed,
    heightAt(x, z),
    [['while-meadow', 4]],
    long * 2,
    401 + i,
    [0.9, 1.4],
    trunks,
    0.05,
  );
});
const OPEN = strewn(
  LAWN_GROUND,
  LAWN,
  [
    ['while-meadow', 4],
    ['while-drift', 3],
  ],
  70,
  24,
  [0.8, 1.2],
  [...trunks, ...Object.values(HILLS)],
);
export const STREWN: readonly Row[] = [
  ...GROWN,
  ...[...UNDER, ...BEDS, ...OPEN].filter(
    ([, x, y, z]) => isLevel(x, z, 0.7) && heightAt(x, z) === y,
  ),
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
  'while-dial-needle': 0.9,
  'while-water-clock': 0.95,
  'while-ice-dial': 0.9,
  'while-cuckoo-house': 0.95,
  'while-barn': 0.96,
  'while-stall': 0.95,
  'while-sheaf': 0.8,
  'while-mark': 0.7,
  'while-carousel-stand': 0.94,
  'while-great-bowls': 0.95,
  'while-cog': 0.9,
  'while-two-tree': 0.3,
  'while-dune': 0.8,
  'while-peak': 0.74,
  'while-saddle': 0.74,
};
