import { inRoom } from '../../insides/index.ts';
import { DIAL_ROOM, WORKS_ROOM } from '../../insides/longwhileInsides.ts';
import shape from '../longwhile.json' with { type: 'json' };
import { CUCKOO_HOUSE, LEVER_TURN, NOON_DOOR, onLongwhile } from './at.ts';

const { flowers, tower } = shape;
const dial = inRoom(DIAL_ROOM, 0, 0);

/** Where the clocks of Longwhile are that the page moves, in the sea; the rules are in `longwhile.ts`. */
export const LONGWHILE_CLOCKS = {
  /** How high the middle of the four faces is over the sea. */
  face: tower.face,
  flowers: onLongwhile(flowers.x, flowers.z),
  noonDoor: onLongwhile(NOON_DOOR.x, NOON_DOOR.z),
  cuckoo: onLongwhile(CUCKOO_HOUSE.x, CUCKOO_HOUSE.z),
  leverTurn: LEVER_TURN,
  works: inRoom(WORKS_ROOM, 0, 0),
  /** The pin of the great hands, before the ledge. */
  dial: [dial.x, 10, dial.z - 2.3],
} as const;
