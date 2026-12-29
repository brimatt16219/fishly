import type { AquariumRules, FloorRect, FurnitureKind, HallRoom, Tank } from '@fishly/content';
import type { SeatSpot } from './people.ts';
import { BODY } from './walk.ts';

/**
 * Where furniture may stand in an aquarium hall. The page asks as a piece is
 * moved about, to show whether it can be set down there, and the room asks
 * before it is. Everything here is in the hall's own metres, on a net of spots,
 * with the sines of an eighth turn written out, so that both say the same.
 */

/** Where a piece stands. `turn` counts eighths of a circle, from 0 to 7. */
export interface PieceSpot {
  x: number;
  z: number;
  turn: number;
}

/** A piece of furniture somebody owns. Without a spot it is put away. */
export interface PieceView {
  id: string;
  kind: string;
  /** Its place in the list of paints. */
  paint: number;
  /** The fish on it, for one that holds one: its owner's heaviest of the species when it was hung up. */
  fish?: { id: string; grams: number };
  at?: PieceSpot;
}

export type PlacedPiece = PieceView & { at: PieceSpot };

/**
 * Why a piece cannot stand somewhere. `outside`: not within one room. `way`: too near a
 * door, the mat or the keeper. `taken`: something is there. `stood`: somebody is. `shuts`:
 * it would close the way to a door or a tank, or somebody in. `many`: the room is full.
 */
export type SpotProblem = 'outside' | 'way' | 'taken' | 'stood' | 'shuts' | 'many';

export const TURNS = 8;
const EIGHTH = Math.PI / 4;
const HALF = Math.SQRT1_2;
const COS = [1, HALF, 0, -HALF, -1, -HALF, 0, HALF] as const;
const SIN = [0, HALF, 1, HALF, 0, -HALF, -1, -HALF] as const;

export const pieceTurn = (turn: number): number => turn * EIGHTH;

/** How far a tank's frame stands out past its water. The same as in `hall.ts`, which imports from here. */
const RIM = 0.25;
/** Things closer than this do not touch: a hand's breadth would only look like a mistake. */
const TOUCH = 0.02;
/** How near one has to come to a tank's frame, the keeper and the guest book. */
const NEAR_TANK = 0.6;
const NEAR_THING = 1.3;
/** The squares on which a way is looked for, and how far off the nearest of them somebody may stand. */
const SQUARE = 0.25;
const BESIDE = 0.4;

/** A box on the floor: its middle, half its size and which way it is turned. */
interface Foot {
  x: number;
  z: number;
  across: number;
  deep: number;
  cos: number;
  sin: number;
}

const footOf = (kind: FurnitureKind, { x, z, turn }: PieceSpot): Foot => ({
  x,
  z,
  across: kind.size[0] / 2,
  deep: kind.size[1] / 2,
  cos: COS[turn] ?? 1,
  sin: SIN[turn] ?? 0,
});

const footOfRect = ([x0, z0, x1, z1]: FloorRect, x = 0, z = 0, turn = 0): Foot => {
  const quarter = ((Math.round(turn / 45) % TURNS) + TURNS) % TURNS;
  const [cos, sin] = [COS[quarter] ?? 1, SIN[quarter] ?? 0];
  const [midX, midZ] = [(x0 + x1) / 2, (z0 + z1) / 2];
  return {
    x: x + midX * cos + midZ * sin,
    z: z + midZ * cos - midX * sin,
    across: (x1 - x0) / 2,
    deep: (z1 - z0) / 2,
    cos,
    sin,
  };
};

const grown = ([x0, z0, x1, z1]: FloorRect, by: number): FloorRect => [
  x0 - by,
  z0 - by,
  x1 + by,
  z1 + by,
];

/** How far a box reaches along the hall's own two axes. */
const reachOf = ({ across, deep, cos, sin }: Foot): [x: number, z: number] => [
  Math.abs(across * cos) + Math.abs(deep * sin),
  Math.abs(across * sin) + Math.abs(deep * cos),
];

