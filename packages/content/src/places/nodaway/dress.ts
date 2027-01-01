import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { offJetty } from '../simmerdown/at.ts';
import { clear } from '../swelter/shape.ts';
import {
  BED,
  COUNT,
  DOORS,
  HOUSES,
  HUNG,
  JETTY,
  LEVEL,
  MOONS,
  ROCK_DOOR,
  SHOP,
  SPOTS,
  SQUARE,
} from './at.ts';
import { BELLS, PICNIC } from './old.ts';
import {
  BAY,
  CRATER,
  HUNG_POND,
  heightAt,
  LANDINGS,
  type Outline,
  ROADS,
  ROCKS,
  SAND_GROUND,
  SHAPE,
} from './shape.ts';

/**
 * What stands on Nodaway: the houses of Forty Winks on their ropes, the wall that sheep go over, the
 * bed on the Nod, the doors that stand alone, and whatever grows where nobody has woken up yet. A
 * row's height is that of the ground at its spot.
 */
const { lawn: LAWN, sand: SAND } = LEVEL;
const on = (
  model: string,
  x: number,
  z: number,
  turn = 0,
  variant = 0,
  size = 1,
  lift = 0,
): Row => [model, x, (heightAt(x, z) ?? LAWN) + lift, z, turn, variant, size];

const LAMP_SPOTS: readonly Corner[] = [
  // From the landing to Forty Winks, and north through the meadow.
  [-3, 86],
  [3, 76],
  [-8.6, 68],
  [8.6, 53],
  [-2.4, 44],
  [5.4, 33],
  [-0.4, 20],
  [6.4, 7],
  [-0.2, -7],
  [6.4, -22],
  [0.6, -34],
  [8.4, -46],
  [4, -58.6],
  // The Brink, and round the Bay.
  [16, -20],
  [15, 8],
  [14, 29.6],
  [24.4, 57],
  [37, 62],
  [31.6, 38],
  [48, 36.6],
  [66, 30],
  [86, 30.4],
  [89, 4],
  [95, -18],
  [88, -37.4],
  [70, -49.6],
  [30, -53.6],
  [44, -44.6],
  // The Nod.
  [3, -72.6],
  [24, -74.6],
  [-9, -77],
  // West, by the Long Count and round behind the rock.
  [-17, 58],
  [-36, 52],
  [-52, 46],
  [-69, 33],
  [-79, 11],
  [-91, -12],
  [-87, -32],
  [-78, -51],
  [-61, -73],
  [-38, -81],
  [-18, -69],
  [-60, 14],
  [-42, 4.6],
  [-25, 5.4],
];
export const LAMPS: readonly Row[] = [
  ...LAMP_SPOTS.map(([x, z], i) => on('nod-lamp', x, z, i * 40)),
  on('nod-stall', SHOP.x, SHOP.z, SHOP.turn),
];

/** Drops of water that have not come down yet: x, z, how high, and which of the three. */
const DROPS: readonly (readonly [number, number, number, number])[] = [
  [-28, 22, 1.6, 0],
  [-11, 22.6, 2.6, 1],
  [-13, 7, 3.6, 2],
  [-29, 8.4, 4.2, 1],
  [-22, 4, 2.2, 0],
  [-36, 16, 3.2, 2],
  [-8, 25.6, 4.6, 0],
  [-44, 22, 2, 1],
  [-50, 16, 3.8, 0],
  [-34, 25, 5, 1],
  [9, 21, 3.4, 2],
  [10, 1, 2.4, 0],
];
/** Small stars that hang over the island by day and by night: x, z, how high over the ground, and which of the three. */
const STARS: readonly (readonly [number, number, number, number])[] = Array.from(
  { length: 84 },
  (_, i) => {
    const angle = i * 2.39996;
    const far = 10 + 9.6 * Math.sqrt(i);
    return [
      Math.round(Math.sin(angle) * far * 10) / 10,
      Math.round(Math.cos(angle) * far * 10) / 10,
      5.4 + ((i * 7) % 11) * 0.85,
      i % 3,
    ] as const;
  },
);

