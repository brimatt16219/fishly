import { type Opening, postWall } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import { insideOutline } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import forts from '../fortPretend.json' with { type: 'json' };
import shape from '../simmerdown.json' with { type: 'json' };
import {
  barrier,
  clear,
  edgeWalls,
  line,
  type Outline,
  type Seed,
  sown,
} from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { BROUGHT_UP, KETTLE, LEVEL, SPOTS } from './at.ts';

/** How the parts of Simmerdown are written: its outlines, what stops a player, and what grows. */

export type { Outline, Row };
export type PartId = keyof typeof shape.boxes;
type Kind = 'sand' | 'lawn' | 'garden' | 'upper' | 'top' | 'knoll';
type Box = PlacePart['box'];

export const boxOf = (part: PartId): Box => shape.boxes[part] as unknown as Box;
const outlines = (part: PartId, kind: Kind): [string, Outline][] =>
  Object.entries(shape.parts[part][kind] as Record<string, number[][]>).map(([name, corners]) => [
    `${part}-${name}`,
    line(corners),
  ]);
const EDGE = {
  garden: line(shape.edges.garden),
  upper: line(shape.edges.upper),
  top: line(shape.edges.top),
  knoll: line(shape.edges.knoll),
} as const;
const moved = (corners: Outline, { x, z }: { x: number; z: number }): Corner[] =>
  corners.map(([cx, cz]) => [cx + x, cz + z]);
const TERRACE = moved(line(shape.terrace), SPOTS.knoll);
const RIM = line(shape.kettle.rim);

/** All of its land: each shelf lies on the one below, with an outline of its own for whoever paints a map. */
export const landOf = (part: PartId): PlacePart['land'] => ({
  ...Object.fromEntries(
    (['sand', 'lawn', 'garden', 'upper', 'top', 'knoll'] as const).flatMap((kind) =>
      outlines(part, kind),
    ),
  ),
  ...(part === 'forts' && {
    ring: moved(line(forts.land), SPOTS.forts),
  }),
});

const within = ([minX, minZ, maxX, maxZ]: Box, x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;
/** Of all that is written, what stands in a part. */
export const standsIn = (part: PartId, rows: readonly Row[]): Row[] =>
  rows.filter(([, x, , z]) => within(boxOf(part), x, z));

/** Its raised ground, the highest first: nobody casts up onto one from below. */
export function terracesOf(part: PartId): PlacePart['terraces'] {
  const shelves = (kind: Kind, y: number) =>
    outlines(part, kind).map(([, outline]) => ({ y, outline }));
  return [
    ...(part === 'kettle' ? [{ y: KETTLE.ledge, outline: RIM }] : []),
    ...shelves('top', LEVEL.top),
    ...(part === 'knoll' ? [{ y: LEVEL.knoll + 0.7, outline: TERRACE }] : []),
    ...shelves('knoll', LEVEL.knoll),
    ...shelves('upper', LEVEL.upper),
    ...shelves('garden', LEVEL.garden),
    ...shelves('lawn', LEVEL.lawn),
  ];
}

// --- What stops a player -------------------------------------------------------------

/** Its stairs: nine or more steps down from the edge of a shelf (`simmer-stair`). */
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
  return ['simmer-stair', x, LEVEL[stair.foot as Kind], z, stair.turn];
});
const opening = (stair: Stair): Opening => {
  const [x = 0, z = 0] = stair.at;
  const [ux] = wayOf(stair);
  return ux ? { x, z, width: 2.4, depth: HALF * 2 } : { x, z, width: HALF * 2, depth: 2.4 };
};
const stairWalls = (stair: Stair): Corner[][] => {
  const [x = 0, z = 0] = stair.at;
  const [ux, uz] = wayOf(stair);
  return [-HALF, HALF].map((side) => [
    [x + uz * side - ux * 1.2, z - ux * side - uz * 1.2],
    [x + uz * side + ux * RUN, z - ux * side + uz * RUN],
  ]);
};

/** The runs of an outline that lie where `keeps` says, cut into short lengths first. */
export function runs(
  walls: readonly Corner[][],
  keeps: (x: number, z: number) => boolean,
): Corner[][] {
  const kept: Corner[][] = [];
  for (const wall of walls) {
    let run: Corner[] = [];
    const end = () => {
      if (run.length > 1) kept.push(run);
      run = [];
    };
    wall.slice(1).forEach((to, i) => {
      const from = wall[i] ?? to;
      const count = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.5));
      for (let k = 0; k < count; k++) {
        const at = (n: number): Corner => [
          from[0] + ((to[0] - from[0]) * n) / count,
          from[1] + ((to[1] - from[1]) * n) / count,
        ];
        const [mx, mz] = at(k + 0.5);
        if (!keeps(mx, mz)) {
          end();
          continue;
        }
        if (run.length === 0) run.push(at(k));
        run.push(at(k + 1));
      }
    });
    end();
  }
  // Only the corners that turn: a straight run needs no more than its two ends.
  return kept.map((run) =>
    run.filter((corner, i) => {
      const [before, after] = [run[i - 1], run[i + 1]];
      if (!before || !after) return true;
      const turn =
        (corner[0] - before[0]) * (after[1] - corner[1]) -
        (corner[1] - before[1]) * (after[0] - corner[0]);
      return Math.abs(turn) > 1e-4;
    }),
  );
}