/** Whether two boxes overlap: they do unless one of their four sides has all of the other beyond it. */
function overlap(a: Foot, b: Foot): boolean {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  for (const { cos, sin } of [a, b]) {
    // The two directions of a box turned so: its own across, and its own deep.
    for (const [ux, uz] of [
      [cos, -sin],
      [sin, cos],
    ] as const) {
      const far = (one: Foot): number =>
        one.across * Math.abs(ux * one.cos - uz * one.sin) +
        one.deep * Math.abs(ux * one.sin + uz * one.cos);
      if (Math.abs(dx * ux + dz * uz) >= far(a) + far(b) - TOUCH) return false;
    }
  }
  return true;
}

/** Whether a spot is within a box grown by so much on every side. */
function within({ x, z, across, deep, cos, sin }: Foot, px: number, pz: number, by = 0): boolean {
  const dx = px - x;
  const dz = pz - z;
  return Math.abs(dx * cos - dz * sin) <= across + by && Math.abs(dx * sin + dz * cos) <= deep + by;
}

const tankFoot = ({ x, z, size }: Tank): Foot =>
  footOfRect([-size[0] / 2 - RIM, -size[1] / 2 - RIM, size[0] / 2 + RIM, size[1] / 2 + RIM], x, z);

/** The doorways of a room, those that are still shut too: one day they open. */
const doorways = (rules: AquariumRules, room: HallRoom): FloorRect[] =>
  rules.rooms.flatMap(({ id, from }) =>
    from && (id === room.id || from.room === room.id) ? [from.doorway] : [],
  );

/** What stands in a room for good: its tanks, whether bought or not, the keeper and what came with the hall. */
function fixedIn(rules: AquariumRules, room: HallRoom): Foot[] {
  const isFirst = room.id === rules.rooms[0]?.id;
  return [
    ...rules.tanks.filter((tank) => tank.room === room.id).map(tankFoot),
    ...rules.furniture.flatMap(({ foot, room: where, x, z, turn }) =>
      foot && where === room.id ? [footOfRect(foot, x, z, turn)] : [],
    ),
    ...(isFirst ? [footOfRect([-0.35, -0.35, 0.35, 0.35], rules.keeper.x, rules.keeper.z)] : []),
  ];
}

/** Floor that stays empty: before the doors, round the mat and before the keeper. */
function waysIn(rules: AquariumRules, room: HallRoom): FloorRect[] {
  const { clear } = rules.pieces;
  const round = ({ x, z }: { x: number; z: number }, by: number): FloorRect => [
    x - by,
    z - by,
    x + by,
    z + by,
  ];
  return [
    ...doorways(rules, room).map((door) => grown(door, clear.door)),
    ...(room.id === rules.rooms[0]?.id
      ? [round(rules.entrance, clear.mat), round(rules.keeper, clear.keeper)]
      : []),
  ];
}

export const kindOfPiece = (rules: AquariumRules, id: string): FurnitureKind | undefined =>
  rules.pieces.kinds.find((kind) => kind.id === id);

/** The room whose floor a spot is on, among all there are. */
export const pieceRoom = (
  rules: AquariumRules,
  { x, z }: { x: number; z: number },
): HallRoom | undefined =>
  rules.rooms.find(({ floor: [x0, z0, x1, z1] }) => x > x0 && x < x1 && z > z0 && z < z1);

/** What shares no floor with each other: rugs, whatever stands, and what hangs on the walls. */
const layerOf = ({ flat, wall }: FurnitureKind): number => (wall ? 2 : flat ? 1 : 0);

