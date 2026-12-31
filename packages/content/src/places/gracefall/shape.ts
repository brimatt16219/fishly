import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../gracefall.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { JETTY, LEVEL } from './at.ts';

/**
 * How the parts of Gracefall are written: its three heights, what keeps a player from walking off
 * them, its stairs and bridges, what is left of the walls of the palace, and its waters. Everything
 * is drawn once for the whole island in `tools/models/shape_gracefall.py`.
 */
export { edgeWalls, type Outline, type Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;
type Box = PlacePart['box'];

export const boxOf = (part: PartId): Box => shape.boxes[part] as unknown as Box;
const within = ([minX, minZ, maxX, maxZ]: Box, x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;
/** Of all that is written, what stands in a part. */
export const standsIn = (part: PartId, rows: readonly Row[]): Row[] =>
  rows.filter(([, x, , z]) => within(boxOf(part), x, z));

// --- The ground ---------------------------------------------------------------------------

export const FRONT = line(shape.front);
export const GARDEN = line(shape.garden);
export const TERRACE = line(shape.terrace);
/** What of an outline lies in a part, cut along its sides. */
const cutTo = (outline: Outline, [minX, minZ, maxX, maxZ]: Box): Corner[] => {
  const sides = [
    [0, minX, 1],
    [0, maxX, -1],
    [1, minZ, 1],
    [1, maxZ, -1],
  ] as const;
  let corners: Corner[] = outline.map(([x, z]) => [x, z]);
  for (const [axis, edge, sign] of sides) {
    const inIt = (corner: Corner) => (corner[axis] - edge) * sign >= 0;
    corners = corners.flatMap((to, i): Corner[] => {
      const from = corners.at(i - 1) as Corner;
      if (inIt(from) === inIt(to)) return inIt(to) ? [to] : [];
      const share = (edge - from[axis]) / (to[axis] - from[axis]);
      const other = from[1 - axis] as number;
      const at = Math.round((other + ((to[1 - axis] as number) - other) * share) * 100) / 100;
      const cut: Corner = axis === 0 ? [edge, at] : [at, edge];
      return inIt(to) ? [cut, to] : [cut];
    });
  }
  return corners;
};
/** Its land, by names that maps and charts know a colour for (`landColour`). */
const LANDS: Readonly<Record<string, Outline>> = { lawn: GARDEN, stone: FRONT };
/** The land of a part: every outline is written whole, and each part has its piece of it. */
export const landsOf = (part: PartId): Record<string, Outline> =>
  Object.fromEntries(
    Object.entries(LANDS)
      .map(([name, outline]) => [name, cutTo(outline, boxOf(part))] as const)
      .filter(([, corners]) => corners.length > 2),
  );
/** Raised ground: nobody casts up onto it from below. The highest is written first. */
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> =>
  [
    { y: LEVEL.terrace, outline: cutTo(TERRACE, boxOf(part)) },
    { y: LEVEL.garden, outline: cutTo(GARDEN, boxOf(part)) },
  ].filter(({ outline }) => outline.length > 2);

// --- Stairs, bridges and the fallen columns ---------------------------------------------------

const { grand, front, gallery, rose, side } = shape.stairs;
export const STAIRS: readonly Row[] = [grand, front, gallery, rose, side].map(
  (one, i): Row => ['grace-stair', one.x, one.to, one.z, one.turn, i],
);
const round = (value: number): number => Math.round(value * 100) / 100;
const degrees = (dx: number, dz: number): number => round((Math.atan2(dx, dz) * 180) / Math.PI);
export const BRIDGES: readonly Row[] = [shape.bridges.turtle, shape.bridges.dullstone].map(
  ({ from: [ax = 0, az = 0], to: [bx = 0, bz = 0] }, i): Row => [
    'grace-bridge',
    round((ax + bx) / 2),
    0,
    round((az + bz) / 2),
    degrees(bx - ax, bz - az),
    i,
  ],
);
/** The columns that fell towards Seven Alone, piece by piece. The last ones lie deeper in the sand. */
const PIECE = 4.3;
export const COLUMNS: readonly Row[] = shape.causeway.slice(1).flatMap(([bx = 0, bz = 0], i) => {
  const [ax = 0, az = 0] = shape.causeway[i] ?? [];
  const count = Math.ceil(Math.hypot(bx - ax, bz - az) / PIECE);
  const isLast = i === shape.causeway.length - 2;
  return Array.from({ length: count }, (_, k): Row => {
    const t = (k + 0.5) / count;
    return [
      'grace-fallen',
      round(ax + (bx - ax) * t),
      isLast ? round(-0.14 * (k + 1)) : 0,
      round(az + (bz - az) * t),
      degrees(bx - ax, bz - az),
      isLast && k === count - 1 ? 2 : (i + k) % 2,
    ];
  });
});

const alongZ = (one: { x: number; z: number; half: number; long: number }): Opening => ({
  x: one.x,
  z: one.z + one.long / 2,
  width: one.half * 2,
  depth: one.long,
});
const roseAlong: Opening = {
  x: rose.x + rose.long / 2,
  z: rose.z,
  width: rose.long,
  depth: rose.half * 2,
};
/** Where a stair, a bridge or a landing goes through an edge. */
export const OVER = {
  grand: { x: grand.x, z: grand.z, width: grand.half * 2, depth: 3 },
  front: { x: front.x, z: front.z, width: front.half * 2, depth: 3 },
  gallery: { x: gallery.x, z: gallery.z, width: gallery.half * 2, depth: 3 },
  rose: { x: rose.x, z: rose.z, width: 3, depth: rose.half * 2 },
  turtle: { x: -25.6, z: 64.4, width: 4, depth: 3.8 },
  columns: { x: 20.4, z: 60.4, width: 5, depth: 4.4 },
  dullstone: { x: 59.6, z: -52.4, width: 3.2, depth: 11 },
  jetty: { x: JETTY.x, z: JETTY.z, width: 2.7, depth: 4 },
  side: { x: side.x, z: side.z, width: 4, depth: side.half * 2 },
} as const satisfies Record<string, Opening>;

// --- What is left of the palace -----------------------------------------------------------------

const { dome } = shape;
const SEGMENTS = 32;
/** The pieces of the drum that stand, and which of them is the way to the gallery (`place_gracefall.py`). */
const DRUM = { from: 11, to: 26, door: 25 } as const;
/** The columns and stumps at its open side, by the same count, each a post. */
const POSTS = [2, 3, 4, 5, 6, 9, 10, 27, 28, 29, 30] as const;
export const onDome = (segment: number, far: number): Corner => {
  const a = (segment / SEGMENTS) * Math.PI * 2;
  return [round(dome.x + far * Math.sin(a)), round(dome.z + far * Math.cos(a))];
};
const arc = (from: number, to: number, far: number): Corner[] =>
  Array.from({ length: to - from + 1 }, (_, i) => onDome(from + i, far));
/** A piece of the round wall, inside and outside, and its two ends. */
const roundWall = (from: number, to: number): Corner[] => {
  const outside = arc(from, to, dome.r + 0.7);
  const inside = arc(from, to, dome.r - 1.3).reverse();
  return [...outside, ...inside, outside[0] as Corner];
};
const post = ([x, z]: Corner, half: number): Corner[] => {
  const box = clear(x, z, half);
  return [...box, box[0] as Corner];
};
const PALACE: readonly Corner[][] = [
  roundWall(DRUM.from, DRUM.door),
  roundWall(DRUM.door + 1, DRUM.to + 1),
  ...POSTS.map((at) => post(onDome(at, dome.r - 0.3), 1.05)),
];

// --- What stops a player ------------------------------------------------------------------------

/** The front court runs on under the edge of the gardens. */
const underGarden: Opening = { x: -6, z: 47, width: 60, depth: 1.7 };
const basins: Readonly<Record<string, Outline>> = Object.fromEntries(
  Object.entries(shape.pools).map(([key, corners]) => [key, line(corners)]),
);
export const RAIN = line(shape.rain);
const { maze } = shape;
/** The round pool in the middle of the Turnabout. */
export const PRIZE_POOL: Outline = Array.from({ length: 16 }, (_, i): Corner => {
  const a = (i / 16) * Math.PI * 2;
  return [round(maze.x + maze.pool * Math.sin(a)), round(maze.z + maze.pool * Math.cos(a))];
});
const WALLS: readonly Corner[][] = [
  ...edgeWalls(FRONT, [underGarden, OVER.jetty, OVER.turtle, OVER.columns]),
  ...edgeWalls(GARDEN, [OVER.front, OVER.dullstone, OVER.side]),
  ...edgeWalls(TERRACE, [OVER.grand, OVER.gallery, OVER.rose]),
  ...sideWalls(alongZ(grand), 'z'),
  ...sideWalls(alongZ(front), 'z'),
  ...sideWalls(alongZ(gallery), 'z'),
  ...sideWalls(roseAlong, 'x'),
  ...Object.values(basins).flatMap((basin) => edgeWalls(basin, [])),
  ...edgeWalls(RAIN, []),
  ...edgeWalls(PRIZE_POOL, []),
  ...PALACE,
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The four long pools of the Still Waters. */
export const STILL_WATER = 'still-waters';
/** The rain on the floor of the ballroom. */
export const RAIN_WATER = 'ballroom-rain';
/** The round pool in the middle of the hedges. */
export const PRIZE_WATER = 'turnabout-pool';
export const POOLS: Partial<Record<PartId, NonNullable<GroundData['pools']>>> = {
  pools: Object.values(basins).map((outline) => ({
    habitat: STILL_WATER,
    y: LEVEL.garden - 0.12,
    outline,
    still: true as const,
  })),
  dome: [{ habitat: RAIN_WATER, y: LEVEL.terrace - 0.12, outline: RAIN, still: true as const }],
  maze: [
    { habitat: PRIZE_WATER, y: LEVEL.garden - 0.12, outline: PRIZE_POOL, still: true as const },
  ],
};
