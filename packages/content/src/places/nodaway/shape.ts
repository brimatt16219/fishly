import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../nodaway.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { HUNG, LEVEL } from './at.ts';

/**
 * How the parts of Nodaway are written: its heights, what keeps a player from walking off them, and
 * its waters. Everything is drawn once for the whole island in `tools/models/shape_nodaway.py`.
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

export const LAWN_GROUND = line(shape.lawn);
export const SAND_GROUND = line(shape.sand);
export const BAY = line(shape.bay);
export const CRATER = line(shape.crater);
export const ROCK = line(shape.rock);
export const HUNG_POND = line(shape.hung.line);
/** The rocks over the Bay, each with the height of its grass. */
export const ROCKS = shape.drifting.map(({ y, line: corners }) => ({ y, outline: line(corners) }));
export type Hill = keyof typeof shape.high;
const HILL_IDS = Object.keys(shape.high) as Hill[];
/** The high ground, the highest first. */
export const HILLS = Object.fromEntries(
  HILL_IDS.map((id) => [id, line(shape.high[id].line)]),
) as Record<Hill, Outline>;
const topOf = (id: Hill): number => LEVEL[shape.high[id].level as keyof typeof LEVEL];
/** How high the dry ground lies at a spot, or nothing where that is water, stars, rock or the sea. */
export const heightAt = (x: number, z: number): number | undefined => {
  const on = ROCKS.find(({ outline }) => insideOutline(outline, x, z));
  if (on) return on.y;
  if ([BAY, CRATER, HUNG_POND].some((one) => insideOutline(one, x, z))) return undefined;
  const hill = HILL_IDS.find((id) => insideOutline(HILLS[id], x, z));
  if (hill) return topOf(hill);
  if (insideOutline(LAWN_GROUND, x, z)) return LEVEL.lawn;
  return insideOutline(SAND_GROUND, x, z) ? LEVEL.sand : undefined;
};
type Kind = 'sand' | 'lawn' | Hill;
const piecesOf = (part: PartId, kind: Kind): [string, Outline][] => {
  const pieces = (
    shape.parts[part] as Record<string, Record<string, readonly (readonly number[])[]>>
  )[kind];
  return Object.entries(pieces ?? {}).map(([name, corners]) => [`${kind}-${name}`, line(corners)]);
};
export const landsOf = (part: PartId): Record<string, Outline> =>
  Object.fromEntries([...piecesOf(part, 'sand'), ...piecesOf(part, 'lawn')]);
/** Raised ground: nobody casts up onto it from below. */
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> => [
  ...(part === 'bay' ? ROCKS : []),
  ...HILL_IDS.flatMap((id) => piecesOf(part, id).map(([, outline]) => ({ y: topOf(id), outline }))),
];

// --- Stairs and the causeway ----------------------------------------------------------------

const FLIGHTS = Object.values(shape.stairs);
/** Which of the three stairs a flight is: a step, a storey, or what leads to the view. */
const kindOf = ({ long }: { long: number }): number => (long < 5 ? 0 : long < 7 ? 2 : 1);
export const STAIRS: readonly Row[] = FLIGHTS.map(
  (one): Row => ['nod-stair', one.x, one.to, one.z, one.turn, kindOf(one)],
);
const SPANS = Object.values(shape.bridges).map(({ from, to, half, high }) => {
  const [fromX = 0, z = 0] = from;
  const [toX = 0] = to;
  const over: Opening = { x: (fromX + toX) / 2, z, width: toX - fromX + 0.6, depth: half * 2 };
  return { over, high };
});
export const BRIDGES: readonly Row[] = SPANS.map(
  ({ over, high }): Row => ['nod-causeway', over.x, high, over.z, 90],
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
/** What every flight and the causeway need free, with level ground before and behind. */
export const LANDINGS: readonly Outline[] = [
  ...FLIGHTS.map(flightOf),
  ...SPANS.map(({ over }) => over),
].map(({ x, z, width, depth }) => clear(x, z, width / 2 + 3, depth / 2 + 3));

// --- What stops a player ------------------------------------------------------------------------

const OVERS = SPANS.map(({ over }) => over);
const WALLS: readonly Corner[][] = [
  ...HILL_IDS.flatMap((id, i) => {
    // Where one lies on another, the edge of the lower is under the ground.
    const over = HILL_IDS.slice(0, i).map((higher) => HILLS[higher]);
    return runs(
      edgeWalls(HILLS[id], FLIGHTS.map(headOf)),
      (x, z) => !over.some((one) => insideOutline(one, x, z)),
    );
  }),
  ...FLIGHTS.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
  ...SPANS.flatMap(({ over }) => sideWalls(over, 'x')),
  ...edgeWalls(BAY, []),
  ...ROCKS.flatMap(({ outline }) => edgeWalls(outline, [])),
  ...edgeWalls(CRATER, OVERS),
  ...edgeWalls(ROCK, []),
  ...edgeWalls(HUNG_POND, []),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The sky under the edge, the water round the rock, and the pond that never came down. */
export const STAR_DEEP = 'star-deep';
export const CRATER_WATER = 'toe-water';
export const HUNG_WATER = 'hung-water';
const areaOf = (outline: Outline): number =>
  outline.reduce((sum, [x, z], i) => {
    const [nx, nz] = outline[(i + 1) % outline.length] ?? [x, z];
    return sum + x * nz - nx * z;
  }, 0);
/**
 * An outline with others left out of it, as one line: it goes in to each and back the same way, so
 * that `insideOutline` finds a spot of theirs outside.
 */
const without = (outline: Outline, holes: readonly Outline[]): Corner[] => {
  let out: Corner[] = outline.map(([x, z]) => [x, z]);
  for (const hole of holes) {
    const way = areaOf(hole) * areaOf(outline) > 0 ? [...hole].reverse() : [...hole];
    let best = { out: 0, hole: 0, far: Number.POSITIVE_INFINITY };
    out.forEach(([x, z], i) => {
      way.forEach(([hx, hz], k) => {
        const far = Math.hypot(x - hx, z - hz);
        if (far < best.far) best = { out: i, hole: k, far };
      });
    });
    const round = [...way.slice(best.hole), ...way.slice(0, best.hole + 1)];
    out = [
      ...out.slice(0, best.out + 1),
      ...round.map(([x, z]): Corner => [x, z]),
      ...out.slice(best.out),
    ];
  }
  return out;
};
export const STARS: readonly Corner[] = without(
  BAY,
  ROCKS.map(({ outline }) => outline),
);
/** It has the day's light in it, and keeps it at night. */
const HUNG_GLOW = { rim: 0xd4f4fa, deep: 0x7fd0ea, light: 0xffffff } as const;
export const POOLS: Partial<Record<PartId, NonNullable<GroundData['pools']>>> = {
  bay: [{ habitat: STAR_DEEP, y: LEVEL.stars, outline: STARS, cloud: true, below: true }],
  rock: [{ habitat: CRATER_WATER, y: LEVEL.crater, outline: without(CRATER, [ROCK]) }],
  meadow: [{ habitat: HUNG_WATER, y: HUNG.y, outline: HUNG_POND, glow: HUNG_GLOW }],
};