/** Against each wall of a room, a spot as near as can be to another: the wall behind it first. */
function onWalls({ floor: [x0, z0, x1, z1] }: HallRoom, { size }: FurnitureKind, at: PieceSpot) {
  const off = size[1] / 2;
  return [
    { ...at, z: z0 + off, turn: 0 },
    { ...at, x: x0 + off, turn: 2 },
    { ...at, z: z1 - off, turn: 4 },
    { ...at, x: x1 - off, turn: 6 },
  ];
}

/** The nearest spot of the net, held within a room. What hangs goes to the nearest wall, and faces away from it. */
export function snapPiece(
  rules: AquariumRules,
  room: HallRoom,
  kind: FurnitureKind,
  to: PieceSpot,
): PieceSpot {
  const away = (one: PieceSpot): number => Math.abs(one.x - to.x) + Math.abs(one.z - to.z);
  const at = kind.wall
    ? onWalls(room, kind, to).reduce((best, one) => (away(one) < away(best) ? one : best))
    : to;
  const { step } = rules.pieces;
  const [x0, z0, x1, z1] = room.floor;
  const [halfX, halfZ] = reachOf(footOf(kind, { ...at, x: 0, z: 0 }));
  const held = (value: number, low: number, high: number): number =>
    Math.min(
      Math.floor(high / step + 1e-6) * step,
      Math.max(Math.ceil(low / step - 1e-6) * step, Math.round(value / step) * step),
    );
  return {
    x: held(at.x, x0 + halfX, x1 - halfX),
    z: held(at.z, z0 + halfZ, z1 - halfZ),
    turn: at.turn,
  };
}

/** Whether a spot is one of the net at all. */
export const onNet = ({ step }: AquariumRules['pieces'], { x, z, turn }: PieceSpot): boolean =>
  Number.isInteger(x / step) &&
  Number.isInteger(z / step) &&
  Number.isInteger(turn) &&
  turn >= 0 &&
  turn < TURNS;

/**
 * Why a piece cannot stand at a spot, or nothing if it can. `open` are the
 * rooms its owner has, `others` whatever else stands in the hall and `people`
 * everybody in it, in the hall's own metres.
 */
export function whyNotThere(
  rules: AquariumRules,
  open: readonly HallRoom[],
  others: readonly PlacedPiece[],
  kind: FurnitureKind,
  at: PieceSpot,
  people: readonly { x: number; z: number }[],
): SpotProblem | undefined {
  const room = onNet(rules.pieces, at) ? pieceRoom(rules, at) : undefined;
  if (!room || !open.some(({ id }) => id === room.id)) return 'outside';
  const foot = footOf(kind, at);
  const [x0, z0, x1, z1] = room.floor;
  const [halfX, halfZ] = reachOf(foot);
  const spare = 1e-6;
  if (
    at.x - halfX < x0 - spare ||
    at.x + halfX > x1 + spare ||
    at.z - halfZ < z0 - spare ||
    at.z + halfZ > z1 + spare
  ) {
    return 'outside';
  }
  const here = others.flatMap((piece) => {
    const known = kindOfPiece(rules, piece.kind);
    if (!known || pieceRoom(rules, piece.at)?.id !== room.id) return [];
    return [{ kind: known, foot: footOf(known, piece.at) }];
  });
  if (here.length >= rules.pieces.perRoom) return 'many';
  // What lies flat shares the floor with everything but what else lies flat.
  const isSame = (one: FurnitureKind): boolean => layerOf(one) === layerOf(kind);
  if (here.some((one) => isSame(one.kind) && overlap(one.foot, foot))) return 'taken';
  if (kind.wall) return whyNotHung(rules, room, kind, at, foot);
  const fixed = fixedIn(rules, room);
  if (kind.flat) return undefined;
  if (waysIn(rules, room).some((way) => overlap(footOfRect(way), foot))) return 'way';
  if (fixed.some((one) => overlap(one, foot))) return 'taken';
  const inRoom = people.filter(({ x, z }) => x > x0 && x < x1 && z > z0 && z < z1);
  if (inRoom.some(({ x, z }) => within(foot, x, z, BODY))) return 'stood';
  const stands = here.filter((one) => layerOf(one.kind) === 0).map((one) => one.foot);
  return leavesWays(rules, room, [...fixed, ...stands, foot], inRoom) ? undefined : 'shuts';
}

