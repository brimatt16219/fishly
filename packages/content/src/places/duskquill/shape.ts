import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../duskquill.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { BONES, CASTLE, DOME, GATEHOUSE, LEVEL, NEEDLE } from './at.ts';

/**
 * How the parts of Duskquill are written: its heights, what keeps a player from walking off them,
 * the castle, and its ink. Everything is drawn once for the whole island in
 * `tools/models/shape_duskquill.py`.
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

export const TURF: readonly Outline[] = Object.values(shape.turf).map(line);
export const SAND_GROUND = line(shape.sand);
export type Hill = keyof typeof shape.high;
const HILL_IDS = Object.keys(shape.high) as Hill[];
/** The high ground, the highest first. */
export const HILLS = Object.fromEntries(
  HILL_IDS.map((id) => [id, line(shape.high[id].line)]),
) as Record<Hill, Outline>;
const topOf = (id: Hill): number => LEVEL[shape.high[id].level as keyof typeof LEVEL];
/** Ink: the pool under the fall, and the river. */
export const INK: readonly Outline[] = Object.values(shape.ink).map(line);
const LAGOON = line(shape.holes.lagoon);
/** How high the dry ground lies at a spot, or nothing where that is ink, a pool or the sea. */
export const heightAt = (x: number, z: number): number | undefined => {
  if ([...INK, LAGOON].some((one) => insideOutline(one, x, z))) return undefined;
  const on = HILL_IDS.find((id) => insideOutline(HILLS[id], x, z));
  if (on) return topOf(on);
  if (TURF.some((one) => insideOutline(one, x, z))) return LEVEL.lawn;
  return insideOutline(SAND_GROUND, x, z) ? LEVEL.sand : undefined;
};
type Kind = 'ink' | 'sand' | 'lawn' | Hill;
const piecesOf = (part: PartId, kind: Kind): [string, Outline][] => {
  const pieces = (shape.parts[part][kind] ?? {}) as Readonly<
    Record<string, readonly (readonly number[])[]>
  >;
  return Object.entries(pieces).map(([name, corners]) => [`${kind}-${name}`, line(corners)]);
};
export const landsOf = (part: PartId): Record<string, Outline> =>
  Object.fromEntries([...piecesOf(part, 'sand'), ...piecesOf(part, 'lawn')]);
/** Raised ground: nobody casts up onto it from below. */
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> =>
  HILL_IDS.flatMap((id) => piecesOf(part, id).map(([, outline]) => ({ y: topOf(id), outline })));

// --- Stairs and bridges ---------------------------------------------------------------------

const FLIGHTS = Object.values(shape.stairs);
export const STAIRS: readonly Row[] = FLIGHTS.map(
  (one, i): Row => ['dusk-stair', one.x, one.to, one.z, one.turn, i],
);
const SPANS = Object.values(shape.bridges).map(({ from, to, half, high }) => {
  const [fromX = 0, z = 0] = from;
  const [toX = 0] = to;
  const over: Opening = { x: (fromX + toX) / 2, z, width: toX - fromX + 0.6, depth: half * 2 };
  return { over, high };
});
export const BRIDGES: readonly Row[] = SPANS.map(
  ({ over, high }, i): Row => ['dusk-bridge', over.x, high, over.z, 90, i],
);

type Flight = Pick<(typeof FLIGHTS)[number], 'x' | 'z' | 'half' | 'long' | 'turn'>;
const waysX = ({ turn }: Flight): boolean => turn % 180 !== 0;
/** All that a flight takes up. */
const flightOf = (one: Flight): Opening => {
  const sin = Math.round(Math.sin((one.turn * Math.PI) / 180));
  const cos = Math.round(Math.cos((one.turn * Math.PI) / 180));
  return {
    x: one.x + (sin * one.long) / 2,
    z: one.z + (cos * one.long) / 2,
    width: waysX(one) ? one.long : one.half * 2,
    depth: waysX(one) ? one.half * 2 : one.long,
  };
};
/** And the gap in the edge at its head. */
const headOf = (one: Flight): Opening => ({
  x: one.x,
  z: one.z,
  width: waysX(one) ? 3 : one.half * 2,
  depth: waysX(one) ? one.half * 2 : 3,
});
/** What every flight and bridge needs free, with level ground before and behind it. */
export const LANDINGS: readonly Outline[] = [
  ...FLIGHTS.map(flightOf),
  ...SPANS.map(({ over }) => over),
].map(({ x, z, width, depth }) => clear(x, z, width / 2 + 3, depth / 2 + 3));

// --- What stops a player ------------------------------------------------------------------------

const post = ({ x, z }: { x: number; z: number }, wide: number): Corner[] => {
  const box = clear(x, z, wide);
  return [...box, box[0] as Corner];
};
/** What one walks under or behind, and what turns see-through by itself: the castle, its gatehouse and the bones. */
export const OVERHEAD: readonly Row[] = [
  ['dusk-dome', DOME.x, LEVEL.third, DOME.z],
  ...CASTLE.map((one, i): Row => ['dusk-castle', one.x, LEVEL.third, one.z, one.turn, i]),
  ['dusk-needle', NEEDLE.x, LEVEL.second, NEEDLE.z],
  ['dusk-gatehouse', GATEHOUSE.x, LEVEL.yard, GATEHOUSE.z],
  ['dusk-bones', BONES.x, LEVEL.crest, BONES.z],
];
/** The two towers of the gatehouse, and the skull. */
const POSTS = [
  { x: GATEHOUSE.x - 6.2, z: GATEHOUSE.z, wide: 2.6 },
  { x: GATEHOUSE.x + 6.2, z: GATEHOUSE.z, wide: 2.6 },
  { x: BONES.x + 16.6, z: BONES.z + 11.4, wide: 2.4 },
] as const;
const WALLS: readonly Corner[][] = [
  ...HILL_IDS.flatMap((id, i) => {
    // Where one lies on another, the edge of the lower is under the ground.
    const over = HILL_IDS.slice(0, i).map((higher) => HILLS[higher]);
    const isFree = (x: number, z: number): boolean => !over.some((one) => insideOutline(one, x, z));
    return runs(edgeWalls(HILLS[id], FLIGHTS.map(headOf)), isFree);
  }),
  ...FLIGHTS.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
  ...SPANS.flatMap(({ over }) => sideWalls(over, 'x')),
  ...INK.flatMap((one) =>
    edgeWalls(
      one,
      SPANS.map(({ over }) => over),
    ),
  ),
  ...POSTS.map(({ wide, ...at }) => post(at, wide)),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The pool under the fall, and the river that runs out of it. */
export const INKWELL = 'the-inkwell';
export const INK_RIVER = 'river-of-ink';
const COURSE = line(shape.river);
export const poolsOf = (part: PartId): NonNullable<GroundData['pools']> =>
  piecesOf(part, 'ink').map(([name, outline]) =>
    name.includes('river')
      ? { habitat: INK_RIVER, y: LEVEL.ink, outline, flow: COURSE }
      : { habitat: INKWELL, y: LEVEL.ink, outline },
  );
