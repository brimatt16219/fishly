import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { offJetty } from '../simmerdown/at.ts';
import { clear } from '../swelter/shape.ts';
import {
  BEACON,
  BONES,
  CASTLE,
  CASTLE_DOOR,
  CULVERT,
  DOME,
  FOUNDER,
  GATEHOUSE,
  GLASSHOUSE,
  HOUSES,
  JETTY,
  LEVEL,
  LODGE,
  NEEDLE,
  OLD_TREE,
  ORRERY,
  SEATOWER,
  SHOP,
  SPOTS,
  STABLE,
  WATCH,
} from './at.ts';
import { BELLS } from './old.ts';
import { heightAt, INK, LANDINGS, type Outline, ROADS } from './shape.ts';

/**
 * What stands on Duskquill round the castle: the outer court, the village lane, the great orrery,
 * the ruins of the lost wing, and whatever grows there. A row's height is that of the ground at its spot.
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

/** Lamps: x, z and which of the three. */
const LAMP_SPOTS: readonly (readonly [number, number, number])[] = [
  // From the landing up to the yard, and along the lane.
  [-7.4, 87, 0],
  [-1, 83.4, 1],
  [-7.6, 73.2, 0],
  [-1.2, 66.4, 1],
  [-17, 73.8, 1],
  [-25.4, 79.4, 0],
  [-35, 77.4, 1],
  [-44.8, 74.2, 0],
  [-43.4, 60.4, 2],
  // The school.
  [-9.8, 57, 0],
  [-2.4, 50, 0],
  [-20.8, 49.4, 1],
  [-20.8, 41.4, 1],
  [-2.6, 32.4, 0],
  [-10, 22.6, 0],
  [9.4, 39.4, 1],
  [-1.6, 11.4, 0],
  [-34.6, 22.8, 0],
  [-31, 29, 1],
  // The court and the shelves.
  [-3.2, 2, 0],
  [8, -6.4, 1],
  [-1.4, -20.6, 0],
  [9.4, -20.6, 0],
  [-8, -23.6, 1],
  [18, -9.8, 0],
  [-2.6, -33, 0],
  [-12, -40, 1],
  [16.6, -36.6, 1],
  [-27, -26, 0],
  [-26.6, -10, 1],
  [-3.6, -53.8, 0],
  [-17, -53.6, 1],
  [-32, -44.4, 0],
  [-39.2, -22, 1],
  [17.4, -63.8, 0],
  [-12, -63.6, 1],
  [-19.4, -69.4, 0],
  [-26.4, -69.4, 0],
  [-38, -60.6, 1],
  [-49.6, -52.6, 0],
  [-48.4, -38, 1],
  [-48.4, -22, 0],
  // The old wing, where few of them are lit by anybody.
  [-52, 1.6, 2],
  [-68.8, 8, 2],
  [-76.4, -9.4, 2],
  [-68.6, -4.8, 2],
  // The crag and the west.
  [-68.4, 27.4, 0],
  [-50.4, 33, 0],
  [-49.4, 44, 2],
  [-84, 27, 2],
  [-90.4, 48.6, 2],
  // East of the ink.
  [36.6, 73.6, 0],
  [39.6, 52, 1],
  [38, 32.6, 0],
  [32.6, 10, 1],
  [33.4, -16.6, 0],
  [41.8, -32.4, 2],
  [57.6, -8.4, 2],
  [81, -4.4, 2],
  [95.2, -22, 2],
  [44.2, -52, 2],
  [59, -56, 2],
  [81, -38, 2],
  [49.4, -22.6, 2],
];
export const LAMPS: readonly Row[] = [
  ...LAMP_SPOTS.map(([x, z, which], i) => on('dusk-lamp', x, z, i * 47, which)),
  on('dusk-beacon', BEACON.x, BEACON.z),
  on('dusk-shop', SHOP.x, SHOP.z, SHOP.turn),
  ...HOUSES.map(([x, z, turn, which]) => on('dusk-house', x, z, turn, which)),
];