/** The way out is a pair of doors about the mat's middle, so wide to each side. */
const WAY_OUT = 1.5;
/** What hangs keeps this far from the frame of a doorway. */
const FRAME = 0.4;

/** Why something cannot hang where it would: its back has to be to a wall, and not to a door. */
function whyNotHung(
  rules: AquariumRules,
  room: HallRoom,
  kind: FurnitureKind,
  at: PieceSpot,
  foot: Foot,
): SpotProblem | undefined {
  const isOn = onWalls(room, kind, at).some(
    ({ x, z, turn }) => x === at.x && z === at.z && turn === at.turn,
  );
  if (!isOn) return 'outside';
  const [, , , z1] = room.floor;
  const { x } = rules.entrance;
  const out: FloorRect[] =
    room.id === rules.rooms[0]?.id ? [[x - WAY_OUT, z1 - 1, x + WAY_OUT, z1 + 1]] : [];
  const doors = [...doorways(rules, room).map((door) => grown(door, FRAME)), ...out];
  return doors.some((door) => overlap(footOfRect(door), foot)) ? 'way' : undefined;
}

/** Whether everything in a room can still be walked to from its door, and everybody can walk out. */
function leavesWays(
  rules: AquariumRules,
  room: HallRoom,
  feet: readonly Foot[],
  people: readonly { x: number; z: number }[],
): boolean {
  const [x0, z0, x1, z1] = room.floor;
  const wide = Math.round((x1 - x0) / SQUARE) + 1;
  const long = Math.round((z1 - z0) / SQUARE) + 1;
  // 0: free, 1: something is there, 2: walked to.
  const floor = new Uint8Array(wide * long);
  const atX = (i: number): number => x0 + i * SQUARE;
  const atZ = (j: number): number => z0 + j * SQUARE;
  for (const foot of feet) {
    const [halfX, halfZ] = reachOf(foot);
    const from = (middle: number, half: number, low: number): number =>
      Math.max(0, Math.floor((middle - half - BODY - low) / SQUARE));
    const to = (middle: number, half: number, low: number, most: number): number =>
      Math.min(most - 1, Math.ceil((middle + half + BODY - low) / SQUARE));
    for (let i = from(foot.x, halfX, x0); i <= to(foot.x, halfX, x0, wide); i++) {
      for (let j = from(foot.z, halfZ, z0); j <= to(foot.z, halfZ, z0, long); j++) {
        if (within(foot, atX(i), atZ(j), BODY)) floor[j * wide + i] = 1;
      }
    }
  }
  // Along the walls nobody's middle comes nearer than half a body.
  for (let i = 0; i < wide; i++) floor[i] = floor[(long - 1) * wide + i] = 1;
  for (let j = 0; j < long; j++) floor[j * wide] = floor[j * wide + wide - 1] = 1;

  const doors = doorways(rules, room).map(([a, b, c, d]) => ({
    x: Math.min(x1 - 0.5, Math.max(x0 + 0.5, (a + c) / 2)),
    z: Math.min(z1 - 0.5, Math.max(z0 + 0.5, (b + d) / 2)),
  }));
  const isFirst = room.id === rules.rooms[0]?.id;
  const [start, ...rest] = isFirst ? [rules.entrance, ...doors] : doors;
  if (!start) return true;
  const first = Math.round((start.z - z0) / SQUARE) * wide + Math.round((start.x - x0) / SQUARE);
  const next = [first];
  floor[first] = 2;
  for (let square = next.pop(); square !== undefined; square = next.pop()) {
    // The edge is never free, so none of these runs over it.
    for (const beside of [square - 1, square + 1, square - wide, square + wide]) {
      if (floor[beside] !== 0) continue;
      floor[beside] = 2;
      next.push(beside);
    }
  }
  /** Whether a square that is walked to lies within so far of a spot, counted by `far`. */
  const comes = (
    middle: { x: number; z: number },
    halfX: number,
    halfZ: number,
    reach: number,
  ): boolean => {
    for (let j = 0; j < long; j++) {
      const dz = Math.max(0, Math.abs(atZ(j) - middle.z) - halfZ);
      if (dz > reach) continue;
      for (let i = 0; i < wide; i++) {
        if (floor[j * wide + i] !== 2) continue;
        const dx = Math.max(0, Math.abs(atX(i) - middle.x) - halfX);
        if (dx * dx + dz * dz <= reach * reach) return true;
      }
    }
    return false;
  };
  return (
    rest.every((door) => comes(door, 0, 0, BESIDE)) &&
    rules.tanks
      .filter((tank) => tank.room === room.id)
      .every((tank) => comes(tank, tank.size[0] / 2 + RIM, tank.size[1] / 2 + RIM, NEAR_TANK)) &&
    (!isFirst ||
      [rules.keeper, rules.guestBook].every((thing) => comes(thing, 0, 0, NEAR_THING))) &&
    people.every((one) => comes(one, 0, 0, BESIDE))
  );
}

