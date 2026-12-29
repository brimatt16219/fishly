import type { Corner } from '../../types.ts';
import { HATCH_ROW } from '../reefHatch.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';
import { SHIP_SCENES } from './scenes.ts';
import { boxOf, grown, landOf, line, placed, type Row, SHAPE, wall } from './shape.ts';

/**
 * The Compromise: the galleon that lies broken over Brokenback Reef, a hundred metres
 * from her lanterns to her figurehead. One walks into either half between her ribs. The
 * captain keeps the stern with the tavern in it, the mate keeps the bow, and between the
 * two lies the water, with her main mast across it. The rail of ribs is open, her far
 * side and her two ends are shut.
 */
const { sand: SAND, lawn: LAWN, hold: HOLD } = LEVEL;

/** Where her masts and her inner doors are, for the tavern and the lookout (`insides/hollowkeelInsides.ts`). */
export const TAVERN_DOOR = { x: -31.5, z: -11.9 } as const;
export const MAST_FOOT = { x: 26, z: -13.5 } as const;
/** The locker in the captain's half, against her far side, that asks for five fish (`offerings.ts`). */
export const HOLD_LOCKER = { x: -25.3, y: HOLD, z: -17.6 } as const;
/** The bell between the halves. */
export const SHIPS_BELL = { x: -12, z: 4 } as const;

const LAMPS: readonly Row[] = [
  ...SHIP_SCENES.lamps,
  ['compromise-castle', 0, 0, 0],
  ['compromise-figurehead', 46.5, 0, -12],
  ['compromise-foremast', MAST_FOOT.x, HOLD, MAST_FOOT.z],
  ['keel-lamp', -29.4, SAND, 11, 0, 0],
  ['keel-lamp', -14.6, SAND, 9.4, 180, 1],
  ['keel-lamp', 14, SAND, 9.6, 0, 0],
  ['keel-lamp', 30.4, SAND, 4.4, 40, 1],
  ['keel-lamp', 46, SAND, 11, 180, 0],
  ['keel-lamp', -20.4, HOLD, -17.6, 0, 0],
  ['keel-lamp', 14.4, HOLD, -17.4, 40, 0],
];

const THINGS: readonly Row[] = [
  ...SHIP_SCENES.things,
  ['compromise-stern', 0, 0, 0],
  ['compromise-bow', 0, 0, 0],
  ['compromise-mizzen', -38, 11.6, -12],
  ['compromise-bell', SHIPS_BELL.x, SAND, SHIPS_BELL.z],
  // The captain's side of the hold: kept.
  ['compromise-cannon', -28, HOLD, -16.8, 180, 0],
  ['compromise-cannon', -17.4, HOLD, -16.9, 180, 0],
  ['compromise-cannon', -12.6, HOLD, -8, 60, 1],
  ['barrel', -30.4, HOLD, -17.4, 0],
  ['barrel', -30.6, HOLD, -16.2, 40],
  ['bit-crate', -23, HOLD, -17.2, 10, 1],
  ['bit-crate', -21.8, HOLD, -17, 40, 0],
  ['bit-coil', -14.8, HOLD, -15.6],
  ['compromise-locker', HOLD_LOCKER.x, HOLD, HOLD_LOCKER.z],
  // The mate's: slept in.
  ['compromise-crew-chest', 12.6, HOLD, -16.8],
  ['compromise-crew-chest', 19.4, HOLD, -17],
  ['compromise-cannon', 32.4, HOLD, -16.4, 180, 0],
  ['compromise-cannon', 11.6, HOLD, -7.8, 20, 1],
  ['bit-table', 32, HOLD, -10.4, 10, 0],
  ['bit-stool', 30.6, HOLD, -10],
  ['bit-stool', 33.2, HOLD, -9.4],
  ['bit-crate', 36.6, HOLD, -14.4, 20, 1],
  ['bit-sack', 35.6, HOLD, -15.6, 0, 0],
  ['bit-keg', 36.8, HOLD, -8.6, 0, 0],
  // On the beach before her.
  ['anchor', -20.8, SAND, 6.8, 30],
  ['wreck-mast', 19.4, SAND, 4.6, 64],
  ['keel-bones', -35.4, SAND, 6.4, 20, 0],
  ['keel-bones', 34, SAND, 11.4, -30, 1],
  ['compromise-cannon', 24.6, SAND, 10.8, 100, 1],
  ['driftwood', 38.4, SAND, 5.4, 40],
  ['shells', -26.2, SAND, 10.6, 50, 1],
  ['gull', -20.6, SAND, 8.6, 60],
  ['gull', 40.6, SAND, 9.6, -120],
  ...placed('reef', [['wreck-hatch', HATCH_ROW.x, HATCH_ROW.y, HATCH_ROW.z]]),
];

const NEAR = -5;
const FAR = -19;
/** Her far side, her cabin end and her nose: each a shell nobody walks through. */
const HULL: Corner[][] = [
  ...wall([-7.4, FAR], [-31.8, FAR], [-41, FAR + 0.9], [-45.4, -16.9], [-45.4, -7.1]),
  ...wall([-45.4, -7.1], [-41, NEAR - 0.9], [-31.8, NEAR], [-31.8, FAR]),
  ...wall([7.6, FAR], [28, FAR + 0.2], [35, -18], [41, -16.1], [47, -12]),
  ...wall([47, -12], [41, -7.9], [38.4, -7], [38.4, -17]),
];

export const SHIP: PlacePart = {
  id: 'ship',
  box: boxOf('ship'),
  shore: [['isle-hollowkeel-ship', 0, 0, 0]],
  walkways: [['compromise-mainmast', -0.6, 0, -9]],
  lamps: LAMPS,
  things: [...THINGS, ...grown('ship', [...LAMPS, ...THINGS], { moor: 14, sand: 44, seed: 5131 })],
  land: landOf('ship'),
  walls: HULL,
  waters: [
    { habitat: 'reef', area: 'open-sea', outline: line(SHAPE.waters.reef) },
    { habitat: 'drowned-cove', outline: line(SHAPE.waters['drowned-cove']) },
  ],
  terraces: [{ y: LAWN, outline: landOf('ship')['ship-moor'] ?? [] }],
  givesWay: true,
  blocking: {
    'compromise-bell': 0.9,
    'compromise-cannon': 0.8,
    'compromise-locker': 0.9,
    'compromise-crew-chest': 0.8,
    'keel-lamp': 0.8,
    'keel-thorn': 0.8,
    'keel-bones': 0.9,
  },
  sounds: [
    { effect: 'hullGroan', x: -22, z: -12, every: { least: 9, most: 22 }, size: 1.4 },
    { effect: 'ropeCreak', x: 24, z: -12, every: { least: 11, most: 26 }, size: 1.2 },
  ],
};