export const THINGS: readonly Row[] = [
  ...BELLS,
  ['landing-bell', offJetty(JETTY, 3.2, -2.4).x, SAND, offJetty(JETTY, 3.2, -2.4).z, -20],
  // The outer court inside its wall.
  on('dusk-stable', STABLE.x, STABLE.z),
  on('dusk-lodge', LODGE.x, LODGE.z),
  on('dusk-glasshouse', GLASSHOUSE.x, GLASSHOUSE.z),
  on('dusk-fountain', FOUNDER.x, FOUNDER.z, 30),
  on('dusk-turret', 9.8, 56.8, 45, 1),
  on('dusk-turret', -34.6, 13.4, 225, 0),
  on('dusk-turret', 9.6, 11.6, 135, 0),
  on('dusk-lectern', -14, 25, 200),
  on('dusk-lectern', 15.6, -20.6, 160),
  on('dusk-banner', -11, 62.8, 0, 0),
  on('dusk-banner', -1, 62.8, 0, 1),
  on('dusk-banner', -20.6, 53.6, 0, 2),
  on('dusk-banner', -20.6, 35, 0, 0),
  // The forecourt, and the way up.
  on('dusk-orrery', ORRERY.x, ORRERY.z),
  on('dusk-banner', -2, -19, 0, 1),
  on('dusk-banner', 10, -19, 0, 2),
  on('dusk-culvert', CULVERT.x, CULVERT.z, CULVERT.turn),
  // The lost wing.
  on('dusk-ruin', -92.4, 7.4, 6, 0),
  on('dusk-ruin', -64.4, 5.6, 170, 1),
  on('dusk-ruin', -63, 18.8, 4, 3),
  on('dusk-ruin', -98.6, 19, 12, 4),
  on('dusk-ruin', -56.4, -3.4, 84, 4),
  on('dusk-ruin', -95, -24.4, -28, 4, 1.2),
  on('dusk-ruin', -72, 10.8, 0, 2),
  on('dusk-oldtree', OLD_TREE.x, OLD_TREE.z, 0, 0, OLD_TREE.size),
  // The crag.
  on('dusk-watch', WATCH.x, WATCH.z, 90),
  // Seats: in the lane, in both courts, on every terrace, and on the down.
  on('dusk-bench', -17.6, 80.8, 180, 0),
  on('dusk-bench', -8.4, 81, 180, 1),
  on('dusk-bench', -14.4, 43.2, 0, 0),
  on('dusk-bench', 14.4, -4.6, 200, 1),
  on('dusk-bench', -14.6, 0, 20, 0),
  on('dusk-bench', 21, -40, 300, 0),
  on('dusk-bench', -20.4, -46.6, 20, 1),
  on('dusk-bench', -48, -17, 90, 1),
  on('dusk-bench', 63, -38.4, 180, 0),
  on('dusk-bench', 38.8, 66, 270, 1),
  on('dusk-bench', 38.6, -52.6, 90, 0),
  // Clipped by somebody with opinions.
  on('dusk-hedge', -10.2, 47.4, 0, 0),
  on('dusk-hedge', -2.2, 45, 0, 1),
  on('dusk-hedge', -9.8, 30, 0, 1),
  on('dusk-hedge', -2.6, 27, 0, 0),
  on('dusk-hedge', -9.4, 12, 0, 2),
  on('dusk-hedge', 0.6, 5, 0, 1),
  on('dusk-hedge', -17.4, 57.4, 0, 0),
  on('dusk-hedge', 14.4, -1, 0, 0),
  on('dusk-hedge', 14.4, -25, 0, 2),
];