/** What one walks under, and what stands so high that it is seen from far off. */
export const HANGING: readonly Row[] = [
  ...MOONS.map(([x, y, z, which], i): Row => ['nod-moon', x, y, z, 45 + i * 4, which]),
];
/** The rocks over the Bay, which are walked on. */
export const FLOATING: readonly Row[] = SHAPE.drifting.map(
  ({ x, y, z }, i): Row => ['nod-drift', x, y, z, 0, i],
);
export const LANDMARK: Row = ['nod-rock', SPOTS['the-toe'].x, 0, SPOTS['the-toe'].z];

export const THINGS: readonly Row[] = [
  ...BELLS,
  ...PICNIC,
  ['landing-bell', offJetty(JETTY, 3.2, -2.4).x, SAND, offJetty(JETTY, 3.2, -2.4).z, -20],
  ...HOUSES.map(([x, z, turn, which]) => on('nod-house', x, z, turn, which)),
  ...DOORS.map(({ x, y, z, turn }, i): Row => ['nod-door', x, y, z, turn, i]),
  ['nod-rock-door', ROCK_DOOR.x, LAWN, ROCK_DOOR.z, ROCK_DOOR.turn],
  ['nod-pond', HUNG.x, LAWN, HUNG.z],
  ...DROPS.map(([x, z, up, which], i) => on('nod-drop', x, z, i * 50, which, 1, up)),
  ...STARS.map(([x, z, up, which], i) => on('nod-star', x, z, i * 70, which, 1, up)),
  // The Long Count.
  on('nod-wall', COUNT.x, COUNT.z, COUNT.turn),
  on('nod-tally', -80.6, -8, 60),
  // The Nod: a bed for somebody very large, made, and pillows that fell out of it.
  on('nod-bed', BED.x, BED.z, BED.turn),
  on('nod-pillow', 27, -79, 40, 0),
  on('nod-pillow', -14.6, -82, 120, 1),
  on('nod-pillow', 20.4, -88, 10, 2),
  on('nod-pillow', -62, 26, 30, 0),
  on('nod-pillow', 44, 33, 80, 1),
  on('nod-pillow', 30, -44, 0, 2),
  on('nod-pillow', -30, -88, 60, 1),
  on('nod-pillow', 84, 50, 20, 0),
  // Where the rock came through, the ground was darned.
  ...Array.from({ length: 11 }, (_, i): Row => {
    const angle = 0.5 + i * 0.56;
    return on(
      'nod-stitch',
      SPOTS['the-toe'].x + Math.sin(angle) * 30.6,
      SPOTS['the-toe'].z + Math.cos(angle) * 30.6,
      (angle * 180) / Math.PI,
      i % 2,
    );
  }),
  // What came down with it, and grew.
  on('nod-crystal', -9, -12, 0, 0),
  on('nod-crystal', -62, -6, 50, 1),
  on('nod-crystal', -75, -24, 100, 0),
  on('nod-crystal', -26, -76.6, 10, 1),
  on('nod-crystal', -66, -65, 70, 0),
  on('nod-crystal', -4, -52, 20, 1),
  on('nod-crystal', 12.6, -50, 120, 2),
  on('nod-crystal', -45, -2, 30, 2),
  on('nod-crystal', -80, -46, 30, 2),
  // Seats: over the Bay, at the Count, by the pond and on the Nod.
  on('nod-hammock', 17, -4, 90),
  on('nod-hammock', 88.6, -16, -90),
  on('nod-hammock', 20, -78, 0),
  on('nod-hammock', -12, 29, 20),
  on('nod-hammock', -82, 5, 110),
  on('nod-hammock', 5.4, 71, 170),
];