/** The seats on the furniture that is set out, as those of the benches. `hall` is where the hall stands in the sea. */
export function pieceSeats(
  rules: AquariumRules,
  pieces: readonly PlacedPiece[],
  hall: { x: number; z: number },
): SeatSpot[] {
  return pieces.flatMap(({ id, kind, at }) => {
    const [cos, sin] = [COS[at.turn] ?? 1, SIN[at.turn] ?? 0];
    return (kindOfPiece(rules, kind)?.seats ?? []).map((seat, place) => ({
      id: `${seatsOfPiece(id)}${place}`,
      x: hall.x + at.x + seat.x * cos + seat.z * sin,
      y: seat.y,
      z: hall.z + at.z + seat.z * cos - seat.x * sin,
      facing: pieceTurn(at.turn),
    }));
  });
}

/** How the ids of all the seats of a piece begin. */
export const seatsOfPiece = (id: string): string => `piece-${id}-`;

/** How far from a wardrobe at home one may change at it, in metres. */
export const DRESSES_WITHIN = 1.1;

/** The wardrobe that somebody stands at in a hall, given from the hall's own middle. */
export const dresserNear = (
  rules: AquariumRules,
  pieces: readonly PlacedPiece[],
  at: { x: number; z: number },
  within = DRESSES_WITHIN,
): { id: string; name: string } | undefined =>
  pieceNear(rules, pieces, at, within, ({ dresses }) => dresses === true);

/** The piece somebody stands beside, the nearest if there are several: by its edge, not its middle. */
export function pieceNear(
  rules: AquariumRules,
  pieces: readonly PlacedPiece[],
  { x, z }: { x: number; z: number },
  within = 0.6,
  is: (kind: FurnitureKind) => boolean = () => true,
): { id: string; name: string } | undefined {
  let best: { id: string; name: string } | undefined;
  let nearest = within;
  for (const { id, kind: kindId, at } of pieces) {
    const kind = kindOfPiece(rules, kindId);
    if (!kind || !is(kind)) continue;
    const [cos, sin] = [COS[at.turn] ?? 1, SIN[at.turn] ?? 0];
    const [dx, dz] = [x - at.x, z - at.z];
    const across = Math.max(0, Math.abs(dx * cos - dz * sin) - kind.size[0] / 2);
    const deep = Math.max(0, Math.abs(dx * sin + dz * cos) - kind.size[1] / 2);
    const away = Math.sqrt(across * across + deep * deep);
    if (away >= nearest) continue;
    nearest = away;
    best = { id, name: kind.name };
  }
  return best;
}
