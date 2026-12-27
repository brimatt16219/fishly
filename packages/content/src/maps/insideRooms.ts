import type { InsideRoom, PlacedRoom } from '../insideTypes.ts';
import type { Corner, IslandMap, Placement, Way } from '../types.ts';
import { edgeWalls } from './edges.ts';
import type { Pool } from './islets.ts';
import { placements, type Row } from './rows.ts';

/**
 * Turns a room of an inside (`insides/`) into what every other place of the
 * sea is written as, so that the page builds it and the room walks it like an
 * island. Its walls come apart by the way they face, so that the page can
 * leave out those that stand between the camera and the floor.
 */

/** The ways a wall can face, in eighths of a turn: 0 looks to +z, 2 to +x. */
export const WALL_WAYS = 8;

/** The way of a wall whose inner face looks along this. */
const wayOf = (x: number, z: number): number =>
  (Math.round((Math.atan2(x, z) / (Math.PI * 2)) * WALL_WAYS) + WALL_WAYS) % WALL_WAYS;

/** Which ways the walls of a room face. `tools/models/insides.py` cuts its shell by the same rule. */
export function wallWays({ shape: { shell, open = [] } }: InsideRoom): number[] {
  const area = shell.reduce((sum, [ax, az], i) => {
    const [bx, bz] = shell[(i + 1) % shell.length] ?? [ax, az];
    return sum + ax * bz - bx * az;
  }, 0);
  const turn = area > 0 ? 1 : -1;
  const ways = shell.flatMap(([ax, az], i) => {
    const [bx, bz] = shell[(i + 1) % shell.length] ?? [ax, az];
    const [x, z] = [(ax + bx) / 2, (az + bz) / 2];
    const isOpen = open.some(
      (gap) => Math.abs(x - gap.x) < gap.width / 2 && Math.abs(z - gap.z) < gap.depth / 2,
    );
    return isOpen ? [] : [wayOf(-turn * (bz - az), turn * (bx - ax))];
  });
  return [...new Set(ways)].sort((a, b) => a - b);
}

/** What stands at one side of a room, and which way that looks. */
export interface RoomSide {
  way: number;
  things: readonly Placement[];
}

