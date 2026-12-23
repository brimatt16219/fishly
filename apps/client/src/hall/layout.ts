import type { AquariumRules, FloorRect, HallRoom, Tank } from '@fishly/content';
import { openRooms } from '@fishly/shared';
import type { Placement } from '../models/ModelLibrary';
import { createRandom } from '../util/random';

/**
 * Where everything in an aquarium hall is drawn: which walls show, where shut
 * doors hang, and where the things in a tank stand. All of it is measured
 * from the middle of the hall's first room.
 */

export const SIDES = ['back', 'front', 'left', 'right'] as const;
export type Side = (typeof SIDES)[number];

/** Each wall's turn, so that its inner face looks into the room, and which way that is. */
const FACING: Record<Side, { turn: number; x: number; z: number }> = {
  back: { turn: 0, x: 0, z: 1 },
  front: { turn: Math.PI, x: 0, z: -1 },
  left: { turn: Math.PI / 2, x: 1, z: 0 },
  right: { turn: -Math.PI / 2, x: -1, z: 0 },
};
/** A doorway wider than this has the wider pair of doors. */
const WIDE_DOOR = 2.8;
/** A tank's sand lies this far over its stand, in metres. */
export const BED = 0.06;

/**
 * Whether a wall is behind the room for a camera looking from `yaw`. The
 * walls in front of it are left out, so the room can be seen into; those
 * seen edge on hide nothing.
 */
export function wallShows(side: Side, yaw: number): boolean {
  const { x, z } = FACING[side];
  return x * Math.sin(yaw) + z * Math.cos(yaw) > -0.1;
}

/** Where the middle of one of a floor's walls stands, and its turn. */
export function sideOf(
  [x0, z0, x1, z1]: FloorRect,
  side: Side,
): { x: number; z: number; turn: number } {
  const { turn, x, z } = FACING[side];
  const [halfX, halfZ] = [(x1 - x0) / 2, (z1 - z0) / 2];
  return { x: (x0 + x1) / 2 - x * halfX, z: (z0 + z1) / 2 - z * halfZ, turn };
}

/** Where a spot on one of a room's walls is, `along` being its x or z in the hall. */
function onWall(room: HallRoom, side: Side, along: number): { x: number; z: number; turn: number } {
  const [x0, z0, x1, z1] = room.floor;
  const { turn } = FACING[side];
  if (side === 'back') return { x: along, z: z0, turn };
  if (side === 'front') return { x: along, z: z1, turn };
  return { x: side === 'left' ? x0 : x1, z: along, turn };
}

/** One of a room's walls and the shut doors in it. */
export function wallPieces(
  rules: AquariumRules,
  room: HallRoom,
  side: Side,
  open: ReadonlySet<string>,
) {
  const [x0, z0, x1, z1] = room.floor;
  const middle = side === 'back' || side === 'front' ? (x0 + x1) / 2 : (z0 + z1) / 2;
  const pieces: Placement[] = [
    { model: `hall-${room.id}-${side}`, y: 0, ...onWall(room, side, middle) },
  ];
  // The way out is in the first room's front wall.
  if (side === 'front' && !room.from) {
    pieces.push({ model: 'hall-doors', y: 0, ...onWall(room, side, rules.entrance.x) });
  }
  for (const beyond of rules.rooms) {
    if (beyond.from?.room !== room.id || open.has(beyond.id)) continue;
    const [a0, b0, a1, b1] = beyond.from.doorway;
    const x = (a0 + a1) / 2;
    const z = (b0 + b1) / 2;
    const wall: Side =
      Math.abs(z - z0) < 1
        ? 'back'
        : Math.abs(z - z1) < 1
          ? 'front'
          : x < x0 + 1
            ? 'left'
            : 'right';
    if (wall !== side) continue;
    const across = wall === 'back' || wall === 'front';
    pieces.push({
      model: 'hall-doors',
      variant: (across ? a1 - a0 : b1 - b0) > WIDE_DOOR ? 1 : 0,
      y: 0,
      ...onWall(room, wall, across ? x : z),
    });
  }
  return pieces;
}

