import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../crookgable.json' with { type: 'json' };
import { line, type Outline } from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL, round } from './at.ts';

/**
 * How the parts of Crookgable are written. The city climbs to the north, as the camera looks:
 * the edge of each street is the row of houses below it, whose flat roofs are level with it.
 * So nobody ever walks behind a tall house, and the ways over the roofs are streets like others.
 */

export { line, type Outline, type Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;
type Kind = 'sand' | 'lawn' | StreetId;
export type StreetId = keyof typeof shape.streets;

export const boxOf = (part: PartId): PlacePart['box'] =>
  shape.boxes[part] as unknown as PlacePart['box'];
const outlines = (part: PartId, kind: Kind): [string, Outline][] =>
  Object.entries(shape.parts[part][kind] as Record<string, number[][]>).map(([name, corners]) => [
    `${part}-${name}`,
    line(corners),
  ]);
const KINDS: readonly Kind[] = ['sand', 'lawn', 'upper', 'slates', 'crown'];
export const landOf = (part: PartId): PlacePart['land'] =>
  Object.fromEntries(KINDS.flatMap((kind) => outlines(part, kind)));
/** Its raised ground, the highest first. */
export const terracesOf = (part: PartId): NonNullable<PlacePart['terraces']> =>
  [...KINDS]
    .reverse()
    .filter((kind) => kind !== 'sand')
    .flatMap((kind) => outlines(part, kind).map(([, outline]) => ({ y: LEVEL[kind], outline })));

/** The stairs between the streets, by the part that their top is in. */
export const FLIGHTS = shape.flights;
export type FlightId = keyof typeof FLIGHTS;

const inBox = ([minX, minZ, maxX, maxZ]: PlacePart['box'], x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;

/** Where a flight breaks the edge of its street. */
const gapOf = ({ at, half, top, along }: (typeof FLIGHTS)[FlightId]): Opening =>
  along === 'z'
    ? { x: at, z: top, width: half * 2 - 0.2, depth: 1.2 }
    : { x: top, z: at, width: 1.2, depth: half * 2 - 0.2 };
const GAPS = Object.values(FLIGHTS).map(gapOf);

/** One metre pieces of a wall, so that each part has just what lies in its box. */
const pieces = (wall: readonly Corner[]): [Corner, Corner][] =>
  wall.slice(1).flatMap((to, i): [Corner, Corner][] => {
    const from = wall[i] ?? to;
    const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 4));
    const at = (k: number): Corner => [
      round(from[0] + ((to[0] - from[0]) * k) / count),
      round(from[1] + ((to[1] - from[1]) * k) / count),
    ];
    return Array.from({ length: count }, (_, k): [Corner, Corner] => [at(k), at(k + 1)]);
  });

const EDGES: readonly [Corner, Corner][] = [
  ...Object.values(shape.streets).flatMap((outline) => edgeWalls(line(outline), GAPS)),
  // The two sides of each flight, from the edge of the street down to its foot.
  ...Object.values(FLIGHTS).flatMap(({ at, half, top, foot, along }) => {
    const middle = (top + foot) / 2;
    const long = Math.abs(foot - top);
    return along === 'z'
      ? sideWalls({ x: at, z: middle, width: half * 2 - 0.2, depth: long }, 'z')
      : sideWalls({ x: middle, z: at, width: long, depth: half * 2 - 0.2 }, 'x');
  }),
  ...shape.back.map(line),
  // The yard under the plank of the Long Roof, which is shut on both sides.
  [
    [-38, 24],
    [-38, 29],
  ] as Corner[],
  [
    [-29, 24],
    [-29, 29],
  ] as Corner[],
  // The rim of the cistern on the roofs.
  edgeWalls(line(shape.cistern.outline), [])[0] ?? [],
].flatMap(pieces);

/** The edges of the streets, and the sides of their stairs, as far as they lie in a part. */
export const edgesIn = (part: PartId): Corner[][] =>
  EDGES.filter(([[ax, az], [bx, bz]]) => inBox(boxOf(part), (ax + bx) / 2, (az + bz) / 2)).map(
    ([from, to]) => [from, to],
  );

/** A row of standing houses, no two alike and none of them quite straight. */
export const houses = (y: number, z: number, xs: readonly number[]): Row[] =>
  xs.map((x, i): Row => {
    const roll = Math.abs(Math.round(x * 7 + z * 13));
    return [
      'gable-house',
      x,
      y,
      round(z + ((roll % 5) - 2) * 0.22),
      (roll % 7) - 3,
      (i * 2 + Math.abs(Math.round(z))) % 5,
    ];
  });

/** How wide one house of a row is, as `gable-front` is built. */
const FRONT = 8;
const ROOFS: Readonly<Record<StreetId, number>> = { upper: 0, slates: 1, crown: 1 };

/**
 * The rows of houses that the streets stand on: their fronts, along every edge that looks at
 * the camera, and the chimneys on their roofs. A stair takes the place of a front.
 */
export function rowsIn(part: PartId): { fronts: Row[]; chimneys: Row[] } {
  const fronts: Row[] = [];
  const chimneys: Row[] = [];
  const box = boxOf(part);
  for (const [id, corners] of Object.entries(shape.streets) as [StreetId, number[][]][]) {
    const outline = line(corners);
    const below = { upper: LEVEL.lawn, slates: LEVEL.upper, crown: LEVEL.slates }[id];
    outline.forEach(([ax, az], i) => {
      const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
      // West to east along the south side of it.
      if (az !== bz || bx - ax < 4) return;
      const stairs = Object.values(FLIGHTS)
        .filter(({ along, top }) => along === 'z' && top === az)
        .map(({ at, half }) => [at - half, at + half] as const)
        .filter(([from, to]) => from >= ax && to <= bx)
        .sort((a, b) => a[0] - b[0]);
      let from = ax;
      for (const [start, end] of [...stairs, [bx, bx] as const]) {
        const long = start - from;
        const count = Math.max(1, Math.round(long / FRONT));
        for (let k = 0; long > 2 && k < count; k++) {
          const x = round(from + (long * (k + 0.5)) / count);
          if (inBox(box, x, az - 0.01)) {
            const which = Math.abs(Math.round(x * 3 + az)) % 4;
            fronts.push(['gable-front', x, below, az, 0, ROOFS[id] * 4 + which, 1]);
          }
          const chimneyZ = az - 2.6;
          if (k % 2 === 0 && long > 9 && inBox(box, x, chimneyZ)) {
            chimneys.push([
              'gable-chimney',
              round(x + 1.6),
              LEVEL[id],
              chimneyZ,
              (k * 37) % 30,
              Math.abs(Math.round(x)) % 3,
            ]);
          }
        }
        from = end;
      }
    });
  }
  return { fronts, chimneys };
}
