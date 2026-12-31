import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, placements, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import { clear } from '../swelter/shape.ts';
import { LEVEL } from './at.ts';
import {
  ARCH_FEET,
  HILLS,
  heightAt,
  LANDINGS,
  LEDGE_GROUND,
  type Outline,
  ROADS,
  SHAPE,
  STRAND_GROUND,
} from './shape.ts';

/**
 * What stands on Glowering: the houses of Underledge, one thing for every quarter that one finds the
 * way by, and what grows on slate in the wind. It is the shell of the caverns, so it is plain, and
 * light comes out of the cracks. A row's height is that of the ground at its spot.
 */
const on = (model: string, x: number, z: number, turn = 0, variant = 0, size = 1): Row => [
  model,
  x,
  heightAt(x, z) ?? LEVEL.ledge,
  z,
  turn,
  variant,
  size,
];

/** Posts with a crystal in the fork, where a way turns: green below, violet above, gold by Candlemouth. */
const POSTS: readonly (readonly [number, number, number])[] = [
  [5.2, 62, 0],
  [15, 58, 0],
  [27.4, 66, 0],
  [45.6, 78.4, 0],
  [-10.4, 57, 0],
  [-24.4, 53, 0],
  [-24, 37, 2],
  [-49, 27, 2],
  [-55, 12, 2],
  [-72.6, 24.4, 1],
  [-93, 10, 1],
  [-46, 1.6, 1],
  [-63, -5.6, 1],
  [-80, -28, 1],
  [-72.6, -52, 1],
  [-45.4, -23, 1],
  [-22, -26.4, 1],
  [14, -25, 1],
  [38.4, -33.6, 0],
  [47.4, -46, 0],
  [72.6, -44, 0],
  [90, -31.8, 0],
  [104.4, -14, 0],
  [47, 31, 0],
  [63, 46, 0],
  [80.4, 57, 0],
  [-14.6, 77, 2],
  [-31, 87.4, 2],
];
export const LAMPS: readonly Row[] = POSTS.map(([x, z, form], i) =>
  on('gl-post', x, z, (i * 67) % 360, form),
);

export const THINGS: readonly Row[] = [
  // Underledge.
  on('gl-house', 24.6, 77.4, 172, 0),
  on('gl-house', 31.4, 63.8, -8, 1),
  on('gl-house', 37, 86.2, 186, 2),
  on('gl-stall', 16, 70, 180),
  on('gl-cage', -7.5, 46.9),
  // The ways into the rock, each with the light of the cave behind it.
  on('gl-mouth', 8, -13.6, 0, 0),
  on('gl-mouth', 25, -13.6, 0, 1),
  on('gl-mouth', -63.2, 4, -18, 2),
  on('gl-mouth', -24, 16, 90, 3),
  on('gl-bench', 1.6, 55, 160, 1),
  on('gl-bench', 49.4, 76.4, 40),
  on('gl-bench', -88, -4, 80),
  on('gl-bench', -86, -36, 70, 1),
  on('gl-bench', 24.4, -17.6, 0, 1),
  on('gl-bench', 95, -37.4, 170),
  // One for each quarter: the Eye, the harp of the Long Lip, the Prickles' own, and the watch over the arch.
  on('gl-eye', 5, -34.6),
  on('gl-harp', -86.6, -49.4, 116),
  on('gl-prickle', -73, 12.6, 20, 0),
  on('gl-prickle', -83, 8, 140, 1, 0.9),
  on('gl-prickle', -62, 30, 260, 2, 0.9),
  on('gl-prickle', -76, 31.6, 80, 1, 0.7),
  on('gl-watch', 84.6, 60, 60),
  // Springs of light, the great ones first.
  on('gl-spring', -31, 45, 0, 11, 1.2),
  on('gl-spring', -64, 41, 70, 7),
  on('gl-spring', -92, 25, 20, 9, 1.1),
  on('gl-spring', -50, -29, 0, 5, 1.2),
  on('gl-spring', -58, -76, 40, 13, 1.3),
  on('gl-spring', -72, -34, 90, 13),
  on('gl-spring', -15, -47, 0, 15, 1.2),
  on('gl-spring', 26, -49, 60, 5, 1.1),
  on('gl-spring', 19, -31, 200, 5, 0.8),
  on('gl-spring', 58, -42, 0, 1, 1.1),
  on('gl-spring', 63, -76, 80, 3, 1.2),
  on('gl-spring', 90, -45, 30, 1, 0.9),
  on('gl-spring', 110, -31, 0, 3),
  on('gl-spring', 73, 47, 0, 1, 1.1),
  on('gl-spring', 57, 36, 50, 3, 0.9),
  on('gl-spring', 7, 90, 0, 1),
];

// --- What is strewn ---------------------------------------------------------------------------

const toRoad = (x: number, z: number): number =>
  Math.min(
    ...ROADS.flatMap((road) =>
      road.slice(1).map(([bx, bz], i) => {
        const [ax, az] = road[i] as Corner;
        const [dx, dz] = [bx - ax, bz - az];
        const t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1);
        const s = Math.max(0, Math.min(1, t));
        return Math.hypot(x - ax - dx * s, z - az - dz * s);
      }),
    ),
  );
