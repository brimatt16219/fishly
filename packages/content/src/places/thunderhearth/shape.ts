import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { runs } from '../simmerdown/shape.ts';
import { clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import shape from '../thunderhearth.json' with { type: 'json' };
import type { GroundData, PlacePart } from '../types.ts';
import { LEVEL, MAST, PEAK, SPLASH } from './at.ts';

/**
 * How the parts of Thunderhearth are written: its heights, what keeps a player from walking off
 * them, the mountain, and its lava. Everything is drawn once for the whole island in
 * `tools/models/shape_thunderhearth.py`.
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

export const ASH_GROUND = line(shape.ash);
const WEDGE_GROUND = line(shape.wedge);
export const SAND_GROUND = line(shape.sand);
export type Hill = keyof typeof shape.high;
const HILL_IDS = Object.keys(shape.high) as Hill[];
/** The high ground, the highest first. */
export const HILLS = Object.fromEntries(
  HILL_IDS.map((id) => [id, line(shape.high[id].line)]),
) as Record<Hill, Outline>;
const topOf = (id: Hill): number => LEVEL[shape.high[id].level as keyof typeof LEVEL];
/** Lava: the lake, the arm that sets behind the Cut, and the arm that the rafts go down. */
export const LAVA: readonly Outline[] = Object.values(shape.lava).map(line);
export const FOOT = line(shape.foot);
/** How high the dry ground lies at a spot, or nothing where that is lava, rock or the sea. */
export const heightAt = (x: number, z: number): number | undefined => {
  if (insideOutline(FOOT, x, z) || LAVA.some((one) => insideOutline(one, x, z))) return undefined;
  const on = HILL_IDS.find((id) => insideOutline(HILLS[id], x, z));
  if (on) return topOf(on);
  if (insideOutline(ASH_GROUND, x, z) || insideOutline(WEDGE_GROUND, x, z)) return LEVEL.ash;
  return insideOutline(SAND_GROUND, x, z) ? LEVEL.sand : undefined;
};
type Kind = 'sand' | 'ash' | Hill;
const piecesOf = (part: PartId, kind: Kind): [string, Outline][] => {
  const pieces = shape.parts[part][kind] as Readonly<
    Record<string, readonly (readonly number[])[]>
  >;
  return Object.entries(pieces).map(([name, corners]) => [`${kind}-${name}`, line(corners)]);
};
export const landsOf = (part: PartId): Record<string, Outline> =>
  Object.fromEntries([...piecesOf(part, 'sand'), ...piecesOf(part, 'ash')]);
/** Raised ground: nobody casts up onto it from below. */
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> =>
  HILL_IDS.flatMap((id) => piecesOf(part, id).map(([, outline]) => ({ y: topOf(id), outline })));

// --- Stairs and bridges ---------------------------------------------------------------------

const FLIGHTS = Object.values(shape.stairs);
export const STAIRS: readonly Row[] = FLIGHTS.map(
  (one, i): Row => ['flint-stair', one.x, one.to, one.z, one.turn, i],
);
const SPANS = Object.values(shape.bridges).map(({ from, to, half, high }) => {
  const [fromX = 0, z = 0] = from;
  const [toX = 0] = to;
  const over: Opening = { x: (fromX + toX) / 2, z, width: toX - fromX + 0.6, depth: half * 2 };
  return { over, high };
});
export const BRIDGES: readonly Row[] = SPANS.map(
  ({ over, high }, i): Row => ['flint-bridge', over.x, high, over.z, 90, i],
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
const roundWall = ({ x, z }: { x: number; z: number }, r: number): Corner[] =>
  Array.from({ length: 17 }, (_, i): Corner => {
    const a = (i / 16) * Math.PI * 2;
    return [x + r * Math.sin(a), z + r * Math.cos(a)];
  });
/** The arches in the surf of the black beach: x, z, turn, size and which of the three. */
const ARCHES: readonly (readonly [number, number, number, number, number])[] = [
  [-92, 66, 128, 1, 0],
  [-80, 78, 150, 1, 2],
  [-103, 50, 105, 1.05, 1],
];
const SPAN = [6.6, 4.8, 5.6] as const;
const ARCH_FEET = ARCHES.flatMap(([x, z, turn, size, which]) =>
  [-1, 1].map((side) => {
    const [a, far] = [(turn * Math.PI) / 180, side * (SPAN[which] ?? 6) * size];
    return { x: x + Math.cos(a) * far, z: z - Math.sin(a) * far };
  }),
);
/** What one walks under or behind, and what turns see-through by itself. */
export const OVERHEAD: readonly Row[] = ARCHES.map(
  ([x, z, turn, size, which]): Row => ['flint-arch', x, 0, z, turn, which, size],
);
export const CONE: Row = ['flint-cone', PEAK.x, 0, PEAK.z];
const inRock = (x: number, z: number): boolean => insideOutline(FOOT, x, z);
const WALLS: readonly Corner[][] = [
  ...HILL_IDS.flatMap((id, i) => {
    // Where one lies on another, the edge of the lower is under the ground.
    const over = HILL_IDS.slice(0, i).map((higher) => HILLS[higher]);
    const isFree = (x: number, z: number): boolean =>
      !inRock(x, z) && !over.some((one) => insideOutline(one, x, z));
    const openings = [...FLIGHTS.map(headOf), ...SPANS.map(({ over }) => over)];
    return runs(edgeWalls(HILLS[id], openings), isFree);
  }),
  ...FLIGHTS.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
  ...SPANS.flatMap(({ over }) => sideWalls(over, 'x')),
  ...LAVA.flatMap((one) =>
    edgeWalls(
      one,
      SPANS.map(({ over }) => over),
    ),
  ),
  ...edgeWalls(FOOT, []),
  ...shape.trees.flatMap(({ pool }) => edgeWalls(line(pool), [])),
  ...ARCH_FEET.map((foot) => post(foot, 1.5)),
  roundWall(MAST, 2.5),
  roundWall(SPLASH, 4.2),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The lava that is Old Flint's own, and the cove that the great rod charges. */
export const OLD_FIRE = 'old-fire';
export const STRUCK_COVE = 'struck-cove';
export const COVE: Outline = [
  [79, -38],
  [94, -30],
  [108, -34],
  [110, -50],
  [100, -60],
  [82, -54],
  [76, -46],
];
/** The sea about the glass roots, off the shore of Glasswrack. */
export const ROOTS: Outline = [
  [96, -26],
  [114, -26],
  [118, -8],
  [118, 20],
  [98, 24],
  [98, 0],
];
/** What of an outline lies on one side of a line: `axis` 0 is x, `side` 1 all that is more than `at`. */
const cut = (outline: Outline, axis: 0 | 1, at: number, side: 1 | -1): Corner[] =>
  outline.flatMap((a, i): Corner[] => {
    const b = outline[(i + 1) % outline.length] ?? a;
    const [da, db] = [(a[axis] - at) * side, (b[axis] - at) * side];
    const kept: Corner[] = da >= 0 ? [[a[0], a[1]]] : [];
    if (da * db >= 0) return kept;
    const t = da / (da - db);
    return [...kept, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]];
  });
/** What of an outline lies in a part; nothing, if none of it does. */
export const inPart = (part: PartId, all: Outline): Corner[] => {
  const [minX, minZ, maxX, maxZ] = boxOf(part);
  const own = cut(cut(cut(cut(all, 0, minX, 1), 0, maxX, -1), 1, minZ, 1), 1, maxZ, -1);
  return own.length > 2 ? own : [];
};
/** The lava of one part of the island: the lake and its river go through several. */
export const poolsOf = (part: PartId): NonNullable<GroundData['pools']> =>
  LAVA.map((all) => inPart(part, all))
    .filter((outline) => outline.length > 0)
    .map((outline) => ({ habitat: OLD_FIRE, y: LEVEL.lava, outline }));