const STACKS: readonly (readonly [number, number, number, number])[] = [
  [26, 103, 0, 1],
  [-24, 101, 1, 1],
  [-46, 94, 2, 0.9],
  [104, 42, 0, 1.1],
  [110, 24, 1, 1],
  [110, -18, 2, 1],
  [104, -46, 0, 1],
  [88, -78, 1, 1.1],
  [34, -106, 2, 1],
  [-8, -108, 0, 1],
  [-40, -101, 1, 1],
  [-76, -84, 2, 1.1],
  [-98, -62, 0, 1],
  [-109, -26, 1, 0.9],
  [-106, 24, 2, 1],
  [-94, 46, 0, 0.9],
];
/** Rocks that hang a hand's breadth over the sea round the island. */
export const AFLOAT: readonly Row[] = STACKS.map(
  ([x, z, which, size], i): Row => ['nod-stack', x, 0, z, i * 67, which, size],
);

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
const { hush, 'moon-basin': basin, 'toll-rock': toll } = SPOTS;
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.3)),
  ...LANDINGS,
  BAY,
  CRATER,
  HUNG_POND,
  clear(hush.x, hush.z, 11),
  clear(basin.x, basin.z, 15),
  clear(toll.x, toll.z, 16.6),
  clear(SQUARE.x, SQUARE.z, SQUARE.far + 1),
  clear(SHOP.x + 1.4, SHOP.z + 2, 4, 4),
  clear(COUNT.x, COUNT.z, 9, 5),
  clear(BED.x, BED.z, 7, 6),
  clear(2, -31, 7, 7),
  clear(-5, -38, 5, 4),
  // The rims of the waters, for whoever fishes there.
  clear(HUNG.x, HUNG.z, HUNG.r + 3),
  clear(20, -8, 6, 24),
  clear(88, -7, 6, 16),
  ...DOORS.map(({ x, z }) => clear(x, z, 3.4)),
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
        heightAt(x, z) ?? LAWN,
        z,
        (turn * 180) / Math.PI,
        variant,
        scale,
      ],
    );

/** Groves with clearings between them: the middle, how far, and how many trees. */
const GROVES: readonly (readonly [number, number, number, number])[] = [
  [-28, 64, 7, 5],
  [-40, 62, 6, 5],
  [18, 80, 6, 4],
  [-18, 84, 6, 4],
  [34, 72, 7, 6],
  [44, 76, 5, 4],
  [34, 50, 5, 4],
  [84, 36, 5, 4],
  [60, 38, 6, 3],
  [12, 42, 5, 4],
  [-14, 42, 6, 5],
  [-32, 40, 7, 6],
  [-62, 34, 6, 5],
  [-50, 24, 7, 6],
  [-68, 2, 5, 4],
  [-10, -3, 4, 3],
  [-94, 8, 5, 4],
  [-90, -40, 6, 5],
  [-80, -58, 6, 5],
  [-52, -82, 6, 5],
  [-24, -82, 4, 3],
  [14, -38, 5, 4],
  [16, -60, 5, 4],
  [30, -60, 5, 4],
  [34, -86, 5, 4],
  [76, -56, 5, 3],
  [90, -46, 4, 3],
  [60, 27, 5, 2],
];
const TREES = GROVES.flatMap(([x, z, r, count], i) =>
  strewn(circle(x, z, r, r, 0), [['nod-tree', 4]], count, 501 + i, [0.9, 1.5], 1.2, [], 0.8),
);
const trunks = TREES.map(([, x, , z]) => clear(x, z, 0.9));
const UNDER = GROVES.flatMap(([x, z, r], i) =>
  strewn(
    circle(x, z, r + 1.8, r + 1.8, 0),
    [
      ['nod-tuft', 4],
      ['nod-tuft', 4],
      ['nod-bell', 4],
    ],
    Math.round(r * 1.8),
    601 + i,
    [0.8, 1.3],
    0.6,
    trunks,
    0.15,
  ),
);
/** Drifts of flowers that shine after dark: the middle, how long and wide, which way, and how many. */
const DRIFTS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-8, 80, 6, 2, 70, 12],
  [8, 82, 5, 2, 20, 10],
  [-20, 72, 5, 2, 30, 9],
  [20, 62, 5, 1.6, 80, 9],
  [-8, 38, 6, 2, 20, 12],
  [9, 36, 5, 2, 30, 9],
  [-32, 28, 7, 2.4, 70, 14],
  [-16, 26, 5, 2, 80, 10],
  [-38, 12, 5, 2, 60, 9],
  [-56, 6, 7, 2, 80, 12],
  [-68, 16, 6, 2, 60, 11],
  [-4, 22, 5, 2, 10, 10],
  [8, 12, 5, 1.8, 0, 9],
  [-2, -14, 6, 2, 0, 11],
  [9, -24, 5, 2, 0, 9],
  [-7, -46, 5, 2, 50, 10],
  [-12, -62, 6, 2, 45, 11],
  [18, -46, 5, 2, 80, 9],
  [22, -56, 6, 2, 85, 10],
  [-76, -12, 7, 2, 5, 13],
  [-92, -30, 6, 2, 10, 11],
  [-72, -62, 7, 2, 50, 12],
  [-42, -74, 7, 2, 80, 13],
  [-10, -86, 5, 1.8, 80, 9],
  [14, -74, 4, 1.4, 80, 7],
  [28, -84, 4, 1.6, 10, 7],
  [56, -44.6, 7, 1.6, 90, 11],
  [82, -42, 5, 1.8, 40, 9],
  [72, 28, 7, 1.8, 85, 12],
  [48, 28, 6, 1.6, 85, 10],
  [34, 30, 5, 2, 60, 9],
  [86, 44, 5, 2, 30, 9],
  [46, 40, 5, 2, 60, 9],
  [-76, 36, 5, 2, 50, 9],
  [-48, 56, 5, 1.8, 40, 9],
  [92, 26, 4, 1.4, 0, 7],
];
const BEDS = DRIFTS.flatMap(([x, z, long, wide, turn, count], i) =>
  strewn(
    circle(x, z, long, wide, turn),
    [['nod-bell', 4]],
    count,
    701 + i,
    [0.95, 1.6],
    0.6,
    trunks,
    0.05,
  ),
);
const besideDrifts = DRIFTS.map(([x, z]) => clear(x, z, 3));
const box = (minX: number, minZ: number, maxX: number, maxZ: number): Outline =>
  clear((minX + maxX) / 2, (minZ + maxZ) / 2, (maxX - minX) / 2, (maxZ - minZ) / 2);
