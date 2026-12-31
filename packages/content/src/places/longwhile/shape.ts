import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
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
export const LAKE = line(shape.lake);
export type Hill = keyof typeof shape.high;
const HILL_IDS = Object.keys(shape.high) as Hill[];
/** The high ground of each quarter and the court of the tower, the highest first. */
export const HILLS = Object.fromEntries(
  HILL_IDS.map((id) => [id, line(shape.high[id].line)]),
) as Record<Hill, Outline>;
const topOf = (id: Hill): number => LEVEL[shape.high[id].level as keyof typeof LEVEL];
/** How high the dry ground lies at a spot of its garden. */
export const heightAt = (x: number, z: number): number => {
  const on = HILL_IDS.find((id) => insideOutline(HILLS[id], x, z));
  return on ? topOf(on) : LEVEL.lawn;
};
const piecesOf = (part: PartId, kind: 'sand' | 'lawn' | Hill): Outline[] => {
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
export const terracesOf = (part: PartId): NonNullable<GroundData['terraces']> =>
  HILL_IDS.flatMap((id) => piecesOf(part, id).map((outline) => ({ y: topOf(id), outline })));

// --- Stairs and bridges ---------------------------------------------------------------------

const FLIGHTS = Object.values(shape.stairs);
/** The four broad steps from the court to the roads: the middle of the head of each, and its turn. */
const STEPS = [0, 90, 180, 270].map((turn) => ({
  x: Math.round(Math.sin((turn * Math.PI) / 180) * shape.court * 100) / 100,
  z: Math.round(Math.cos((turn * Math.PI) / 180) * shape.court * 100) / 100,
  half: shape.steps.half,
  long: shape.steps.long,
  turn,
}));
export const STAIRS: readonly Row[] = [
  ...FLIGHTS.map((one, i): Row => ['while-stair', one.x, one.to, one.z, one.turn, i]),
  ...STEPS.map((one): Row => ['while-steps', one.x, LEVEL.lawn, one.z, one.turn]),
];
const { from, to, half } = shape.bridges.stopclock;
const [fromX = 0, fromZ = 0] = from;
const [toX = 0] = to;
const { gorge } = shape.bridges;
const [gorgeX = 0, gorgeFrom = 0] = gorge.from;
const [, gorgeTo = 0] = gorge.to;
const overGorge: Opening = {
  x: gorgeX,
  z: (gorgeFrom + gorgeTo) / 2,
  width: gorge.half * 2,
  depth: gorgeTo - gorgeFrom,
};
export const BRIDGES: readonly Row[] = [
  ['while-bridge', (fromX + toX) / 2, 0, fromZ, 90],
  ['while-gorge-bridge', overGorge.x, LEVEL.ridge, overGorge.z],
];

interface Flight {
  x: number;
  z: number;
  half: number;
  long: number;
  turn: number;
}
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
const CLIMBS: readonly Flight[] = [...FLIGHTS, ...STEPS];
/** What every flight and bridge needs free, with level ground before and behind it. */
export const LANDINGS: readonly Outline[] = [...CLIMBS.map(flightOf), overGorge].map(
  ({ x, z, width, depth }) => clear(x, z, width / 2 + 3, depth / 2 + 3),
);
/** Where a stair, a bridge or a way goes through an edge. */
export const OVER = {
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
const turnedBy = (x: number, z: number, turn: number): Corner => {
  const [sin, cos] = [Math.sin((turn * Math.PI) / 180), Math.cos((turn * Math.PI) / 180)];
  const round = (at: number) => Math.round(at * 100) / 100;
  return [round(x * cos + z * sin), round(z * cos - x * sin)];
};
const turnedBox = (x: number, z: number, turn: number, halfX: number, halfZ: number): Corner[] =>
  clear(0, 0, halfX, halfZ)
    .concat([[-halfX, -halfZ]])
    .map(([dx, dz]): Corner => {
      const [a, b] = turnedBy(dx, dz, turn);
      return [x + a, z + b];
    });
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
const LAGOON = line(shape.lagoon);
type Foot = readonly [Corner, number];
/** The four gates of time, one over each road, with the turn of each. */
const GATES: readonly Row[] = [0, 90, 180, 270].map((turn): Row => {
  const [x, z] = turnedBy(0, shape.gate, turn);
  return ['while-gate', x, LEVEL.lawn, z, turn];
});
const GATE_FEET = GATES.flatMap(([, x, , z, turn = 0]): Foot[] =>
  [-3.5, 3.5].map((side): Foot => {
    const [dx, dz] = turnedBy(side, 0, turn);
    return [[x + dx, z + dz], 0.85];
  }),
);
/** The arches of ice: over the end of the lake, and over the stream that has stopped. */
const ICE_ARCHES: readonly Row[] = shape.ice_arches.map(
  ([x = 0, z = 0, turn = 0, size = 1]): Row => [
    'while-ice-arch',
    x,
    LEVEL.lawn - 0.1,
    z,
    turn,
    0,
    size,
  ],
);
const ICE_FEET = ICE_ARCHES.flatMap(([, x, , z, turn = 0, , size = 1]): Foot[] =>
  [-9.6, 9.6].map((side): Foot => {
    const [dx, dz] = turnedBy(side * size, 0, turn);
    return [[x + dx, z + dz], 1.5 * size];
  }),
);
/** The posts of the Hall of Pendulums, five on each long side. */
const HALL_FEET: readonly Corner[] = [-1, 1].flatMap((side) =>
  Array.from(
    { length: 5 },
    (_, i): Corner => [
      shape.hall.x + (i / 4 - 0.5) * shape.hall.long,
      shape.hall.z + (side * shape.hall.wide) / 2,
    ],
  ),
);
/** What one walks under, and what turns see-through by itself. */
export const OVERHEAD: readonly Row[] = [
  ...GATES,
  ...ICE_ARCHES,
  ['while-pendulum-hall', shape.hall.x, LEVEL.ridge, shape.hall.z],
  ['while-covered-bridge', overGorge.x, LEVEL.ridge, overGorge.z],
];
/**
 * Great cogs, half sunk into the ground: x, y, z, turn, size, which of them, and turns a minute.
 * What stands still is drawn with the island, and the others by the page.
 */
export const COGS: readonly (readonly [
  x: number,
  y: number,
  z: number,
  turn: number,
  size: number,
  variant: number,
  speed: number,
])[] = [
  [27, LEVEL.lawn, 9.6, 24, 1.1, 0, 0.5],
  [38, LEVEL.lawn, 52.4, -30, 1.3, 1, 0],
  [82, LEVEL.lawn, -8.4, 60, 1.2, 0, 0],
  [-9.4, LEVEL.lawn, 28.4, -16, 1.2, 1, -0.4],
  [-86, LEVEL.lawn, 24, 70, 1.5, 0, 0],
  [-57, LEVEL.lawn, 47, 30, 1, 1, 0.4],
  [-28, LEVEL.lawn, -9.4, 10, 1.3, 1, 0.4],
  [-66, LEVEL.ice, -36, 34, 1.7, 0, 0],
  [-88, LEVEL.lawn, -48, 80, 1.3, 1, 0],
  [-20, LEVEL.fell, -82.4, -20, 1.2, 0, 0],
  [9.6, LEVEL.lawn, -27, -24, 1.2, 0, -0.5],
  [62, LEVEL.lawn, -20, 40, 1.4, 1, 0],
  [18.6, LEVEL.bloom, -72, 78, 1.2, 1, 0.3],
];
const WALLS: readonly Corner[][] = [
  ...HILL_IDS.flatMap((id) => edgeWalls(HILLS[id], [...CLIMBS.map(headOf), overGorge])),
  ...CLIMBS.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
  ...sideWalls(overGorge, 'z'),
  ...sideWalls(alongBridge, 'x'),
  ...Object.values(PONDS).flatMap((pond) => edgeWalls(pond, [])),
  ...HOLES.flatMap((hole) => edgeWalls(hole, [])),
  ...LEGS.map((leg) => post(leg, tower.foot)),
  ...edgeWalls(LAGOON, []),
  // What one goes through stops nobody but at its feet.
  ...[...GATE_FEET, ...ICE_FEET].map(([spot, wide]) => post(spot, wide)),
  ...HALL_FEET.map((spot) => post(spot, 0.45)),
  ...COGS.filter(([, , , , , , speed]) => speed !== 0).map(([x, , z, turn, size]) =>
    turnedBox(x, z, turn, size * 0.95, 0.3),
  ),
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
  // The lagoon under the cliff of summer is the same warm water.
  { habitat: POND_WATER.summer, y: POND_AT, outline: LAGOON },
  ...HOLES.map((outline) => ({
    habitat: UNDER_ICE,
    y: LEVEL.ice - 0.06,
    outline,
    comesAndGoes: true as const,
    slips: 1.5,
  })),
];
export const poolsOf = (part: PartId): NonNullable<GroundData['pools']> =>
  POOLS.filter(({ outline }) => within(boxOf(part), ...middleOf(outline)));
export const POND_MIDDLES = Object.fromEntries(
  Object.entries(PONDS).map(([season, outline]) => [season, middleOf(outline)]),
) as Record<Season, Corner>;