/** The middle of each doorway still shut that leads out of a room. */
export function shutDoorways(
  rules: AquariumRules,
  room: HallRoom,
  tanks: Iterable<string>,
): { room: HallRoom; x: number; z: number }[] {
  const open = new Set(openRooms(rules, tanks).map(({ id }) => id));
  return rules.rooms.flatMap((beyond) => {
    if (beyond.from?.room !== room.id || open.has(beyond.id)) return [];
    const [x0, z0, x1, z1] = beyond.from.doorway;
    return { room: beyond, x: (x0 + x1) / 2, z: (z0 + z1) / 2 };
  });
}

/** How much of the picture is free beside a tank's panel, or over it on a phone held upright. */
const FREE = { beside: 0.66, above: 0.42 } as const;
/** The nearest the camera comes to a tank. */
const CLOSEST = 3;

/**
 * How many times nearer the camera comes to look into a tank: as near as all
 * of it can be seen beside its panel. `span` is what the picture shows of the
 * world at the usual view, in metres.
 */
export function tankZoom(tank: Tank, span: { width: number; height: number }): number {
  const [width, depth, height] = tank.size;
  const upright = span.height > span.width;
  // Seen cornerwise and from above, with a little room round it.
  const across = (width + depth) * 0.71 + 0.8;
  const tall = (width + depth) * 0.38 + height * 0.85 + 1.2;
  const free = {
    width: span.width * (upright ? 1 : FREE.beside),
    height: span.height * (upright ? FREE.above : 1),
  };
  const times = Math.floor(Math.min(free.width / across, free.height / tall));
  return Math.max(1, Math.min(CLOSEST, times));
}

export interface Spot {
  x: number;
  z: number;
  turn: number;
}

/**
 * The places in a tank, from its middle: plants and ornaments in turn along
 * its length, the plants to the back and front and the ornaments between.
 */
export function tankSpots(tank: Tank): { plant: Spot[]; ornament: Spot[]; light: Spot[] } {
  const [width, depth] = tank.size;
  const { plant: plants, ornament: ornaments } = tank.places;
  const count = plants + ornaments;
  const out = { plant: [] as Spot[], ornament: [] as Spot[] };
  for (let i = 0; i < count; i++) {
    // An ornament wherever its share of the way along comes round.
    const isOrnament = Math.floor(((i + 0.5) * ornaments) / count + 0.5) > out.ornament.length;
    const kind = isOrnament ? 'ornament' : 'plant';
    const nth = out[kind].length;
    const back = nth % 2 === 0;
    out[kind].push({
      x: ((i + 0.5) / count - 0.5) * width * 0.92,
      z: depth * (isOrnament ? (back ? 0.06 : -0.06) : back ? -0.24 : 0.2),
      turn: (nth * 1.3 + i) % (isOrnament ? 0.6 : 6),
    });
  }
  return { ...out, light: [{ x: 0, z: -depth / 2, turn: 0 }] };
}

/** The bits of a habitat's own scenery on a tank's bed, along its back and front edges. */
export function tankScenery(tank: Tank): (Spot & { variant: number; scale: number })[] {
  const [width, depth] = tank.size;
  const random = createRandom(
    [...tank.id].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0,
  );
  const count = Math.round(2.4 + width * 0.36);
  const scale = Math.min(depth * 0.4, tank.decorSize) * 0.85;
  return Array.from({ length: count }, (_, i) => ({
    x: ((i + 0.5 + (random() - 0.5) * 0.4) / count - 0.5) * (width - scale),
    z: (i % 3 === 1 ? 0.5 : -0.5) * (depth - scale * 0.9),
    turn: random() * Math.PI * 2,
    variant: i % 3,
    scale: scale * (0.85 + random() * 0.3),
  }));
}
