import { inRoom } from '../../insides/index.ts';
import { DIAL_ROOM, WORKS_ROOM } from '../../insides/longwhileInsides.ts';
import shape from '../longwhile.json' with { type: 'json' };
import { CUCKOO_HOUSE, LEVEL, LEVER_TURN, NOON_DOOR, onLongwhile } from './at.ts';
import { COGS } from './shape.ts';

const { tower, carousel, bowls, hall } = shape;

/** Pieces of the island that hang in the air round the tower: x, how high, z and which of them. */
const FLOATS = [
  [23, 9.5, 27, 1],
  [28, 14, 20, 0],
  [-24, 11, 26, 2],
  [-29, 15.5, 19, 0],
  [-25, 12.5, -25, 0],
  [-20, 17, -29, 1],
  [27, 12, -24, 0],
  [21, 16, -29, 2],
] as const;
const dial = inRoom(DIAL_ROOM, 0, 0);

/** Where the clocks of Longwhile are that the page moves, in the sea; the rules are in `longwhile.ts`. */
export const LONGWHILE_CLOCKS = {
  /** How high the middle of the four faces is over the sea. */
  face: tower.face,
  noonDoor: onLongwhile(NOON_DOOR.x, NOON_DOOR.z),
  cuckoo: onLongwhile(CUCKOO_HOUSE.x, CUCKOO_HOUSE.z),
  leverTurn: LEVER_TURN,
  works: inRoom(WORKS_ROOM, 0, 0),
  /** The pin of the great hands, before the ledge. */
  dial: [dial.x, 10, dial.z - 2.3],
  /** What moves by itself in the four quarters. */
  moves: {
    carousel: { ...onLongwhile(carousel.x, carousel.z), y: LEVEL.crown + 0.57 },
    /** Its bowls, from the highest: how far aside, how high and how wide, as in the model. */
    bowls: {
      ...onLongwhile(bowls.x, bowls.z),
      y: LEVEL.lawn,
      each: [
        [1.9, 8.3, 1.15],
        [-1.95, 6.7, 1.3],
        [2.05, 5, 1.45],
        [-2.1, 3.3, 1.6],
      ],
    },
    hall: { ...onLongwhile(hall.x, hall.z), y: LEVEL.ridge + 7.7, long: hall.long },
    cogs: COGS.filter(([, , , , , , speed]) => speed !== 0).map(
      ([x, y, z, turn, size, variant, speed]) => ({
        ...onLongwhile(x, z),
        y,
        turn,
        size,
        variant,
        speed,
      }),
    ),
    floats: FLOATS.map(([x, y, z, variant]) => ({ ...onLongwhile(x, z), y, variant })),
  },
} as const;