/** What stays free, whatever is strewn: the stairs, the doors, and where one stands to look. */
const KEPT: readonly Outline[] = [
  ...LANDINGS,
  clear(12, 50, 5, 6),
  clear(16, 67.4, 4, 3),
  clear(-7.5, 49, 3, 4),
  clear(-30, 86.4, 3, 3.4),
  clear(8, -13, 5, 3),
  clear(25, -12, 5, 4),
  clear(-62.8, 7, 5, 5),
  clear(-22, 16, 5, 5),
  clear(5, -34.6, 6.4, 5),
  ...ARCH_FEET.map(({ x, z }) => clear(x, z, 5)),
  ...SHAPE.falls.map(({ x, z }) => clear(x, z, 3.4)),
];
const isKept = (x: number, z: number): boolean => KEPT.some((one) => insideOutline(one, x, z));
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
const strewn = (
  area: Outline,
  models: Kinds,
  count: number,
  seed: number,
  sizes: readonly [number, number],
  level: number,
  way: number,
  avoid: readonly Outline[] = [],
  gap = 0.2,
): Row[] =>
  scatter(
    { models, area, avoid: [...KEPT, ...avoid], y: 0, count, gap, sizes, seed },
    STANDING,
    FOOTPRINTS,
  )
    .filter(({ x, z }) => isLevel(x, z, level) && toRoad(x, z) > way)
    .map(
      ({ model, x, z, turn = 0, variant = 0, scale = 1 }): Row => [
        model,
        x,
        heightAt(x, z) ?? LEVEL.ledge,
        z,
        (turn * 180) / Math.PI,
        variant,
        scale,
      ],
    );

/** Thorn trees in small companies: the middle, how far, how many. */
const GROVES: readonly (readonly [number, number, number, number])[] = [
  [-38, 38, 6, 4],
  [-70, 36, 7, 4],
  [-84, 44, 5, 2],
  [-40, 14, 7, 4],
  [-96, 6, 4, 2],
  [-74, -16, 6, 4],
  [-62, -44, 7, 5],
  [-86, -38, 4, 2],
  [-70, -68, 5, 3],
  [-46, -44, 6, 3],
  [-34, -42, 5, 2],
  [-17, -38, 4, 2],
  [21, -50, 5, 3],
  [12, -26, 4, 2],
  [43, -64, 4, 2],
  [60, -64, 5, 3],
  [56, -76, 6, 3],
  [80, -40, 5, 3],
  [102, -29, 4, 2],
  [48, 24, 4, 2],
  [66, 38, 4, 2],
  [14, 82, 5, 3],
  [42, 66, 4, 2],
  [-14, 84, 5, 2],
];
const TREES = GROVES.flatMap(([x, z, r, count], i) =>
  strewn(circle(x, z, r, r, 0), [['gl-thorn', 5]], count, 801 + i, [0.8, 1.35], 1.2, 2.4, [], 0.8),
);
const trunks = TREES.map(([, x, , z]) => clear(x, z, 0.8));

/** Heath in drifts, each of one or two colours: the middle, how long and wide, which way, how many. */
const DRIFTS: readonly (readonly [number, number, number, number, number, number])[] = [
  [-32, 34, 7, 2.6, 30, 9],
  [-58, 26, 7, 2.4, 80, 8],
  [-70, 26, 6, 2, 70, 7],
  [-86, 30, 6, 2.4, 0, 8],
  [-94, -8, 6, 2, 0, 7],
  [-72, 4, 6, 2.4, 60, 8],
  [-42, 8, 6, 2, 0, 7],
  [-34, -2, 6, 2, 70, 7],
  [-58, -2, 6, 1.8, 60, 7],
  [-84, -30, 6, 2, 10, 7],
  [-72, -46, 7, 2.4, 20, 9],
  [-62, -66, 7, 2.4, 60, 8],
  [-46, -80, 6, 2, 70, 7],
  [-56, -32, 6, 2.4, 0, 8],
  [-44, -34, 5, 2, 0, 6],
  [-54, -54, 5, 2, 40, 7],
  [-20, -22, 5, 1.8, 40, 6],
  [-8, -50, 6, 2, 80, 8],
  [14, -52, 6, 2, 80, 8],
  [28, -42, 5, 2, 0, 7],
  [2, -26, 5, 1.8, 80, 6],
  [44, -36, 5, 2, 0, 6],
  [52, -57, 5, 1.8, 80, 6],
  [66, -56, 5, 1.6, 80, 6],
  [50, -80, 7, 2.4, 60, 9],
  [74, -66, 5, 2, 40, 6],
  [62, -33, 5, 1.6, 80, 6],
  [86, -39, 5, 1.8, 40, 6],
  [100, -40, 5, 1.8, 50, 6],
  [53, 30, 5, 1.8, 40, 6],
  [70, 42, 5, 1.8, 45, 6],
  [-6, 60, 5, 2, 60, 7],
  [22, 60, 5, 1.8, 40, 6],
  [34, 78, 5, 2, 40, 6],
  [-2, 70, 5, 2, 0, 6],
  [-26, 48, 4, 1.6, 80, 5],
];
const HEATH = DRIFTS.flatMap(([x, z, long, wide, turn, count], i) =>
  strewn(
    circle(x, z, long, wide, turn),
    [['gl-heath', 6]],
    count,
    901 + i,
    [0.75, 1.3],
    0.7,
    1.7,
    trunks,
    0.05,
  )
    // Two kinds in one drift, not all six.
    .map((row, n): Row => {
      const [model, at, y, far, spin, , size] = row;
      return [model, at, y, far, spin, n % 3 === 0 ? 4 + (i % 2) : i % 4, size];
    }),
);
const GRASS = [
  ...DRIFTS.filter((_, i) => i % 2 === 0).map(([x, z, long, , turn]) =>
    circle(x + 3, z - 2, long, 3, turn + 40),
  ),
  ...GROVES.map(([x, z, r]) => circle(x, z, r + 1, r + 1, 0)),
].flatMap((area, i) =>
  strewn(area, [['gl-grass', 5]], 6, 1001 + i, [0.8, 1.4], 0.5, 1.4, trunks, 0.05),
);
const STONES = [LEDGE_GROUND, ...STRAND_GROUND].flatMap((area, i) =>
  strewn(area, [['gl-slab', 4]], i ? 7 : 16, 1101 + i, [0.5, 1.1], 1.4, 3, trunks, 1),
);

