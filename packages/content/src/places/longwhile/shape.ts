import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner, Season } from '../../types.ts';
import shape from '../longwhile.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { JETTY, LEVEL } from './at.ts';

/**
 * How the parts of Longwhile are written: its heights, what keeps a player from walking off them,
 * the legs of the tower, and its waters. Everything is drawn once for the whole island in
 * `tools/models/shape_longwhile.py`.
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

export const SAND_GROUND = line(shape.sand);
export const LAWN_GROUND = line(shape.lawn);
export const FELL = line(shape.fell);
export const KNOLL = line(shape.knoll);
export const LAKE = line(shape.lake);
const piecesOf = (part: PartId, kind: 'sand' | 'lawn' | 'fell' | 'knoll'): Outline[] => {
  const pieces = shape.parts[part][kind] as Readonly<
    Record<string, readonly (readonly number[])[]>
  >;
  return Object.values(pieces).map(line);
};
export const landsOf = (part: PartId): Record<string, Outline> => {
  const [sand] = piecesOf(part, 'sand');
  const [lawn] = piecesOf(part, 'lawn');
  return { ...(sand && { sand }), ...(lawn && { lawn }) };
};
/** Raised ground: nobody casts up onto it from below. */
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> => [
  ...piecesOf(part, 'fell').map((outline) => ({ y: LEVEL.fell, outline })),
  ...piecesOf(part, 'knoll').map((outline) => ({ y: LEVEL.knoll, outline })),
];

// --- Stairs and the bridge ------------------------------------------------------------------

const { fell, knoll } = shape.stairs;
export const STAIRS: readonly Row[] = [fell, knoll].map(
  (one, i): Row => ['while-stair', one.x, one.to, one.z, 0, i],
);
const { from, to, half } = shape.bridges.stopclock;
const [fromX = 0, fromZ = 0] = from;
const [toX = 0] = to;
export const BRIDGES: readonly Row[] = [['while-bridge', (fromX + toX) / 2, 0, fromZ, 90]];

const downZ = (one: { x: number; z: number; half: number; long: number }): Opening => ({
  x: one.x,
  z: one.z + one.long / 2,
  width: one.half * 2,
  depth: one.long,
});
/** Where a stair, a bridge or a way goes through an edge. */
export const OVER = {
  fell: { x: fell.x, z: fell.z, width: fell.half * 2, depth: 3 },
  knoll: { x: knoll.x, z: knoll.z, width: knoll.half * 2, depth: 3 },
  stopclock: { x: toX - 0.8, z: fromZ, width: 4, depth: half * 2 },
  glass: { x: 38, z: 68.4, width: 8, depth: 5 },
  jetty: { x: JETTY.x, z: JETTY.z, width: 2.7, depth: 4 },
} as const satisfies Record<string, Opening>;

// --- What stops a player ------------------------------------------------------------------------

const { tower } = shape;
/** The four legs of the tower. One walks between them, under the pendulum. */
export const LEGS: readonly Corner[] = [
  [-1, 1],
  [1, 1],
  [1, -1],
  [-1, -1],
].map(([x = 0, z = 0]): Corner => [x * tower.leg, z * tower.leg]);
const post = ([x, z]: Corner, wide: number): Corner[] => {
  const box = clear(x, z, wide);
  return [...box, box[0] as Corner];
};
const PONDS = Object.fromEntries(
  Object.entries(shape.ponds).map(([season, corners]) => [season, line(corners)]),
) as Record<Season, Outline>;
export const HOLES: readonly Outline[] = shape.holes.map(line);
/** The basin of the Odd Day, a little wider than its water, as it always was. */
export const oddBasin = (basin: readonly Corner[]): Corner[] =>
  basin.map(([x, z]): Corner => [x * 1.2, z * 1.2]);
const alongBridge: Opening = {
  x: (fromX + toX) / 2,
  z: fromZ,
  width: toX - fromX,
  depth: half * 2,
};
const WALLS: readonly Corner[][] = [
  ...edgeWalls(FELL, [OVER.fell]),
  ...edgeWalls(KNOLL, [OVER.knoll]),
  ...sideWalls(downZ(fell), 'z'),
  ...sideWalls(downZ(knoll), 'z'),
  ...sideWalls(alongBridge, 'x'),
  ...Object.values(PONDS).flatMap((pond) => edgeWalls(pond, [])),
  ...HOLES.flatMap((hole) => edgeWalls(hole, [])),
  ...LEGS.map((leg) => post(leg, tower.foot)),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** What lies under the ice of the lake, which one gets at through a hole. */
export const UNDER_ICE = 'under-the-ice';
/** How high the water of a pond stands. */
export const POND_AT = 0.76;
const POND_WATER: Readonly<Record<Season, string>> = {
  spring: 'blossom-pond',
  summer: 'midsummer-pool',
  autumn: 'leaffall-tarn',
  winter: 'ice-hole',
};
const middleOf = (outline: Outline): Corner => [
  outline.reduce((sum, [x]) => sum + x, 0) / outline.length,
  outline.reduce((sum, [, z]) => sum + z, 0) / outline.length,
];
const POOLS: NonNullable<GroundData['pools']> = [
  ...(Object.keys(POND_WATER) as Season[]).map((season) => ({
    habitat: POND_WATER[season],
    y: POND_AT,
    outline: PONDS[season],
  })),
  ...HOLES.map((outline) => ({
    habitat: UNDER_ICE,
    y: LEVEL.ice - 0.06,
    outline,
    comesAndGoes: true as const,
  })),
];
export const poolsOf = (part: PartId): NonNullable<GroundData['pools']> =>
  POOLS.filter(({ outline }) => within(boxOf(part), ...middleOf(outline)));
export const POND_MIDDLES = Object.fromEntries(
  Object.entries(PONDS).map(([season, outline]) => [season, middleOf(outline)]),
) as Record<Season, Corner>;