/** Between them: grass, and crumbs of the rock that lie a little over the ground. */
const OPEN = (
  [
    [-104, -100, 0, 0, 64],
    [0, -100, 104, 0, 56],
    [-104, 0, 0, 96, 70],
    [0, 0, 104, 96, 62],
  ] as const
).flatMap(([ax, az, bx, bz, count], i) =>
  strewn(
    box(ax, az, bx, bz),
    [
      ['nod-crumb', 4],
      ['nod-tuft', 4],
    ],
    count,
    801 + i,
    [0.8, 1.5],
    1.4,
    [...trunks, ...besideDrifts],
  ),
);
/** What the sea brings in its sleep: shells that shine, along the whole beach. */
const WASHED = strewn(
  SAND_GROUND,
  [
    ['nod-shell', 3],
    ['nod-tuft', 4],
  ],
  420,
  901,
  [0.8, 1.3],
  0.7,
  [],
  1.2,
).filter(([, , y]) => y === SAND);
/** On the rocks over the Bay, as much as there is room for beside the stones one leaps from. */
const ALOFT = ROCKS.flatMap(({ outline }, i) => {
  const { x = 0, z = 0 } = SHAPE.drifting[i] ?? {};
  return strewn(outline, [['nod-bell', 4]], 5, 951 + i, [0.8, 1.1], 0.5, [clear(x, z, 2.2)], 0.2);
});
export const STREWN: readonly Row[] = [
  ...TREES,
  ...UNDER,
  ...BEDS,
  ...WASHED,
  ...OPEN,
  ...ALOFT,
].filter(([, x, , z]) => !insideOutline(clear(hush.x, hush.z, 11), x, z));

export const NODAWAY_BLOCKING: Readonly<Record<string, number>> = {
  'nod-lamp': 0.5,
  'nod-tree': 0.18,
  'nod-crumb': 0.7,
  'nod-house': 0.72,
  'nod-stall': 0.9,
  'nod-door': 0.9,
  'nod-rock-door': 0.9,
  'nod-wall': 0.95,
  'nod-tally': 0.8,
  'nod-bed': 0.9,
  'nod-pillow': 0.8,
  'nod-crystal': 0.7,
  'nod-hammock': 0.9,
  'nod-stack': 0.8,
  'nod-star': 0,
  'nod-drop': 0,
  'nod-drift': 0,
  'nod-pond': 0,
  'nod-moon': 0,
  'nod-rock': 0,
  'nod-stitch': 0,
};
