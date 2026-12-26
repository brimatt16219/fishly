import { AQUARIUM } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  kindOfPiece,
  type PieceSpot,
  type PlacedPiece,
  pieceRoom,
  pieceSeats,
  snapPiece,
  whyNotThere,
} from './furniture.ts';
import { HALL_AT, hallWalkMap, tankDistance } from './hall.ts';

const ROOMS = AQUARIUM.rooms;
const kind = (id: string) => {
  const found = kindOfPiece(AQUARIUM, id);
  if (!found) throw new Error(id);
  return found;
};
const piece = (id: string, x: number, z: number, turn = 0): PlacedPiece => ({
  id: `${id}-${x}-${z}`,
  kind: id,
  paint: 0,
  at: { x, z, turn },
});
const why = (
  id: string,
  at: PieceSpot,
  others: PlacedPiece[] = [],
  people: { x: number; z: number }[] = [],
  rooms = ROOMS,
) => whyNotThere(AQUARIUM, rooms, others, kind(id), at, people);

describe('where furniture stands', () => {
  it('is within one open room, on the net', () => {
    expect(why('keg-stool', { x: 3, z: 1, turn: 0 })).toBeUndefined();
    expect(why('keg-stool', { x: 3.1, z: 1, turn: 0 })).toBe('outside');
    expect(why('keg-stool', { x: 3, z: 1, turn: 0.5 })).toBe('outside');
    expect(why('keg-stool', { x: 7.75, z: 3, turn: 0 })).toBe('outside');
    expect(why('keg-stool', { x: 60, z: 3, turn: 0 })).toBe('outside');
    expect(why('keg-stool', { x: -17, z: 2, turn: 0 }, [], [], ROOMS.slice(0, 1))).toBe('outside');
  });

  it('is not in a tank, bought or not, nor in what came with the hall or another piece', () => {
    expect(why('mess-table', { x: -4.5, z: -4, turn: 0 })).toBe('taken');
    expect(why('mess-table', { x: 4.5, z: -4, turn: 0 })).toBe('taken');
    expect(why('keg-stool', { x: -5.5, z: 3.75, turn: 0 })).toBe('taken');
    const table = piece('mess-table', 3, 1);
    expect(why('keg-stool', { x: 3.75, z: 1, turn: 0 }, [table])).toBe('taken');
    expect(why('keg-stool', { x: 4, z: 1, turn: 0 }, [table])).toBeUndefined();
    // Beside a corner that is turned towards it there is less room than beside a side.
    expect(why('keg-stool', { x: 4, z: 1, turn: 0 }, [piece('mess-table', 3, 1, 1)])).toBe('taken');
  });

  it('leaves the ways to doors, the mat and the keeper clear', () => {
    for (const [x, z] of [
      [7, 0],
      [-7, 0.5],
      [0, -5],
      [0, 4],
      [5.5, 2.75],
    ] as const) {
      expect(why('keg-stool', { x, z, turn: 0 }), `${x}, ${z}`).toBe('way');
    }
  });

  it('lets rugs lie under everything but each other', () => {
    expect(why('round-rug', { x: 0, z: 0, turn: 0 })).toBeUndefined();
    const rug = piece('round-rug', 3, 1);
    expect(why('mess-table', { x: 3, z: 1, turn: 0 }, [rug])).toBeUndefined();
    expect(why('long-runner', { x: 3, z: 1, turn: 2 }, [rug])).toBe('taken');
    expect(why('round-rug', { x: 3, z: 1, turn: 0 }, [], [{ x: 3, z: 1 }])).toBeUndefined();
  });

  it('hangs on the nearest wall, facing away from it, over what stands and not over a doorway', () => {
    const room = ROOMS[0];
    if (!room) throw new Error('no room');
    const [x0, z0, x1, z1] = room.floor;
    for (const board of AQUARIUM.pieces.kinds.filter(({ wall }) => wall)) {
      for (const [to, wall] of [
        [
          { x: 3.25, z: z0 + 1 },
          { z: z0 + 0.25, turn: 0 },
        ],
        [
          { x: x0 + 1, z: 3.5 },
          { x: x0 + 0.25, turn: 2 },
        ],
        [
          { x: -4, z: z1 - 1 },
          { z: z1 - 0.25, turn: 4 },
        ],
        [
          { x: x1 - 1, z: 3.5 },
          { x: x1 - 0.25, turn: 6 },
        ],
      ] as const) {
        const at = snapPiece(AQUARIUM, room, board, { ...to, turn: 1 });
        expect(at, board.id).toMatchObject(wall);
        expect(why(board.id, at), `${board.id} ${at.turn}`).toBeUndefined();
        expect(why(board.id, { ...at, turn: (at.turn + 2) % 8 }), board.id).toBeDefined();
      }
    }
    const at = { x: 4.5, z: z0 + 0.25, turn: 0 };
    // Over a tank, or over a shelf, or over whoever stands there, but not over another board.
    expect(why('trophy-board', at, [], [{ x: at.x, z: at.z }])).toBeUndefined();
    const board = piece('trophy-board', at.x, at.z);
    expect(why('trophy-plaque', at, [board])).toBe('taken');
    // Not in the middle of the room, nor over the ways in and out.
    expect(why('trophy-board', { x: 3, z: 1, turn: 0 })).toBe('outside');
    expect(why('trophy-board', { x: 0, z: z0 + 0.25, turn: 0 })).toBe('way');
    expect(why('trophy-board', { x: x0 + 0.25, z: 0, turn: 2 })).toBe('way');
    expect(why('trophy-board', { x: AQUARIUM.entrance.x, z: z1 - 0.25, turn: 4 })).toBe('way');
    // It takes no floor.
    const tanks = AQUARIUM.tanks.map(({ id }) => id);
    const hung = piece('trophy-shield', 7.75, 3.5, 6);
    const near = { x: HALL_AT.x + 7.25, z: HALL_AT.z + 3.5 };
    expect(hallWalkMap(AQUARIUM, tanks, []).fits(near.x, near.z)).toBe(true);
    expect(hallWalkMap(AQUARIUM, tanks, [hung]).fits(near.x, near.z)).toBe(true);
  });

  it('never stands on anybody, or shuts them in', () => {
    expect(why('keg-stool', { x: 3, z: 1, turn: 0 }, [], [{ x: 3.4, z: 1 }])).toBe('stood');
    // Three shelves round a corner of the Harbour Wing, and the fourth that would close it.
    const walls = [piece('log-shelf', -10, 1.75), piece('log-shelf', -11.25, 2.75, 2)];
    const last = { x: -10, z: 3.75, turn: 0 };
    const inIt = { x: -10, z: 2.75 };
    expect(why('log-shelf', last, walls, [{ x: -12.5, z: 0 }])).toBeUndefined();
    expect(why('log-shelf', last, walls, [inIt])).toBe('shuts');
  });

  it('never closes the way to a tank or through a room', () => {
    // A row of shelves across the gallery, with a gap that the last one would fill.
    const across: PlacedPiece[] = [];
    for (let x = -12; x <= 11; x += 1.75) {
      expect(why('log-shelf', { x, z: -11, turn: 0 }, across), `${x}`).toBeUndefined();
      across.push(piece('log-shelf', x, -11));
    }
    const gap = { x: 12.25, z: -11, turn: 0 };
    expect(why('mess-table', gap, across)).toBe('shuts');
    expect(why('mess-table', gap, across.slice(1))).toBeUndefined();
  });

  it('keeps every tank, door and thing in reach by the rules of walking, however full a room is', () => {
    const all = AQUARIUM.tanks.map(({ id }) => id);
    const pieces: PlacedPiece[] = [];
    let seed = 7;
    const random = (): number => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let tries = 0; tries < 1200; tries++) {
      const room = ROOMS[Math.floor(random() * ROOMS.length)];
      const some = AQUARIUM.pieces.kinds[Math.floor(random() * AQUARIUM.pieces.kinds.length)];
      if (!room || !some || some.flat) continue;
      const [x0, z0, x1, z1] = room.floor;
      const at = snapPiece(AQUARIUM, room, some, {
        x: x0 + random() * (x1 - x0),
        z: z0 + random() * (z1 - z0),
        turn: Math.floor(random() * 8),
      });
      if (why(some.id, at, pieces) === undefined) pieces.push(piece(some.id, at.x, at.z, at.turn));
    }
    expect(pieces.length).toBeGreaterThan(60);
    const walk = hallWalkMap(AQUARIUM, all, pieces);
    // From the mat, by steps of a quarter of a metre, as the page walks.
    const seen = new Set<string>();
    const next: [x: number, z: number][] = [[AQUARIUM.entrance.x, 4.75]];
    const spots: { x: number; z: number }[] = [];
    for (let at = next.pop(); at; at = next.pop()) {
      const [x, z] = at;
      const key = `${x},${z}`;
      if (seen.has(key) || !walk.fits(x + HALL_AT.x, z + HALL_AT.z)) continue;
      seen.add(key);
      spots.push({ x, z });
      next.push([x + 0.25, z], [x - 0.25, z], [x, z + 0.25], [x, z - 0.25]);
    }
    for (const tank of AQUARIUM.tanks) {
      const near = spots.some(
        ({ x, z }) => tankDistance(tank, x + HALL_AT.x, z + HALL_AT.z) <= AQUARIUM.tankReach,
      );
      expect(near, tank.id).toBe(true);
    }
    for (const room of ROOMS) {
      expect(spots.some((spot) => pieceRoom(AQUARIUM, spot)?.id === room.id)).toBe(true);
    }
  });

  it('holds only so much in one room', () => {
    const [x0, z0] = [-18, -40];
    const many = Array.from({ length: AQUARIUM.pieces.perRoom }, (_, i) =>
      piece('keg-stool', x0 + i, z0),
    );
    expect(why('keg-stool', { x: 0, z: -25, turn: 0 }, many)).toBe('many');
  });

  it('snaps to the nearest spot that is within the room', () => {
    const [first] = ROOMS;
    if (!first) throw new Error('No room');
    expect(snapPiece(AQUARIUM, first, kind('settle'), { x: 99, z: 1.1, turn: 0 })).toEqual({
      x: 6.75,
      z: 1,
      turn: 0,
    });
    expect(snapPiece(AQUARIUM, first, kind('settle'), { x: 99, z: 1.1, turn: 2 }).x).toBe(7.5);
  });

  it('seats people where the turned piece has its seats', () => {
    const [seat] = pieceSeats(AQUARIUM, [piece('settle', 3, 1, 2)], HALL_AT);
    expect(seat?.x).toBeCloseTo(HALL_AT.x + 3.08);
    expect(seat?.z).toBeCloseTo(HALL_AT.z + 1.62);
    expect(seat?.facing).toBeCloseTo(Math.PI / 2);
  });
});
