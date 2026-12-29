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

/** How wide one house of a row is, as `gable-front` is built, and from what width on there is a narrow one. */
const FRONT = 8;
const WHOLE = 7.2;
const SLIM = 3.6;
const ROOFS: Readonly<Record<StreetId, number>> = { upper: 0, slates: 1, crown: 1 };

/**
 * The rows of houses that the streets stand on: their fronts, along the edges to the
 * south, the east and the west, with those that have a lamp apart, and the chimneys on their roofs. A stair takes the place of a front.
 */
export function rowsIn(part: PartId): { lit: Row[]; dark: Row[]; chimneys: Row[] } {
  const lit: Row[] = [];
  const dark: Row[] = [];
  const chimneys: Row[] = [];
  const box = boxOf(part);
  for (const [id, corners] of Object.entries(shape.streets) as [StreetId, number[][]][]) {
    const outline = line(corners);
    const below = { upper: LEVEL.lawn, slates: LEVEL.upper, crown: LEVEL.slates }[id];
    outline.forEach(([ax, az], i) => {
      const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
      // Along the south side from west to east, up the east side, and down the west one.
      const south = az === bz && bx > ax;
      if (!south && ax !== bx) return;
      if (az === bz && !south) return;
      const turn = south ? 0 : az > bz ? 90 : -90;
      const [low, high] = south ? [ax, bx] : [Math.min(az, bz), Math.max(az, bz)];
      const edge = south ? az : ax;
      const at = (along: number): Corner => (south ? [round(along), edge] : [edge, round(along)]);
      const mine = (along: number, back: number): boolean => {
        const [x, z] = at(along);
        const into = turn === -90 ? back : -back;
        return south ? inBox(box, x, z - back) : inBox(box, x + into, z);
      };
      const put = (model: string, along: number, which: number): void => {
        const [x, z] = at(along);
        if (!mine(along, 0.01)) return;
        // Every fourth front has a lamp over its door, and a slim one has none.
        const isLit = model === 'gable-front' && which % 4 === 0;
        (isLit ? lit : dark).push([model, x, below, z, turn, which, 1]);
      };
      const stairs = Object.values(FLIGHTS)
        .filter(({ along, top }) => (along === 'z') === south && top === edge)
        .map(({ at, half }) => [at - half, at + half] as const)
        .filter(([from, to]) => from >= low && to <= high)
        .sort((a, b) => a[0] - b[0]);
      let from = low;
      for (const [start, end] of [...stairs, [high, high] as const]) {
        const long = start - from;
        const count = Math.max(1, Math.round(long / FRONT));
        if (long >= SLIM && long < WHOLE) {
          const middle = (from + start) / 2;
          put(
            'gable-front-slim',
            middle,
            ROOFS[id] * 2 + (Math.abs(Math.round(middle + edge)) % 2),
          );
        }
        for (let k = 0; long >= WHOLE && k < count; k++) {
          const along = round(from + (long * (k + 0.5)) / count);
          put('gable-front', along, ROOFS[id] * 4 + (Math.abs(Math.round(along * 3 + edge)) % 4));
          if (south && (k + Math.abs(Math.round(low))) % 2 === 0 && mine(along, 2.6)) {
            chimneys.push([
              'gable-chimney',
              round(along + 1.6),
              LEVEL[id],
              edge - 2.6,
              (k * 37) % 30,
              Math.abs(Math.round(along)) % 3,
            ]);
          }
        }
        from = end;
      }
    });
  }
  return { lit, dark, chimneys };
}