/** A room as it stands on the sea's map, for `islets.ts`. */
export function roomPlace({ sea, inside, room }: PlacedRoom) {
  const { x, z } = sea;
  const { shape } = room;
  const move = <T extends { x: number; z: number }>(list: readonly T[]): T[] =>
    list.map((spot) => ({ ...spot, x: spot.x + x, z: spot.z + z }));
  const line = (corners: readonly Corner[]): Corner[] =>
    corners.map(([cx, cz]) => [cx + x, cz + z] as const);
  const put = (rows: readonly Row[]): Placement[] => move(placements(rows));
  const raised = Object.entries(shape.raised ?? {});
  const waters = Object.values(shape.pools ?? {});
  // A room that drains has no floor but its raised ones, until the bell has emptied it.
  const drained = waters.filter(({ drains }) => drains);
  // A hall for boats has none either, and nothing round its water: one steps over its edge into a boat.
  const sails = waters.some((water) => water.sails);
  const isles = Object.entries(shape.isles ?? {});
  const isIsles = isles.length > 0;
  // What a song fills is floor like the rest, and barred at its edge for as long as it is full.
  const sung = Object.entries(shape.pools ?? {}).flatMap(([name, { song, outline }]): Way[] =>
    song
      ? [
          {
            id: `song-${room.id}-${name}`,
            open: [{ by: 'song', fills: song }],
            walkways: [],
            walls: [line([...outline, outline[0] ?? [0, 0]])],
          },
        ]
      : [],
  );
  const own = (room.ways ?? []).map(
    (way): Way => ({
      ...way,
      walkways: put(way.walkways),
      ...(way.walls && { walls: way.walls.map(line) }),
    }),
  );
  const stairs = raised.flatMap(([, { gaps = [] }]) => gaps);
  const hung = room.hung ?? [];
  const sides: RoomSide[] = (isIsles ? [] : wallWays(room)).map((way) => ({
    way,
    things: put([
      [`inside-${room.id}-wall-${way}`, 0, 0, 0],
      ...hung.filter(([, , , , turn = 0]) => Math.round((turn / 360) * WALL_WAYS + 8) % 8 === way),
    ]),
  }));
  const pools: Pool[] = (room.pools ?? []).map(
    ({ area, habitat, pool, glow, dreamt, moves, cloud }) => {
      const water = shape.pools?.[pool];
      if (!water) throw new Error(`${room.id} has no outline of its pool ${pool}`);
      return {
        outline: line(water.outline),
        y: water.y,
        warm: false,
        area,
        habitat,
        glow,
        ...(water.drains && { drains: true as const }),
        ...(dreamt && { dreamt }),
        ...(moves && { moves }),
        ...(cloud && { cloud }),
      };
    },
  );
  const land: Record<string, readonly Corner[]> =
    drained.length > 0 || isIsles || sails ? {} : { floor: line(shape.shell) };
  for (const [name, { outline }] of isles) land[name] = line(outline);
  for (const [name, { outline }] of raised) land[name] = line(outline);
  const reach = sea.radius + 20;
  /** The floor under the water, and what bars the stairs down to it until it is dry. */
  const dryFloor = (): Way => ({
    id: `dry-${room.id}`,
    open: [{ by: 'bell' }],
    walkways: put([[`inside-${room.id}-floor`, 0, shape.floor, 0]]),
    walls: stairs.map(({ x: gx, z: gz, width, depth }) =>
      line(
        width > depth
          ? [
              [gx - width / 2, gz],
              [gx + width / 2, gz],
            ]
          : [
              [gx, gz - depth / 2],
              [gx, gz + depth / 2],
            ],
      ),
    ),
  });
  return {
    id: room.id,
    pack: `inside-${inside.pack}`,
    ground: put([
      ...(isIsles
        ? isles.map(([name]): Row => [`inside-${room.id}-${name}`, 0, 0, 0])
        : ([[`inside-${room.id}`, 0, 0, 0]] satisfies Row[])),
      ...(drained.length > 0
        ? ([[`inside-${room.id}-floor`, 0, shape.floor, 0]] satisfies Row[])
        : []),
    ]),
    walkways: put(room.walkways ?? []),
    ...(drained.length + sung.length + own.length > 0 && {
      ways: [...(drained.length > 0 ? [dryFloor()] : []), ...sung, ...own],
    }),
    lamps: [],
    things: put(room.things),
    afloat: [],
    land,
    walls: [
      ...(isIsles ? [] : [line([...shape.shell, shape.shell[0] ?? [0, 0]])]),
      ...(sails
        ? []
        : raised.flatMap(([, { outline, gaps = [] }]) => edgeWalls(outline, gaps).map(line))),
      ...waters.flatMap(({ outline, gaps = [], drains, song }) =>
        drains || song || sails ? [] : edgeWalls(outline, gaps).map(line),
      ),
      ...(room.walls ?? []).map(line),
    ],
    waters: [] as IslandMap['waters'],
    pools,
    ...(sails && {
      // Whoever sails there sees themselves behind every pillar.
      givesWay: true as const,
      basin: {
        x,
        z,
        radius: sea.radius,
        outline: line([...shape.shell, shape.shell[0] ?? [0, 0]]),
      },
    }),
    terraces: [
      ...raised.map(([, { y, outline }]) => ({ y, outline: line(outline) })),
      ...isles.map(([, { y, outline }]) => ({ y, outline: line(outline) })),
      ...(isIsles ? [] : [{ y: shape.floor, outline: line(shape.shell) }]),
    ].sort((a, b) => b.y - a.y),
    falls: move(room.falls ?? []),
    sides,
    ...(isles.some(([, { lifts }]) => lifts) && {
      lifts: isles.flatMap(([id, { outline, lifts }]) =>
        lifts ? [{ id, ground: `inside-${room.id}-${id}`, outline: line(outline) }] : [],
      ),
    }),
    /** Round it lies nothing at all: no sea to cast into. */
    dry: [
      line([
        [-reach, -reach],
        [reach, -reach],
        [reach, reach],
        [-reach, reach],
      ]),
    ],
    /** Where the light of its water falls on it, and of what colour. */
    shines: (room.pools ?? []).flatMap(({ glow, shines = [] }) =>
      move(shines).map((spot) => ({ ...spot, color: glow.rim })),
    ),
  };
}
