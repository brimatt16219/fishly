import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import candle from '../candlemouth.json' with { type: 'json' };
import shape from '../glowering.json' with { type: 'json' };
import lock from '../overlock.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { barrier, clear, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { LEVEL, moved, PILOT } from './at.ts';

/**
 * How the parts of Glowering are written: its heights, what keeps a player from walking off them,
 * the crown that nobody climbs, and the water that comes down its east side. Everything is drawn
 * once for the whole island in `tools/models/shape_glowering.py`.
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

export const LEDGE_GROUND = line(shape.ash);
export const STRAND_GROUND: readonly Outline[] = Object.values(shape.sand).map(line);
export type Hill = keyof typeof shape.high;
const HILL_IDS = Object.keys(shape.high) as Hill[];
/** The high ground, the highest first. */
export const HILLS = Object.fromEntries(
  HILL_IDS.map((id) => [id, line(shape.high[id].line)]),
) as Record<Hill, Outline>;
const topOf = (id: Hill): number => LEVEL[shape.high[id].level as keyof typeof LEVEL];
export const CROWN = line(shape.crown);
/** The three basins of the Weeps, the highest first, each on its own step. */
export const WEEPS = Object.values(shape.weeps).map(({ level, line: corners }) => ({
  y: LEVEL[level as keyof typeof LEVEL],
  outline: line(corners),
}));

/** The rock of the two old places, all round: it is as it was, and nobody is ever behind it. */
const candleLand = line(candle.land);
const lockLand = line(lock.land);
const after = (corners: Outline, x: number, z: number): number =>
  corners.findIndex(([cx, cz]) => cx === x && cz === z);
export const CANDLE_ROCK: Outline = moved('candlemouth', [
  ...line(candle.foot),
  ...candleLand.slice(after(candleLand, 22, 9) + 1),
  ...candleLand.slice(0, 3),
]);
export const LOCK_ROCK: Outline = moved('overlock', [
  ...line(lock.foot),
  ...lockLand.slice(after(lockLand, 30, -3)),
  ...lockLand.slice(0, 3),
]);
/** Their fronts towards the sea, with an opening for the landing of each. */
const FRONTS: readonly Corner[][] = [
  ...barrier(
    moved('candlemouth', candleLand.slice(3, after(candleLand, 14, 12) + 1)),
    [{ x: -46, z: 84.2, width: 2.7, depth: 3 }],
  ),
  ...barrier(
    moved('overlock', lockLand.slice(3, after(lockLand, 25, 7) + 1)),
    [{ x: 82, z: 11.2, width: 2.7, depth: 3 }],
  ),
];
const OLD_ROCK: readonly Outline[] = [CANDLE_ROCK, LOCK_ROCK];
const OLD_LAND = [moved('candlemouth', candleLand), moved('overlock', lockLand)];

const inRock = (x: number, z: number): boolean =>
  insideOutline(CROWN, x, z) || OLD_ROCK.some((one) => insideOutline(one, x, z));
/** How high the dry ground lies at a spot, or nothing where that is rock, water or the sea. */
export const heightAt = (x: number, z: number): number | undefined => {
  if (inRock(x, z) || WEEPS.some(({ outline }) => insideOutline(outline, x, z))) return undefined;
  const on = HILL_IDS.find((id) => insideOutline(HILLS[id], x, z));
  if (on) return topOf(on);
  if (insideOutline(LEDGE_GROUND, x, z) || OLD_LAND.some((one) => insideOutline(one, x, z))) {
    return LEVEL.ledge;
  }
  return STRAND_GROUND.some((one) => insideOutline(one, x, z)) ? LEVEL.strand : undefined;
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

// --- Stairs ---------------------------------------------------------------------------------

const FLIGHTS = Object.values(shape.stairs);
export const STAIRS: readonly Row[] = FLIGHTS.map(
  (one, i): Row => ['gl-stair', one.x, one.to, one.z, one.turn, i],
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
/** What every flight needs free, with level ground before and behind it. */
export const LANDINGS: readonly Outline[] = FLIGHTS.map(flightOf).map(({ x, z, width, depth }) =>
  clear(x, z, width / 2 + 3, depth / 2 + 3),
);

// --- What stops a player ------------------------------------------------------------------------

export const roundWall = ({ x, z }: { x: number; z: number }, r: number): Corner[] =>
  Array.from({ length: 17 }, (_, i): Corner => {
    const a = (i / 16) * Math.PI * 2;
    return [x + r * Math.sin(a), z + r * Math.cos(a)];
  });
const { arch, spout } = shape;
const side = (arch.turn * Math.PI) / 180;
/** Where the two feet of the great arch stand. */
export const ARCH_FEET = [-1, 1].map((way) => ({
  x: arch.x + way * arch.span * Math.cos(side),
  z: arch.z - way * arch.span * Math.sin(side),
}));
/** What one walks or sails under, and what turns see-through by itself. */
export const OVERHEAD: readonly Row[] = [
  ['gl-arch', arch.x, 0, arch.z, arch.turn],
  ['gl-spout', spout.x, LEVEL.ledge, spout.z],
];
const WALLS: readonly Corner[][] = [
  ...HILL_IDS.flatMap((id, i) => {
    // Where one lies on another, the edge of the lower is under the ground.
    const over = HILL_IDS.slice(0, i).map((higher) => HILLS[higher]);
    const isFree = (x: number, z: number): boolean =>
      !inRock(x, z) && !over.some((one) => insideOutline(one, x, z));
    return runs(edgeWalls(HILLS[id], FLIGHTS.map(headOf)), isFree);
  }),
  ...FLIGHTS.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
  ...edgeWalls(CROWN, []),
  ...WEEPS.flatMap(({ outline }) => edgeWalls(outline, [])),
  ...OLD_ROCK.flatMap((one) => edgeWalls(one, [])),
  ...FRONTS,
  ...ARCH_FEET.map((foot) => roundWall(foot, 4.4)),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The sea in the great cave, which the crystal lights, and the three basins of the Weeps. */
export const LIGHTWELL = 'lightwell';
export const WEEP_WATER = 'weeps';
export const CAVE_SEA: Outline = [...line(shape.cave), [25, 47], [39, 33]];
/** What of an outline lies on one side of a line: `axis` 0 is x, `side` 1 all that is more than `at`. */
const cut = (outline: Outline, axis: 0 | 1, at: number, way: 1 | -1): Corner[] =>
  outline.flatMap((a, i): Corner[] => {
    const b = outline[(i + 1) % outline.length] ?? a;
    const [da, db] = [(a[axis] - at) * way, (b[axis] - at) * way];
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
/** How far the water of a basin lies under its rim. */
const UNDER = 0.22;
export const poolsOf = (part: PartId): NonNullable<GroundData['pools']> =>
  WEEPS.flatMap(({ y, outline: all }) => {
    const outline = inPart(part, all);
    return outline.length > 0 ? [{ habitat: WEEP_WATER, y: y - UNDER, outline }] : [];
  });
/** What the water falls over, from the crown down to the sea, and the long fall into the cave. */
const FALLS: readonly (typeof shape.falls)[number][] = [
  ...shape.falls,
  {
    x: spout.x,
    z: spout.z + spout.long,
    turn: 0,
    from: LEVEL.top - 0.3,
    to: 0,
    width: spout.half * 1.5,
    out: 1.4,
  },
];
export const fallsOf = (part: PartId): NonNullable<GroundData['falls']> =>
  FALLS.filter(({ x, z }) => within(boxOf(part), x, z));
/** The crystal in the water, which boats go round. */
export const PILOT_ROW: Row = ['gl-pilot', PILOT.x, 0, PILOT.z];
