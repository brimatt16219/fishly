import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../stormcrown.json' with { type: 'json' };

/** How the parts of the Stormcrown Isles are written: outlines, heights, stairs, bridges and points. */

export type Outline = readonly Corner[];
export type { Row };
export const SHAPE = shape;
export const LEVEL = shape.levels;
export const line = (corners: readonly (readonly number[])[]): Outline =>
  corners as unknown as Outline;

/** A flight of old stone up a rise of 1.05 m whose brink runs along x: `y` is the ground at its foot. */
export const steps = (x: number, brink: number, y: number): Row => [
  'ruin-steps',
  x,
  y,
  brink + 0.675,
];
export const stepsGap = (x: number, brink: number): Opening => ({
  x,
  z: brink,
  width: 2.8,
  depth: 1.4,
});
export const stepsSides = (x: number, brink: number): Corner[][] =>
  sideWalls({ x, z: brink + 0.7, width: 2.8, depth: 1.3 }, 'z');

/** A line that stops players, with openings where stairs go through it. */
export function barrier(points: Outline, gaps: readonly Opening[] = []): Corner[][] {
  // There and back again, so that nothing is closed that is open.
  return edgeWalls([...points, ...points.slice(1, -1).reverse()], gaps);
}

/** The pieces of a hanging bridge, 4 m each, from its line in the file. */
export function bridge(index: number): Row[] {
  const one = shape.bridges[index];
  if (!one) throw new Error(`No bridge ${index}`);
  const count = Math.round(one.long / 4);
  return Array.from({ length: count }, (_, i): Row => {
    const out = (i + 0.5) * 4 - one.long / 2;
    // The model runs along z.
    return one.along === 'x'
      ? ['storm-bridge', one.x + out, one.y, one.z, 90, i % 2]
      : ['storm-bridge', one.x, one.y, one.z + out, 0, i % 2];
  });
}

/** Which of the three each point is: whole, shorter, or broken off. */
export const POINT_KINDS = [0, 0, 1, 0, 0, 1, 2, 1, 1, 0, 2] as const;
/** The points of the crown that stand in a box, bent outwards. */
export const pointsIn = ([minX, minZ, maxX, maxZ]: readonly [
  number,
  number,
  number,
  number,
]): Row[] =>
  shape.points.flatMap(([x = 0, z = 0, turn = 0], i): Row[] =>
    x >= minX && x <= maxX && z >= minZ && z <= maxZ
      ? [['crown-point', x, -0.6, z, turn, POINT_KINDS[i] ?? 0]]
      : [],
  );

/** What every basin is called while no wave has been. */
export const BASIN = 'slate-basin';
const basinsOn = (isle: 'a' | 'b') => shape.basins.filter(({ id }) => id.startsWith(isle));
export const poolsOf = (isle: 'a' | 'b') =>
  basinsOn(isle).map(({ y, outline }) => ({ habitat: BASIN, y, outline: line(outline) }));
export const basinWalls = (isle: 'a' | 'b'): Corner[][] =>
  basinsOn(isle).flatMap(({ outline }) => edgeWalls(line(outline), []));

/** What each of the island's own models blocks, as `BLOCKING` for Lanternquay. */
export const STORM_BLOCKING: Readonly<Record<string, number>> = {
  'crown-point': 0.62,
  'storm-house': 0.96,
  'storm-lamp': 0.6,
  'storm-shrine': 0.9,
  'wave-bell': 0.8,
  'storm-tree': 0.36,
  'clog-kiln': 0.9,
  'eye-bench': 0.9,
  'storm-hook': 0.6,
  'glass-counter': 1,
  'alaric-rack': 1,
  'storm-door': 1,
  'wave-door': 0.8,
  'great-jar': 0.9,
  'fork-post': 0.7,
};
