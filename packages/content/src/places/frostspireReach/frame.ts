import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import footprintsData from '../../maps/footprints.json' with { type: 'json' };
import { insideOutline, type Row, scatter } from '../../maps/rows.ts';
import type { Corner, Footprints, Placement } from '../../types.ts';
import shape from '../frostspireReach.json' with { type: 'json' };

/** How the parts of Frostspire Reach are written: outlines, frames that face the camera, and what is strewn about. */

export type Outline = readonly Corner[];

/** The heights of its shelves, in metres above the sea. */
export const LEVEL = shape.levels;
export const SHAPE = shape;

/** An outline of the file, which reads each corner as a plain list of numbers. */
export const line = (corners: readonly (readonly number[])[]): Outline =>
  corners as unknown as Outline;

const SHARE = Math.SQRT1_2;
/** What `places` calls a frame: a middle, with everything round it turned by 45 degrees so that it faces the first camera. */
export type FrameId = keyof typeof shape.frames;

/** Spots, outlines and rows written as the first camera sees them, +z towards it, and where they lie round the middle of the place. */
export function frame(id: FrameId) {
  const { x: midX, z: midZ } = shape.frames[id];
  const at = (x: number, z: number): Corner => [
    Math.round((midX + (x + z) * SHARE) * 1000) / 1000,
    Math.round((midZ + (z - x) * SHARE) * 1000) / 1000,
  ];
  return {
    at,
    outline: (corners: Outline): Corner[] => corners.map(([x, z]) => at(x, z)),
    rows: (rows: readonly Row[]): Row[] =>
      rows.map(([model, x, y, z, turn = 0, ...rest]) => {
        const [toX, toZ] = at(x, z);
        return [model, toX, y, toZ, turn + 45, ...rest];
      }),
    /** The edge of raised ground, with nothing where stairs go through it. */
    edge: (corners: Outline, gaps: readonly Opening[] = []): Corner[][] =>
      edgeWalls(corners, gaps).map((wall) => wall.map(([x, z]) => at(x, z))),
    sides: (way: Opening): Corner[][] =>
      sideWalls(way, 'z').map((wall) => wall.map(([x, z]) => at(x, z))),
  };
}

/** How wide a flight of stairs is between its rails. */
export const STAIR = { width: 2.7, tread: 0.42 } as const;
export interface Flight {
  model: 'snow-stair-low' | 'snow-stair' | 'snow-stair-top';
  /** The middle of its top edge, and the height it leads up from. */
  x: number;
  z: number;
  y: number;
}
const RUNS = { 'snow-stair-low': 8, 'snow-stair': 10, 'snow-stair-top': 10 } as const;
export const runOf = ({ model }: Flight): number => RUNS[model] * STAIR.tread;
export const flightRow = ({ model, x, y, z }: Flight): Row => [model, x, y, z];
export const flightGap = ({ x, z }: Flight): Opening => ({
  x,
  z,
  width: STAIR.width,
  depth: 1.4,
});
/** The two rails of a flight, which nobody steps through. */
export const flightSides = (flight: Flight): Opening => ({
  x: flight.x,
  z: flight.z + runOf(flight) / 2,
  width: STAIR.width,
  depth: runOf(flight) + 0.4,
});

/** A box round a spot, for ground that is kept clear. */
export const clear = (x: number, z: number, halfX: number, halfZ = halfX): Outline => [
  [x - halfX, z - halfZ],
  [x + halfX, z - halfZ],
  [x + halfX, z + halfZ],
  [x - halfX, z + halfZ],
];

/** A band along a way, kept clear so that it can be walked and seen. */
export function lane(points: Outline, half: number): Outline[] {
  return points.slice(1).map((to, i) => {
    const [ax, az] = points[i] ?? to;
    const [bx, bz] = to;
    const long = Math.hypot(bx - ax, bz - az) || 1;
    const [ux, uz] = [((bx - ax) / long) * half, ((bz - az) / long) * half];
    return [
      [ax - ux - uz, az - uz + ux],
      [ax - ux + uz, az - uz - ux],
      [bx + ux + uz, bz + uz - ux],
      [bx + ux - uz, bz + uz + ux],
    ];
  });
}

const spots = (rows: readonly Row[]): Placement[] =>
  rows.map(([model, x, y, z, , variant = 0, scale = 1]) => ({ model, x, y, z, variant, scale }));

/** Snow, stones and little pines strewn over an area, clear of what stands there already and of its edge. */
export function strewn(
  spec: {
    area: Outline;
    avoid: readonly Outline[];
    y: number;
    count: number;
    seed: number;
    gap?: number;
    sizes?: readonly [number, number];
    models: readonly (readonly [string, number])[];
  },
  standing: readonly Row[],
): Row[] {
  const { gap = 0.35, sizes = [0.7, 1.1] } = spec;
  return scatter(
    { ...spec, gap, sizes },
    spots(standing),
    footprintsData as unknown as Footprints,
  ).map(({ model, x, y, z, turn = 0, variant = 0, scale = 1 }) => [
    model,
    Math.round(x * 100) / 100,
    y,
    Math.round(z * 100) / 100,
    Math.round((turn * 180) / Math.PI),
    variant,
    Math.round(scale * 100) / 100,
  ]);
}

export { edgeWalls, insideOutline, type Opening, type Row, sideWalls };
