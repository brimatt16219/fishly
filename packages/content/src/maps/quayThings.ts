import { DRAUGHTS } from '../draughts.ts';
import { BERTH_AFLOAT, BERTH_BLOCKING, BERTH_THINGS } from '../guestBerth.ts';
import { CAVE_DOORS } from '../insides/caveInsides.ts';
import { LOW_DOOR } from '../insides/quayInsides.ts';
import { LAMP_ROUND } from '../lamps.ts';
import { SEA_EVENTS } from '../seaEvents.ts';
import { TOGETHER } from '../together.ts';
import { CAMP_BLOCKING } from './campThings.ts';
import { INN_BLOCKING } from './innThings.ts';
import { POST_BLOCKING, postThings } from './postThings.ts';
import { LAWN, type Row } from './rows.ts';
import { SHED_BLOCKING, SHED_THINGS } from './shedThings.ts';

/**
 * What task 5.8 set down on Lanternquay, out of doors: the nine old lamps of
 * the lamplighter's round and the one that nobody counts, his barrow, the low
 * iron door, and the gratings in the market lane that light comes up through.
 * None of it stands on the old quay.
 */
export const QUAY_THINGS: readonly Row[] = [
  ...LAMP_ROUND.lamps.map(({ x, y, z }, i): Row => ['old-lamp', x, y, z, i * 40]),
  ['ivy-lamp', LAMP_ROUND.tenth.x, LAMP_ROUND.tenth.y, LAMP_ROUND.tenth.z, 60],
  ['lamp-barrow', 13.9, LAWN, -4.1, -20],
  ['low-door', LOW_DOOR.x, LAWN, LOW_DOOR.z, LOW_DOOR.turn],
  ['rods-door', CAVE_DOORS.rods.x, CAVE_DOORS.rods.y, CAVE_DOORS.rods.z, 0],
  ['lane-grate', 9.1, LAWN, -7.4, 4],
  ['lane-grate', 11.2, LAWN, -12.4, -3],
  ['lane-grate', 9.5, LAWN, -15.6, 2],
  // The mailbox and the board of jobs by the boat dock (task 5.107).
  ...postThings('lanternquay'),
  // The sign of the Spare Blanket, beside the door of the tall house on the path to the beach.
  ['inn-sign', -1.78, LAWN, -27.5, 90],
  ...BERTH_THINGS,
  ...SHED_THINGS,
  // The draughts board on the green (task 5.49), with a stool at either side.
  ['draughts-table', DRAUGHTS.x, LAWN, DRAUGHTS.z, 0],
  // West on the green (task 5.108): where the sea bakes a cake of many fish now and then.
  ['cake-table', SEA_EVENTS.cake.table.x, LAWN, SEA_EVENTS.cake.table.z, 90],
  // On the south beach (task 5.59): what tells of the things for two, and the posts of the rope.
  ['together-board', TOGETHER.board.x, LAWN, TOGETHER.board.z, 0],
  ...TOGETHER.errands.rope.ends.map(({ x, z }, i): Row => ['rope-end', x, LAWN, z - 0.7, i * 180]),
];

/** How much of its box each of them blocks. */
export const QUAY_BLOCKING: Readonly<Record<string, number>> = {
  'old-lamp': 0.5,
  'ivy-lamp': 0.6,
  'lamp-barrow': 0.9,
  'low-door': 1,
  'rods-door': 1,
  'draughts-table': 0.9,
  'cake-table': 1,
  'together-board': 1,
  'rope-end': 0.7,
  ...POST_BLOCKING,
  ...INN_BLOCKING,
  ...BERTH_BLOCKING,
  ...SHED_BLOCKING,
  ...CAMP_BLOCKING,
};

/** Two marks out in the bay, one red and one green, that a boat comes in between. */
export const QUAY_AFLOAT: readonly Row[] = [
  ['harbour-mark', -19, -0.5, 37, 20, 0],
  ['harbour-mark', 27, -0.5, 41, -30, 1],
  ...BERTH_AFLOAT,
];
