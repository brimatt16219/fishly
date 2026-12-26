import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../oldDaylight.json' with { type: 'json' };
import { type Bed, barrier, clear, line, type Outline, type Seed, sown } from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';

/** How the parts of Old Daylight are written: its outlines, its roads, and what grows as far as the light reaches. */

export { barrier, clear, line, type Outline, type Row, type Seed };
export const SHAPE = shape;
/** The heights of its ground, and of its waters, in metres above the sea. */
export const LEVEL = shape.levels;
export const WATER = shape.waters;
export type PartId = keyof typeof shape.boxes;

export const boxOf = (part: PartId): PlacePart['box'] =>
  shape.boxes[part] as unknown as PlacePart['box'];
export const landOf = (part: PartId): PlacePart['land'] => ({
  [`${part}Sand`]: line(shape.sand[part]),
  [part]: line(shape.land[part]),
});
export const groundOf = (part: PartId) => ({ y: LEVEL.ground, outline: line(shape.land[part]) });

/** How far a spot lies from the middle of the light, as its line is measured. */
export const outOf = (x: number, z: number): number =>
  Math.hypot((x - shape.light.x) * shape.light.across, z - shape.light.z);

type Node = keyof typeof shape.nodes;
const nodeAt = (id: string): Corner => shape.nodes[id as Node] as unknown as Corner;

/** A strip of ground along a line between two spots. */
function strip([ax, az]: Corner, [bx, bz]: Corner, half: number): Outline {
  const long = Math.hypot(bx - ax, bz - az) || 1;
  const [nx, nz] = [((bz - az) / long) * half, (-(bx - ax) / long) * half];
  return [
    [ax + nx, az + nz],
    [bx + nx, bz + nz],
    [bx - nx, bz - nz],
    [ax - nx, az - nz],
  ];
}
/** Half of the way that the largest beast needs. */
const ROAD_HALF = 3;
/** Nothing tall stands on the roads of the beasts, nor where one of them stands. */
const ROADS: readonly Outline[] = [
  ...shape.roads.flatMap((road) =>
    road.slice(1).map((id, i) => strip(nodeAt(road[i] ?? id), nodeAt(id), ROAD_HALF)),
  ),
  ...Object.keys(shape.nodes).map((id) => clear(...nodeAt(id), 4.6)),
];

/** The water and the dry hollows of the place, with a hand's breadth round them. */
export const POOLS = shape.pools;
const wider = (corners: Outline, by: number): Outline => {
  const [mx, mz] = [0, 1].map(
    (i) => corners.reduce((sum, one) => sum + (one[i] ?? 0), 0) / corners.length,
  ) as unknown as Corner;
  return corners.map(([x, z]): Corner => {
    const far = Math.hypot(x - mx, z - mz) || 1;
    return [x + ((x - mx) / far) * by, z + ((z - mz) / far) * by];
  });
};
const WET: readonly Outline[] = [
  ...Object.values(POOLS).map((pool) => wider(line(pool), 0.7)),
  ...shape.hollows.map((hollow) => wider(line(hollow), 0.7)),
];
/** What keeps players out of a pool. */
export const banksOf = (corners: readonly (readonly number[])[]): Corner[][] => {
  const around = line(corners);
  return barrier([...around, ...around.slice(0, 1)]);
};

/**
 * Sows a part of the island. Beyond the furthest line of the light everything is
 * of stone; between that and the usual line the page greys it, except on the
 * nights when it is green there.
 */
export function grown(
  part: PartId,
  bed: Omit<Bed, 'area' | 'y' | 'ways'> & { area?: Outline; y?: number },
  standing: readonly Row[],
): Row[] {
  return sown(
    {
      area: line(shape.land[part]),
      y: LEVEL.ground,
      ways: shape.ways[part].map(line),
      ...bed,
      avoid: [...ROADS, ...WET, ...(bed.avoid ?? [])],
    },
    standing,
  ).map((row): Row => {
    if (outOf(row[1], row[3]) <= shape.light.full) return row;
    const [model, x, y, z, turn, variant, scale, lean] = row;
    return [model, x, y, z, turn, variant, scale, lean, 'stone'];
  });
}