// --- Its edges --------------------------------------------------------------------------------------

/** A number from 0 to 1 that is always the same for the same two. */
const dice = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/**
 * No edge stays bare: what hangs over it, slabs that stand on it, and those that lie at its foot. Each
 * by the length of the edge, with gaps between them that are never the same.
 */
const EDGES: readonly Row[] = Object.values(HILLS).flatMap((outline, hill) => {
  const rows: Row[] = [];
  let next = 3 + dice(hill, 1) * 5;
  let count = 0;
  outline.forEach(([ax, az], i) => {
    const [bx, bz] = outline[(i + 1) % outline.length] as Corner;
    const long = Math.hypot(bx - ax, bz - az);
    let along = next;
    for (; along < long; along += 3.4 + dice(hill * 40 + count, 2) * 5.5) {
      count++;
      const [x, z] = [ax + ((bx - ax) * along) / long, az + ((bz - az) * along) / long];
      let [nx, nz] = [(bz - az) / long, -(bx - ax) / long];
      if (insideOutline(outline, x + nx * 0.4, z + nz * 0.4)) [nx, nz] = [-nx, -nz];
      const [top, foot] = [
        heightAt(x - nx * 0.8, z - nz * 0.8),
        heightAt(x + nx * 2.4, z + nz * 2.4),
      ];
      if (top === undefined || isKept(x, z) || toRoad(x, z) < 2.2 || top - (foot ?? 0) < 3)
        continue;
      const turn = (Math.atan2(nx, nz) * 180) / Math.PI;
      const pick = dice(hill * 40 + count, 3);
      if (pick < 0.62) {
        const deep = top - (foot ?? 0) > 5.5;
        const form = deep ? [1, 3, 0, 1][count % 4] : [0, 2][count % 2];
        rows.push(['gl-hang', x, top, z, turn, form ?? 0, 0.9 + dice(count, 4) * 0.4]);
      }
      if (pick > 0.4 && toRoad(x - nx, z - nz) > 3) {
        const [sx, sz] = [x - nx * 0.7, z - nz * 0.7];
        rows.push([
          'gl-slab',
          sx,
          top,
          sz,
          pick * 720,
          count % 2 ? 3 : 5,
          0.7 + dice(count, 5) * 0.5,
        ]);
      }
      const [fx, fz] = [x + nx * 2.6, z + nz * 2.6];
      if (
        foot !== undefined &&
        dice(count, 6 + hill) > 0.35 &&
        toRoad(fx, fz) > 3.2 &&
        !isKept(fx, fz)
      ) {
        const form = [0, 4, 2, 1][Math.floor(dice(count, 7) * 4)] ?? 0;
        rows.push(['gl-slab', fx, foot, fz, pick * 1000, form, 0.65 + dice(count, 8) * 0.6]);
      }
    }
    next = along - long;
  });
  return rows;
});
export const STREWN: readonly Row[] = [...TREES, ...HEATH, ...GRASS, ...STONES, ...EDGES];

/** Slabs in the shallows round the outside. */
export const AFLOAT: readonly Row[] = [];
export const GLOWERING_BLOCKING: Readonly<Record<string, number>> = {
  'gl-pilot': 0.8,
  'gl-slab': 0.72,
  'gl-thorn': 0.6,
  'gl-eye': 0.8,
  'gl-prickle': 0.8,
  'gl-spring': 0.7,
};
