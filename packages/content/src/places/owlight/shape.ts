import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../owlight.json' with { type: 'json' };
import { cut, runs, wide } from '../simmerdown/shape.ts';
import {
  clear,
  edgeWalls,
  line,
  type Outline,
  type Seed,
  sideWalls,
  sown,
} from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { BROUGHT_UP, LEVEL, round, SPOTS } from './at.ts';

/**
 * How the parts of Owlight are written: its outlines, what stops a player, and what grows.
 * Its tall trees and the lamps by its ways are sown by `tools/models/shape_owlight.py`, which
 * knows what the camera sees: no crown hangs before a way, seen from the south-east.
 */
export { line, type Outline, type Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;
type Kind = keyof typeof shape.levels;
type Box = PlacePart['box'];
const KINDS: readonly Kind[] = ['sand', 'lawn', 'shelf', 'bank', 'top'];

export const boxOf = (part: PartId): Box => shape.boxes[part] as unknown as Box;
const outlines = (part: PartId, kind: Kind): [string, Outline][] =>
  Object.entries(shape.parts[part][kind] as Record<string, number[][]>).map(([name, corners]) => [
    `${part}-${kind}-${name}`,
    line(corners),
  ]);
const EDGE = {
  shelf: line(shape.edges.shelf),
  bank: line(shape.edges.bank),
  top: line(shape.edges.top),
} as const;

export const landOf = (part: PartId): PlacePart['land'] =>
  Object.fromEntries(KINDS.flatMap((kind) => outlines(part, kind)));
/** Its raised ground, the highest first: nobody casts up onto one from below. */
export const terracesOf = (part: PartId): NonNullable<PlacePart['terraces']> =>
  (['top', 'bank', 'shelf', 'lawn'] as const).flatMap((kind) =>
    outlines(part, kind).map(([, outline]) => ({ y: LEVEL[kind], outline })),
  );

const within = ([minX, minZ, maxX, maxZ]: Box, x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;
/** Of all that is written, what stands in a part. */
export const standsIn = (part: PartId, rows: readonly Row[]): Row[] =>
  rows.filter(([, x, , z]) => within(boxOf(part), x, z));

// --- What stops a player -------------------------------------------------------------

/** Its stairs, each 3.1 m down from the edge of a shelf (`owl-stair`): how long, and half as wide. */
const RUN = 5.2;
const HALF = 2;
interface Stair {
  at: readonly number[];
  turn: number;
  foot: string;
}
const STAIRS: readonly Stair[] = Object.values(shape.stairs);
const wayOf = ({ turn }: Stair): Corner => [
  Math.round(Math.sin((turn * Math.PI) / 180)),
  Math.round(Math.cos((turn * Math.PI) / 180)),
];
export const STAIR_ROWS: readonly Row[] = STAIRS.map((stair): Row => {
  const [x = 0, z = 0] = stair.at;
  return ['owl-stair', x, LEVEL[stair.foot as Kind], z, stair.turn];
});
const opening = (stair: Stair): Opening => {
  const [x = 0, z = 0] = stair.at;
  return wayOf(stair)[0]
    ? { x, z, width: 2.4, depth: HALF * 2 }
    : { x, z, width: HALF * 2, depth: 2.4 };
};
const stairWalls = (stair: Stair): Corner[][] => {
  const [x = 0, z = 0] = stair.at;
  const [ux, uz] = wayOf(stair);
  return [-HALF, HALF].map((side) => [
    [x + uz * side - ux * 1.2, z - ux * side - uz * 1.2],
    [x + uz * side + ux * RUN, z - ux * side + uz * RUN],
  ]);
};

/** The bridges over the Dimwater, which all go from west to east. */
const SPAN = 8.2;
const BRIDGES: readonly Opening[] = shape.bridges.map(([x = 0, z = 0]) => ({
  x,
  z,
  width: SPAN,
  depth: 1.9,
}));
export const BRIDGE_ROWS: readonly Row[] = BRIDGES.map(
  ({ x, z }): Row => ['owl-bridge', x, LEVEL.lawn, z, 90],
);

const RIVER = line(shape.river.outline);
const COURSE = line(shape.river.course);
export const AFTERGLOW: Outline = line(shape.pool);

const WALLS: readonly Corner[][] = [
  // Where the top stands right at the edge of the shelf, its own edge is enough.
  ...edgeWalls(EDGE.shelf, STAIRS.map(opening)),
  ...edgeWalls(EDGE.bank, STAIRS.map(opening)),
  ...edgeWalls(EDGE.top, STAIRS.map(opening)),
  ...STAIRS.flatMap(stairWalls),
  ...edgeWalls(RIVER, BRIDGES),
  ...BRIDGES.flatMap((bridge) => sideWalls(bridge, 'x')),
  ...edgeWalls(AFTERGLOW, []),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The Dimwater, as far as it runs through a part. */
export function riverIn(part: PartId): NonNullable<PlacePart['pools']> {
  const outline = cut(RIVER, boxOf(part));
  if (outline.length < 3) return [];
  return [{ habitat: 'dimwater', y: round(LEVEL.lawn + BROUGHT_UP), outline, flow: COURSE }];
}

// --- What grows ------------------------------------------------------------------------

const lines = (ways: Readonly<Record<string, number[][]>>): Outline[] =>
  Object.values(ways).map(line);
const WAYS: Readonly<Record<Kind, readonly Outline[]>> = {
  sand: lines(shape.ways),
  lawn: lines(shape.ways),
  shelf: lines(shape.shelfWays),
  bank: lines(shape.bankWays),
  top: lines(shape.topWays),
};
/** The middles of all of them, for the maps. */
export const ROADS: readonly (readonly Corner[])[] = [
  ...WAYS.lawn,
  ...WAYS.shelf,
  ...WAYS.bank,
  ...WAYS.top,
];
const OVER: Readonly<Record<Kind, readonly Outline[]>> = {
  sand: [],
  lawn: [EDGE.shelf, EDGE.bank, EDGE.top],
  shelf: [EDGE.top],
  bank: [],
  top: [],
};
const around = ({ x, z }: { x: number; z: number }, reach: number): Outline => clear(x, z, reach);
const KEPT: readonly Outline[] = [
  ...COURSE.map(([x, z]) => clear(x, z, 3.7)),
  wide(AFTERGLOW, 1.2),
  ...STAIRS.map((stair) => {
    const [x = 0, z = 0] = stair.at;
    const [ux, uz] = wayOf(stair);
    return clear(x + ux * 2.6, z + uz * 2.6, ux ? 4.6 : 3.2, uz ? 4.6 : 3.2);
  }),
  around(SPOTS.perch, 9.4),
  around(SPOTS.chair, 3.2),
  // The old places have what grows there already.
  around(SPOTS.toads, 20.6),
  clear(SPOTS.orchard.x - 1, SPOTS.orchard.z - 1, 21, 20),
  clear(SPOTS.wood.x, SPOTS.wood.z - 2, 14.4, 13),
  clear(SPOTS.mothwick.x, SPOTS.mothwick.z, 20.6, 18.6),
  around({ x: SPOTS.dark.x, z: SPOTS.dark.z - 2 }, 6),
];

const LOW: readonly Seed[] = [
  { model: 'owl-fern', variant: 0, room: 0.8, often: 7 },
  { model: 'owl-fern', variant: 1, room: 0.65, often: 6 },
  { model: 'owl-bloom', variant: 0, room: 0.6, often: 5 },
  { model: 'owl-bloom', variant: 1, room: 0.6, often: 4 },
  { model: 'owl-bloom', variant: 2, room: 0.7, often: 3 },
  { model: 'glim-cap', variant: 0, room: 0.5, often: 3 },
  { model: 'glim-puffs', variant: 0, room: 0.5, often: 2 },
];
const HIGH: readonly Seed[] = [
  { model: 'glim-cap', variant: 1, room: 1.3, often: 2 },
  { model: 'glim-bells', variant: 1, room: 1.1, often: 2 },
  { model: 'glim-shelves', variant: 1, room: 1, often: 1 },
  { model: 'owl-stump', variant: 0, room: 1.3, often: 1 },
  { model: 'owl-stump', variant: 1, room: 1.7, often: 1 },
  { model: 'owl-bush', variant: 0, room: 1.4, often: 3 },
  { model: 'owl-bush', variant: 1, room: 1.4, often: 3 },
];
const SEEDS: Readonly<Record<Kind, readonly Seed[]>> = {
  sand: [
    { model: 'shells', variant: 0, room: 0.6, often: 2 },
    { model: 'shells', variant: 1, room: 0.6, often: 2 },
    { model: 'driftwood', variant: 0, room: 1.3, often: 1 },
    { model: 'driftwood', variant: 1, room: 1.3, often: 1 },
    { model: 'owl-fern', variant: 1, room: 0.7, often: 1 },
  ],
  lawn: [...LOW, ...LOW, ...HIGH],
  shelf: [...LOW, ...LOW, ...HIGH],
  bank: [...LOW, ...LOW, ...HIGH],
  top: [...LOW, ...LOW, ...HIGH],
};
/** What grows on the shelves of a part, clear of its ways, its water and whatever stands there. */
export function grown(
  part: PartId,
  standing: readonly Row[],
  counts: Partial<Record<Kind, number>>,
): Row[] {
  const rows: Row[] = [];
  for (const [i, [kind, count]] of (Object.entries(counts) as [Kind, number][]).entries()) {
    const lawns = kind === 'sand' ? outlines(part, 'lawn').map(([, corners]) => corners) : [];
    for (const [, area] of outlines(part, kind)) {
      rows.push(
        ...sown(
          {
            area,
            y: LEVEL[kind],
            count,
            seed: 5834 + part.length * 31 + i,
            seeds: SEEDS[kind],
            ways: WAYS[kind],
            half: 1.5,
            avoid: [...KEPT, ...OVER[kind], ...lawns],
          },
          [...standing, ...rows],
        ),
      );
    }
  }
  // Whatever hangs over the edge of its part belongs to the next one, which knows nothing of it.
  return standsIn(part, rows);
}

type Sown = readonly [
  x: number,
  z: number,
  kind: Kind,
  turn: number,
  variant: number,
  scale?: number,
];
const sownRows = (model: string, all: readonly unknown[], dy = 0): Row[] =>
  (all as readonly Sown[]).map(
    ([x, z, kind, turn, variant, scale = 1]): Row => [
      model,
      x,
      round(LEVEL[kind] + dy),
      z,
      turn,
      variant,
      scale,
    ],
  );
/** The tall trees, and the lamps beside the ways. */
export const TREES: readonly Row[] = sownRows('owl-tree', shape.trees);
export const WAY_LAMPS: readonly Row[] = sownRows('owl-lamp', shape.lamps);