const { x: KX, z: KZ } = SPOTS.kettle;
const fromKettle = (x: number, z: number): number => Math.hypot(x - KX, z - KZ);
/** The way up onto the kettle's ledge from the summit, on two sides: the middle of the foot of each. */
const RIM_STEPS = [
  { x: KX, z: KZ - 10.8, turn: 180 },
  { x: KX - 10.8, z: KZ, turn: -90 },
] as const;
export const RIM_STEP_ROWS: readonly Row[] = RIM_STEPS.map(
  ({ x, z, turn }): Row => ['kettle-steps', x, LEVEL.top, z, turn],
);
/** The bed of embers under the belly, where that stands in the court and not in the hill. */
const FIRE = Array.from({ length: 34 }, (_, i): Corner => {
  const angle = ((-34 + (i / 33) * 198) * Math.PI) / 180;
  return [KX + 12.7 * Math.cos(angle), KZ + 12.7 * Math.sin(angle)];
});

const BATHS = shape.baths;
export type Bath = keyof typeof BATHS;
export const bathAt = (bath: Bath): Outline => line(BATHS[bath]);
const RIVER = line(shape.river.outline);
export const KETTLE_WATER: Outline = line(shape.kettle.pool);

/** Every wall of the island; a part takes those that run through it. */
const WALLS: readonly Corner[][] = [
  // The shelves, but where a higher one stands over their edge, or the kettle does.
  ...runs(edgeWalls(EDGE.garden, STAIRS.map(opening)), (x, z) => !insideOutline(EDGE.knoll, x, z)),
  ...runs(edgeWalls(EDGE.upper, STAIRS.map(opening)), (x, z) => fromKettle(x, z) > 10.9),
  ...runs(edgeWalls(EDGE.top, STAIRS.map(opening)), (x, z) => fromKettle(x, z) > 10.9),
  ...edgeWalls(EDGE.knoll, STAIRS.map(opening)),
  ...STAIRS.flatMap(stairWalls),
  // The kettle: its ledge with two ways up, its water, its fire, and the lug that one could walk into.
  ...edgeWalls(RIM, [
    { x: KX, z: KZ - 10.8, width: 2.3, depth: 1.6 },
    { x: KX - 10.8, z: KZ, width: 1.6, depth: 2.3 },
  ]),
  ...RIM_STEPS.flatMap(({ x, z, turn }) =>
    stairWalls({ at: [x, z], turn, foot: 'top' }).map((side) =>
      side.map(([sx, sz]): Corner => {
        // The same sides as a flight has, drawn in to these: 2.3 wide and 1.8 long.
        const [dx, dz] = [sx - x, sz - z];
        return turn === 180
          ? [x + (dx * 1.15) / HALF, z + Math.max(-1.8, dz)]
          : [x + Math.max(-1.8, dx), z + (dz * 1.15) / HALF];
      }),
    ),
  ),
  ...edgeWalls(KETTLE_WATER, []),
  ...barrier(FIRE),
  postWall(KX - 11.9, KZ + 3.4, 0.1),
  ...edgeWalls(RIVER, []),
  ...(['plum', 'stone', 'high', 'house', 'staff'] as const).flatMap((bath) =>
    edgeWalls(bathAt(bath), []),
  ),
  // The strait between the forts, which is shot over and not swum in.
  ...barrier(moved(line(forts.land).slice(8, 19), SPOTS.forts)),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** An outline cut to a part, which is a box: one side after another. */
export function cut(corners: Outline, [minX, minZ, maxX, maxZ]: Box): Corner[] {
  const sides: readonly ((corner: Corner) => number)[] = [
    ([x]) => x - minX,
    ([x]) => maxX - x,
    ([, z]) => z - minZ,
    ([, z]) => maxZ - z,
  ];
  return sides.reduce<Corner[]>(
    (left, side) =>
      left.flatMap((to, i) => {
        const from = left.at(i - 1) ?? to;
        const [a, b] = [side(from), side(to)];
        const t = a / (a - b);
        const cross: Corner = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        if (a >= 0 !== b >= 0) return b >= 0 ? [cross, to] : [cross];
        return b >= 0 ? [to] : [];
      }),
    [...corners],
  );
}
/** The warm river, as far as it runs through a part. */
export function riverIn(part: PartId): NonNullable<PlacePart['pools']> {
  const outline = cut(RIVER, boxOf(part));
  if (outline.length < 3) return [];
  const y = LEVEL.garden + BROUGHT_UP;
  return [{ habitat: 'the-trickle', y, outline, flow: line(shape.river.course) }];
}

// --- What grows ------------------------------------------------------------------------

const lines = (ways: Readonly<Record<string, number[][]>>): Outline[] =>
  Object.values(ways).map(line);
const WAYS: Readonly<Record<Kind, readonly Outline[]>> = {
  sand: lines(shape.ways),
  lawn: lines(shape.ways),
  garden: lines(shape.gardenWays),
  upper: lines(shape.upperWays),
  top: lines(shape.topWays),
  knoll: lines(shape.knollWays),
};
/** The middles of all of them, for the maps. */
export const ROADS: readonly (readonly Corner[])[] = [
  ...WAYS.lawn,
  ...WAYS.garden,
  ...WAYS.upper,
  ...WAYS.top,
  ...WAYS.knoll,
];
/** What lies over each shelf, where nothing of it is seen. */
const OVER: Readonly<Record<Kind, readonly Outline[]>> = {
  sand: [],
  lawn: [EDGE.garden, EDGE.knoll],
  garden: [EDGE.upper, EDGE.knoll],
  upper: [EDGE.top],
  top: [],
  knoll: [TERRACE],
};
const round = ({ x, z }: { x: number; z: number }, reach: number): Outline => clear(x, z, reach);
export const wide = (corners: Outline, by: number): Outline => {
  const [mx, mz] = [0, 1].map(
    (k) => corners.reduce((sum, corner) => sum + (corner[k] ?? 0), 0) / corners.length,
  );
  return corners.map(([x, z]): Corner => {
    const [dx, dz] = [x - (mx ?? 0), z - (mz ?? 0)];
    const far = Math.hypot(dx, dz) || 1;
    return [x + (dx / far) * by, z + (dz / far) * by];
  });
};
const STAIR_ROOM: readonly Outline[] = STAIRS.map((stair) => {
  const [x = 0, z = 0] = stair.at;
  const [ux, uz] = wayOf(stair);
  return clear(x + ux * 2.6, z + uz * 2.6, ux ? 4.6 : 3.2, uz ? 4.6 : 3.2);
});
const KEPT: readonly Outline[] = [
  round(SPOTS.kettle, 14),
  RIVER,
  ...line(shape.river.course).map(([x, z]) => clear(x, z, 3.8)),
  ...Object.values(BATHS).map((bath) => wide(line(bath), 1.6)),
  ...STAIR_ROOM,
  clear(SPOTS.forts.x, SPOTS.forts.z - 2, 17.6, 17.4),
];

const TREES: readonly Seed[] = [0, 1, 2, 3].map((variant) => ({
  model: 'simmer-maple',
  variant,
  room: variant === 1 ? 2.8 : 2.3,
  often: 2,
}));
const LOW: readonly Seed[] = [
  { model: 'simmer-fern', variant: 0, room: 0.8, often: 7 },
  { model: 'simmer-fern', variant: 1, room: 0.7, often: 5 },
  { model: 'simmer-fern', variant: 2, room: 0.6, often: 5 },
  { model: 'simmer-stones', variant: 1, room: 1, often: 2 },
];
const HARD: readonly Seed[] = [
  { model: 'simmer-stones', variant: 0, room: 1.5, often: 1 },
  { model: 'simmer-stones', variant: 2, room: 1.4, often: 1 },
];
const CANES: readonly Seed[] = [0, 1, 2].map((variant) => ({
  model: 'simmer-bamboo',
  variant,
  room: 1.7,
  often: 3 - variant,
}));
const SEEDS: Readonly<Record<Kind, readonly Seed[]>> = {
  sand: [
    ...HARD,
    { model: 'simmer-stones', variant: 1, room: 1, often: 3 },
    { model: 'shells', variant: 0, room: 0.6, often: 2 },
    { model: 'shells', variant: 1, room: 0.6, often: 2 },
    { model: 'driftwood', variant: 1, room: 1.3, often: 1 },
  ],
  lawn: [...TREES, ...LOW, ...CANES, ...HARD],
  garden: [...TREES, ...TREES, ...LOW, ...HARD],
  upper: [...TREES, ...LOW, ...CANES, ...HARD],
  top: [...HARD, ...HARD, ...LOW],
  knoll: [...TREES, ...LOW, ...LOW],
};
/** What grows on the shelves of a part, clear of its ways, its water and whatever stands there. */
export function grown(
  part: PartId,
  standing: readonly Row[],
  counts: Partial<Record<Kind, number>>,
  avoid: readonly Outline[] = [],
): Row[] {
  const rows: Row[] = [];
  const kinds = Object.entries(counts) as [Kind, number][];
  for (const [i, [kind, count]] of kinds.entries()) {
    const lawns = kind === 'sand' ? outlines(part, 'lawn').map(([, corners]) => corners) : [];
    for (const [, area] of outlines(part, kind)) {
      rows.push(
        ...sown(
          {
            ...{
              area,
              y: LEVEL[kind],
              count,
              seed: 5133 + part.length * 31 + i,
              seeds: SEEDS[kind],
            },
            ways: WAYS[kind],
            half: 1.7,
            avoid: [...KEPT, ...OVER[kind], ...lawns, ...avoid],
          },
          [...standing, ...rows],
        ),
      );
    }
  }
  // Whatever hangs over the edge of its part belongs to the next one, which knows nothing of it.
  return standsIn(part, rows);
}
