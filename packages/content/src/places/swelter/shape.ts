import type { Dye } from '../../maps/dyes.ts';
import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, type Row, seeded } from '../../maps/rows.ts';
import type { Corner, Footprints } from '../../types.ts';
import shape from '../swelter.json' with { type: 'json' };

/** How the parts of Swelter are written: its outlines, its ways, and how a jungle is sown. */

export type Outline = readonly Corner[];
export const SHAPE = shape;
/** The heights of its shelves, and of the water in each reach of the river, in metres above the sea. */
export const LEVEL = shape.levels;
export const WATER = shape.waters;

/** An outline of the file, which reads each corner as a plain list of numbers. */
export const line = (corners: readonly (readonly number[])[]): Outline =>
  corners as unknown as Outline;

/** The rises between its shelves: each edge, from the court of the temple down to the town. */
export const [AT_COURT = 0, AT_FOUR = 0, AT_THREE = 0, AT_TWO = 0, AT_ONE = 0] = shape.edges;
export const AT_TOWN = 48;

/** A flight of logs, 1.6 m up, whose top is at the edge of a shelf; and one of old stone, 1.05 m up. */
export const stair = (x: number, z: number, foot: number): Row => ['root-stair', x, foot, z];
export const stairGap = (x: number, z: number): Opening => ({ x, z, width: 2.8, depth: 1.2 });
export const stairSides = (x: number, z: number): Corner[][] =>
  sideWalls({ x, z: z + 1, width: 2.8, depth: 2.4 }, 'z');

/** A box round a spot, for ground that is kept clear. */
export const clear = (x: number, z: number, halfX: number, halfZ = halfX): Outline => [
  [x - halfX, z - halfZ],
  [x + halfX, z - halfZ],
  [x + halfX, z + halfZ],
  [x - halfX, z + halfZ],
];

const spotsOn = (points: Outline, every: number): Corner[] =>
  points.slice(1).flatMap((to, i): Corner[] => {
    const [ax, az] = points[i] ?? to;
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - ax, to[1] - az) / every));
    return Array.from({ length: count }, (_, k): Corner => {
      const t = k / count;
      return [ax + (to[0] - ax) * t, az + (to[1] - az) * t];
    });
  });

/** One kind of growth to sow: how much room it takes, and how often it comes up. */
export interface Seed {
  model: string;
  variant: number;
  /** Metres kept to whatever else stands, from its own middle. */
  room: number;
  often: number;
  dye?: Dye;
}

export interface Bed {
  area: Outline;
  y: number;
  count: number;
  seed: number;
  seeds: readonly Seed[];
  /** Ways through it, and how far growth keeps from their middle: more for what is tall. */
  ways: readonly Outline[];
  half?: number;
  avoid?: readonly Outline[];
}

const FOOTPRINTS = footprintsData as unknown as Footprints;

/** How much room something that stands already takes, from its middle. */
function roomOf([model, , , , , variant = 0, scale = 1]: Row): number {
  const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] = FOOTPRINTS[model]?.[variant] ?? [];
  return Math.max(-minX, maxX, -minZ, maxZ) * scale;
}

/** How many spots are tried for one plant before it is left out. */
const TRIES = 24;

/**
 * Sows a jungle: kinds of growth over an area, each with room of its own, none
 * on a way or in what stands. The same from the same seed, so that the room
 * and every page agree on where each trunk is.
 */
export function sown(bed: Bed, standing: readonly Row[]): Row[] {
  const { area, y, count, seeds, ways, half = 1.5, avoid = [] } = bed;
  const random = seeded(bed.seed);
  const trodden = ways.flatMap((way) => spotsOn(way, 1.2));
  const taken = standing.map((row) => ({ x: row[1], z: row[3], room: roomOf(row) }));
  const [xs, zs] = [area.map(([x]) => x), area.map(([, z]) => z)];
  const [minX, maxX, minZ, maxZ] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...zs),
    Math.max(...zs),
  ];
  const all = seeds.reduce((sum, { often }) => sum + often, 0);
  const pick = (): Seed | undefined => {
    let at = random() * all;
    return seeds.find(({ often }) => {
      at -= often;
      return at < 0;
    });
  };
  // What is great first, while there is room for it, and the small between.
  const wanted = Array.from({ length: count }, pick)
    .filter((seed) => seed !== undefined)
    .sort((one, other) => other.room - one.room);
  const isFree = (x: number, z: number, room: number): boolean => {
    // Worked out in squares: this runs some thousands of times as the game starts, on a phone too.
    const near = half + Math.min(room, 1.1);
    for (const one of taken) {
      const far = one.room + room;
      if ((one.x - x) ** 2 + (one.z - z) ** 2 < far * far) return false;
    }
    for (const [wx, wz] of trodden) if ((wx - x) ** 2 + (wz - z) ** 2 < near * near) return false;
    if (avoid.some((outline) => insideOutline(outline, x, z))) return false;
    return insideOutline(area, x, z);
  };
  const rows: Row[] = [];
  for (const { model, variant, room, dye } of wanted) {
    for (let tries = 0; tries < TRIES; tries++) {
      const x = Math.round((minX + random() * (maxX - minX)) * 100) / 100;
      const z = Math.round((minZ + random() * (maxZ - minZ)) * 100) / 100;
      if (!isFree(x, z, room)) continue;
      const turn = Math.floor(random() * 360);
      const scale = Math.round((0.85 + random() * 0.35) * 100) / 100;
      taken.push({ x, z, room });
      rows.push([model, x, y, z, turn, variant, scale, 0, dye]);
      break;
    }
  }
  return rows;
}

export { edgeWalls, type Opening, type Row, sideWalls };

/** A line that stops players, with openings where a stair or a bridge goes through it. */
export function barrier(points: Outline, gaps: readonly Opening[] = []): Corner[][] {
  // There and back again, so that nothing is closed that is open: the way back lies on the way there.
  const back = points.slice(1, -1).reverse();
  return edgeWalls([...points, ...back], gaps);
}

/** The two banks of a reach of the river, from its head to its foot. */
export function banks(reach: keyof typeof shape.river, gaps: readonly Opening[] = []): Corner[][] {
  const { outline, course } = shape.river[reach];
  const corners = line(outline);
  return [corners.slice(0, course.length), corners.slice(course.length)].flatMap((bank) =>
    barrier(bank, gaps),
  );
}

export const waysOf = (part: keyof typeof shape.ways): Outline[] => shape.ways[part].map(line);
/** What the river's water is called, in every reach of it (`areas.ts`). */
export const RIVER = 'steeped-river';
export const reachOf = (reach: keyof typeof shape.river) => ({
  habitat: RIVER,
  y: WATER[reach],
  outline: line(shape.river[reach].outline),
  flow: line(shape.river[reach].course),
});