const STACKS: readonly (readonly [number, number, number, number])[] = [
  [40, 102, 0, 0.9],
  [-24, 103, 1, 0.9],
  [-42, 95, 0, 1],
  [-70, 95, 1, 1.1],
  [-97, 82, 0, 1],
  [-109, 62, 1, 1],
  [-112, 24, 0, 1.1],
  [-116, -4, 1, 1],
  [-108, -34, 0, 1],
  [-93, -48, 1, 1.2],
  [-91, -84, 0, 1.2],
  [-76, -101, 1, 1.2],
  [-48, -104, 0, 1],
  [-30, -103, 1, 0.9],
  [22, -101, 0, 1],
  [44, -92, 2, 1],
  [76, -90, 3, 1],
  [92, -76, 2, 1.1],
  [100, -58, 3, 1],
  [113, -10, 2, 1],
];
/** Rocks in the sea round the island: slate in the west, chalk in the east. */
export const AFLOAT: readonly Row[] = [
  ...STACKS.map(([x, z, which, size], i): Row => ['dusk-stack', x, 0, z, i * 67, which, size]),
  ['dusk-seatower', SEATOWER.x, 0, SEATOWER.z],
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
const { 'brushwork-cove': cove, 'lodestone-rock': stone, 'skyglass-flats': flats } = SPOTS;
const round = (x: number, z: number, long: number, wide = long, turn = 0): Outline => {
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  return Array.from({ length: 14 }, (_, i): Corner => {
    const a = (i / 14) * Math.PI * 2;
    const [u, w] = [Math.sin(a) * wide, Math.cos(a) * long];
    return [x + u * cos + w * sin, z + w * cos - u * sin];
  });
};
const KEPT: readonly Outline[] = [
  ...ROADS.flatMap((road) => along(road, 2.3)),
  ...LANDINGS,
  ...INK,
  ...CASTLE.map(({ x, z, turn }) =>
    turn === 0 ? clear(x, z - 6, 12, 9.4) : clear(x - 6, z, 9.4, 9.8),
  ),
  clear(DOME.x, DOME.z, 15),
  clear(NEEDLE.x, NEEDLE.z, 6),
  clear(CASTLE_DOOR.x, CASTLE_DOOR.z + 2, 9, 4),
  clear(GATEHOUSE.x, GATEHOUSE.z, 10, 5),
  clear(STABLE.x + 1.6, STABLE.z, 7, 13),
  clear(LODGE.x, LODGE.z + 1.5, 7, 7),
  clear(GLASSHOUSE.x, GLASSHOUSE.z + 1.4, 5.4, 8),
  clear(FOUNDER.x, FOUNDER.z, 5.6),
  clear(ORRERY.x, ORRERY.z, 8.6),
  clear(SHOP.x, SHOP.z + 2, 4, 4),
  clear(BEACON.x, BEACON.z, 4),
  clear(CULVERT.x, CULVERT.z, 5),
  clear(WATCH.x, WATCH.z, 4.4),
  clear(BONES.x, BONES.z, 12, 5.6),
  clear(BONES.x + 16, BONES.z + 11, 5),
  clear(OLD_TREE.x, OLD_TREE.z, 6.6, 4.8),
  clear(cove.x, cove.z + 1, 17, 12),
  clear(flats.x, flats.z, 34),
  clear(stone.x, stone.z, 16),
  // The ruins.
  clear(-92.4, 7.4, 9.6, 3),
  clear(-64.4, 5.6, 4.6),
  clear(-63, 18.8, 6.4, 3),
];
const STANDING = placements([...LAMPS, ...THINGS]);
const FOOTPRINTS = footprintsData as unknown as Footprints;
type Kinds = readonly (readonly [string, number])[];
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

/** Groves with clearings between them: the middle, how far, how many trees, and whether they are the dark beeches. */
const GROVES: readonly (readonly [number, number, number, number, boolean])[] = [
  // The beeches stand in the west, between the school and the crag, and down to the lane.
  [-46, 14, 6, 6, true],
  [-52, 35, 5, 4, true],
  [-42, 36, 3, 2, true],
  [-86, 33, 6, 4, true],
  [-48, 58, 3, 2, true],
  [-52, 74, 5, 4, true],
  [-60, 30, 4, 3, true],
  [-80, 78, 5, 3, true],
  [-26, -33, 3, 2, true],
  [-24, -40, 4, 2, true],
  // The others by the ink, on the shelves and at the landing.
  [16, 4, 5, 4, false],
  [18, -24, 4, 3, false],
  [-14, 4, 3, 2, false],
  [17, 22, 3, 2, false],
  [16, 48, 3, 3, false],
  [16, 64, 4, 3, false],
  [-22, 87, 3, 2, false],
  [-42, 80, 4, 3, false],
  [33, 48, 3, 2, false],
  [32, 26, 3, 2, false],
  [32, 64, 3, 2, false],
  [31, 4, 3, 2, false],
  [44, -10, 4, 3, false],
  [22, -52, 3, 2, false],
  [-2, -42, 4, 3, false],
  [14, -55, 4, 3, false],
  [-24, -55, 4, 3, false],
  [-42, -14, 4, 3, false],
  [-62, -10, 3, 2, false],
  [44, -46, 4, 3, false],
  [82, -52, 4, 3, false],
  [68, -57, 3, 2, false],
  [-84, -26, 5, 4, false],
  [-99, 0, 4, 2, false],
  [-78, 10, 4, 3, false],
  [-54, -2, 3, 2, false],
];
const TREES = GROVES.flatMap(([x, z, r, count, isBeech], i) =>
  strewn(
    round(x, z, r),
    isBeech ? [['dusk-beech', 3]] : [['dusk-tree', 4]],
    count,
    501 + i,
    isBeech ? [0.8, 1.15] : [0.9, 1.35],
    1.2,
    [],
    0.7,
  ),
);
const trunks = TREES.map(([, x, , z]) => clear(x, z, 0.9));
type Drift = readonly [
  x: number,
  z: number,
  long: number,
  wide: number,
  turn: number,
  count: number,
  flower: number,
];
/** Drifts of flowers, one sort to each: the middle, how long and wide, which way, how many, and which. */
const DRIFTS: readonly Drift[] = [
  // Ink bells follow the ink, quill grass the lawns.
  [21, -4, 7, 1.6, 0, 16, 1],
  [18.6, 12, 7, 1.6, 0, 14, 1],
  [18, 56, 7, 1.6, 0, 14, 1],
  [31.6, 18, 7, 1.4, 0, 13, 1],
  [32, 56, 6, 1.4, 0, 12, 1],
  [22.6, -30, 5, 1.6, 0, 11, 1],
  [-14, 18, 3, 1.6, 0, 7, 0],
  [15.6, 30, 5, 1.4, 0, 9, 0],
  [-44, 44, 7, 1.6, 0, 12, 0],
  [-42.6, 22, 5, 1.6, 0, 9, 0],
  [-24, 5, 7, 1.6, 90, 13, 0],
  [10, 70, 4, 1.6, 90, 8, 0],
  // Lilies and buttons on the yard and the shelves, along the feet of the edges.
  [-28, 29, 5, 1.2, 90, 8, 2],
  [-35, 9.8, 1, 1, 0, 2, 2],
  [6, 45, 4, 1.6, 90, 8, 2],
  [-1, 17, 5, 1.2, 0, 8, 3],
  [-14.6, 52, 4, 1.6, 30, 8, 3],
  [-22, -29, 7, 1.6, 20, 12, 2],
  [2, -44, 8, 1.2, 90, 12, 5],
  [18, -47, 4, 1.4, 30, 7, 5],
  [-38, -5, 6, 1.4, 80, 10, 3],
  [-26, -58, 8, 1.2, 80, 12, 3],
  [-42, -34, 8, 1.4, 5, 12, 5],
  [-2, -58, 8, 1, 90, 10, 2],
  [-22, -46, 6, 1.4, 60, 9, 0],
  [15, -29, 4, 1.4, 60, 8, 5],
  [-13, -25.4, 3, 1, 60, 5, 5],
  // Chalk thrift all over the down and round the cove.
  [52, -38, 6, 2.4, 40, 14, 4],
  [66, -45.6, 6, 1.4, 90, 9, 4],
  [84, -14, 5, 2.4, 60, 10, 4],
  [70, -14, 7, 1.4, 90, 11, 4],
  [66, -22, 6, 2, 80, 11, 4],
  [70, -38, 5, 2, 80, 9, 4],
  [48, -16, 5, 1.4, 30, 8, 4],
  [88, -34, 5, 1.2, 0, 8, 4],
  [50, -56, 6, 2, 60, 11, 4],
  [72, -53, 5, 1.6, 80, 8, 4],
  [44, -4, 5, 1.8, 60, 9, 4],
  [90, -8, 4, 1.6, 0, 7, 4],
  [38, 26, 5, 1.2, 0, 8, 4],
  [40, 58, 4, 1.4, 0, 7, 4],
  // Red ribbon in the lane, between the doors.
  [-16.6, 69, 2, 1, 0, 4, 5],
  [-25, 67.8, 2, 1, 0, 4, 5],
  [-33.6, 65.8, 2, 1, 0, 4, 5],
  [-17.6, 84.6, 3, 1, 0, 6, 5],
  [-27, 82.4, 3, 1, 0, 6, 5],
  [-44, 67, 4, 1, 10, 7, 5],
];
const BEDS = DRIFTS.flatMap(([x, z, long, wide, turn, count, which], i) =>
  strewn(
    round(x, z, long, wide, turn),
    [['dusk-bloom', 1]],
    count,
    701 + i,
    [1, 1.55],
    0.6,
    trunks,
    0.05,
  ).map(([model, bx, y, bz, by, , size]): Row => [model, bx, y, bz, by, which, size]),
);
const besideDrifts = DRIFTS.map(([x, z]) => clear(x, z, 2.4));
/** What grows between them, and on what ground: grass of the lawns, of the down, fern in the old wing, and bents in the sand. */
type Field = readonly [
  box: readonly [number, number, number, number],
  count: number,
  grass: number,
  stone: number,
];
const FIELDS: readonly Field[] = [
  [[-44, 60, 20, 90], 34, 0, 0],
  [[-40, 8, 14, 60], 30, 0, -1],
  [[-56, 0, 22, 60], 40, 0, 0],
  [[-44, -36, 24, 4], 24, 0, 0],
  [[-44, -62, 30, -30], 46, 0, 0],
  [[-76, -62, -30, 0], 26, 0, 0],
  [[-106, -30, -46, 24], 90, 2, 0],
  [[-98, 22, -48, 80], 34, 2, 4],
  [[29, -10, 44, 90], 44, 0, 2],
  [[42, -50, 92, -4], 60, 1, 2],
  [[36, -80, 84, -48], 36, 1, 2],
  [[-104, 20, -86, 80], 26, 3, 4],
  [[-90, 70, 34, 96], 52, 3, 0],
  [[-90, -97, 34, -86], 34, 3, 0],
  [[-90, -90, -78, -30], 18, 3, 0],
  [[34, -96, 100, -50], 26, 3, 2],
  [[86, -56, 104, 14], 22, 3, 2],
];
const OPEN = FIELDS.flatMap(([[ax, az, bx, bz], count, grass, rock], i) =>
  strewn(
    clear((ax + bx) / 2, (az + bz) / 2, (bx - ax) / 2, (bz - az) / 2),
    rock < 0
      ? [['dusk-tuft', 1]]
      : [
          ['dusk-tuft', 1],
          ['dusk-tuft', 1],
          ['dusk-boulder', 2],
        ],
    count,
    801 + i,
    [0.85, 1.6],
    1.0,
    [...trunks, ...besideDrifts],
  ).map(
    ([model, x, y, z, turn, which = 0, size]): Row => [
      model,
      x,
      y,
      z,
      turn,
      model === 'dusk-tuft' ? grass : rock + (which % 2),
      size,
    ],
  ),
);
export const STREWN: readonly Row[] = [...TREES, ...BEDS, ...OPEN].filter(
  ([, x, , z]) => !insideOutline(round(flats.x, flats.z, 35), x, z),
);

export const DUSKQUILL_BLOCKING: Readonly<Record<string, number>> = {
  'dusk-lamp': 0.6,
  'dusk-shop': 0.9,
  'dusk-house': 0.95,
  'dusk-dome': 0.95,
  'dusk-castle': 1,
  'dusk-needle': 0.95,
  'dusk-seatower': 0.95,
  'dusk-beacon': 0.9,
  'dusk-stable': 1,
  'dusk-lodge': 1,
  'dusk-turret': 0.95,
  'dusk-culvert': 0.9,
  'dusk-ruin': 0.95,
  'dusk-oldtree': 0.95,
  'dusk-watch': 0.95,
  'dusk-glasshouse': 1,
  'dusk-fountain': 0.9,
  'dusk-orrery': 0.9,
  'dusk-bench': 0.9,
  'dusk-lectern': 0.7,
  'dusk-banner': 0.5,
  'dusk-hedge': 0.9,
  'dusk-tree': 0.4,
  'dusk-beech': 0.5,
  'dusk-boulder': 0.7,
  'dusk-stack': 0.8,
};
