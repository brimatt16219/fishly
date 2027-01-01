import type { InsideRoom, RoomShape } from '../insideTypes.ts';
import { edgeWalls, type Opening } from '../maps/edges.ts';
import { insideOutline, type Row } from '../maps/rows.ts';
import { runs } from '../places/simmerdown/shape.ts';
import { sideWalls } from '../places/swelter/shape.ts';
import type { Corner } from '../types.ts';

/**
 * How the caverns under Glowering are put together (task 5.143). Their outlines are drawn in
 * `tools/models/shape_glowering_caves.py`: ledges over ledges, stairs between them, water with
 * bridges over it, and holes that one looks down. This makes of them what stops a player, and the
 * rows of the stairs and bridges.
 */
interface Flight {
  x: number;
  z: number;
  from: number;
  to: number;
  turn: number;
  half: number;
  long: number;
}
interface Span {
  from: readonly number[];
  to: readonly number[];
  half: number;
  y: number;
}
/** A way on to another cave: the middle of its opening, and which way one looks who comes out of it. */
export interface Mouth {
  x: number;
  z: number;
  turn: number;
  /** The light that it lets in, which is that of the cave behind it. */
  family: string;
  wide: number;
}
/** A cave as its file has it, beside what every room has. */
export interface CaveShape extends RoomShape {
  stairs: readonly Flight[];
  bridges: readonly Span[];
  holes: Readonly<Record<string, readonly Corner[]>>;
  mouths: readonly Mouth[];
  ways: readonly (readonly Corner[])[];
  /** The same waters as `pools`, but the shore of each apart from the isles in it. */
  lakes?: Readonly<
    Record<string, { shore: readonly Corner[]; isles: readonly (readonly Corner[])[] }>
  >;
  /** Where the cart runs, and where the raft goes. */
  rails?: Readonly<Record<string, readonly Corner[]>>;
  raft?: readonly Corner[];
}

const sinOf = (turn: number): number => Math.round(Math.sin((turn * Math.PI) / 180));
const cosOf = (turn: number): number => Math.round(Math.cos((turn * Math.PI) / 180));
const waysX = ({ turn }: Flight): boolean => sinOf(turn) !== 0;
const flightOf = (one: Flight): Opening => ({
  x: one.x + (sinOf(one.turn) * one.long) / 2,
  z: one.z + (cosOf(one.turn) * one.long) / 2,
  width: waysX(one) ? one.long : one.half * 2,
  depth: waysX(one) ? one.half * 2 : one.long,
});
const headOf = (one: Flight): Opening => ({
  x: one.x,
  z: one.z,
  width: waysX(one) ? 3.4 : one.half * 2,
  depth: waysX(one) ? one.half * 2 : 3.4,
});
const alongX = ({ from, to }: Span): boolean =>
  Math.abs((to[0] ?? 0) - (from[0] ?? 0)) > Math.abs((to[1] ?? 0) - (from[1] ?? 0));
/** What a bridge covers, a little over both of its ends. */
const spanOf = (one: Span, past = 0.8): Opening => {
  const { from, to, half } = one;
  const [ax = 0, az = 0] = from;
  const [bx = 0, bz = 0] = to;
  const long = Math.hypot(bx - ax, bz - az) + past;
  return {
    x: (ax + bx) / 2,
    z: (az + bz) / 2,
    width: alongX(one) ? long : half * 2,
    depth: alongX(one) ? half * 2 : long,
  };
};

/** What stops a player in a cave, beside its shell. */
export function caveWalls(shape: CaveShape): Corner[][] {
  const raised = Object.values(shape.raised ?? {});
  const ends = [...shape.stairs.map(headOf), ...shape.bridges.map((one) => spanOf(one, 3))];
  const waters: (readonly Corner[])[] = shape.lakes
    ? Object.values(shape.lakes).flatMap(({ shore, isles }) => [shore, ...isles])
    : Object.values(shape.pools ?? {}).map(({ outline }) => outline);
  return [
    ...raised.flatMap(({ outline }, i) =>
      runs(
        edgeWalls(outline, ends),
        (x, z) => !raised.slice(0, i).some((higher) => insideOutline(higher.outline, x, z)),
      ),
    ),
    ...shape.stairs.flatMap((one) => sideWalls(flightOf(one), waysX(one) ? 'x' : 'z')),
    ...shape.bridges.flatMap((one) => sideWalls(spanOf(one, 0), alongX(one) ? 'x' : 'z')),
    ...waters.flatMap((outline) =>
      edgeWalls(
        outline,
        shape.bridges.map((one) => spanOf(one, 3)),
      ),
    ),
    ...Object.values(shape.holes).flatMap((outline) =>
      edgeWalls(
        outline,
        shape.bridges.map((one) => spanOf(one, 3)),
      ),
    ),
  ];
}

/** Its stairs and bridges: models of its own, one shape to each. */
export const caveWalkways = (id: string, shape: CaveShape): Row[] => [
  ...shape.stairs.map((one, i): Row => [`${id}-stair`, one.x, one.to, one.z, one.turn, i]),
  ...shape.bridges.map((one, i): Row => {
    const { x, z } = spanOf(one);
    return [`${id}-bridge`, x, one.y, z, alongX(one) ? 90 : 0, i];
  }),
];

/** What one walks under between two feet that stand this far off the middle of the way, along its x. */
const OVER_A_WAY: Readonly<Record<string, number>> = { 'cave-arch': 3.6, 'glow-cross': 3.7 };
/** The feet of those: a box round each, as the model itself says that nothing of it is in the way. */
const feetOf = ([model, x, , z, turn = 0]: Row): Corner[][] => {
  const off = OVER_A_WAY[model];
  if (off === undefined) return [];
  const [ux, uz] = [Math.cos((turn * Math.PI) / 180), -Math.sin((turn * Math.PI) / 180)];
  return [-off, off].map((side) => {
    const [fx, fz] = [x + ux * side, z + uz * side];
    const corner = (a: number, b: number): Corner => [
      Math.round((fx + a) * 100) / 100,
      Math.round((fz + b) * 100) / 100,
    ];
    return [
      corner(-0.7, -0.7),
      corner(0.7, -0.7),
      corner(0.7, 0.7),
      corner(-0.7, 0.7),
      corner(-0.7, -0.7),
    ];
  });
};

/** How high the ground of a cave is at a spot, for what stands there. */
export const caveHeight = (shape: CaveShape, x: number, z: number): number =>
  Object.values(shape.raised ?? {}).find(({ outline }) => insideOutline(outline, x, z))?.y ??
  shape.floor;

/** A row that stands on the ground of a cave. */
export const standing =
  (shape: CaveShape) =>
  (model: string, x: number, z: number, turn = 0, variant = 0, size = 1): Row => [
    model,
    x,
    caveHeight(shape, x, z),
    z,
    turn,
    variant,
    size,
  ];

/** A cave as a room: `more` is how it looks, its water and what stands in it. */
export function cave(
  id: string,
  shape: CaveShape,
  more: Omit<InsideRoom, 'id' | 'shape'>,
): InsideRoom {
  return {
    ...more,
    id,
    shape,
    walkways: [...caveWalkways(id, shape), ...(more.walkways ?? [])],
    walls: [...caveWalls(shape), ...more.things.flatMap(feetOf), ...(more.walls ?? [])],
  };
}
