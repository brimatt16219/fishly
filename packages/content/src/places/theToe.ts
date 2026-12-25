import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { TOE_AT } from './lateAt.ts';
import shape from './theToe.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];
const water = shape.water as unknown as readonly Corner[];
const toe = shape.toe as unknown as readonly Corner[];

/** The middle of the toe, and where one stands to tickle it. */
export const TOE = { x: -5, z: -5, sole: { x: -1.5, z: -1.5 } } as const;

/**
 * The Toe: at the other end of the sea from the sleeper of the Godsdeep, one toe of his
 * sticks out of the blanket. People picnic by it. The page draws the toe itself, for it
 * twitches (`apps/client/src/smallPlaces/ToeShow.ts`); what tickling it does is in `latePlaces.ts`.
 */
export const THE_TOE: PlaceData = {
  sea: {
    id: 'the-toe',
    name: 'The Toe',
    note: 'A pink hill with a nail on it. Do not tickle it.',
    ...TOE_AT,
    radius: 22,
  },
  area: 'late-isles',
  shore: [['isle-the-toe', 0, 0, 0]],
  lawn: [['isle-the-toe-green', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 15.5],
    ['dock-end', 0, 0, 18.8],
  ],
  lamps: [
    ['lantern-post', 2.2, LAWN, 12],
    ['bit-lamp-jar', 6.6, LAWN, 3.8, 0],
  ],
  things: [
    ['toe-picnic', 4.8, LAWN, 5.2, 20],
    ['toe-sign', -2.6, LAWN, 3.2, 30],
    ['toe-stitch', -10.8, LAWN, 3.6, 70, 0],
    ['toe-stitch', 9.6, LAWN, -4.4, 160, 1],
    ['toe-stitch', 3.4, LAWN, -10, 100, 0],
    ['bit-stool', 8.2, LAWN, 6.2, 0],
  ],
  land: { blanket: outer },
  walls: [
    ...edgeWalls(outer, [{ x: 0, z: 13.9, width: 2.7, depth: 2 }]),
    [...toe, ...toe.slice(0, 1)],
  ],
  waters: [{ habitat: 'toe-water', outline: water }],
  blocking: { 'toe-picnic': 0.8, 'toe-sign': 0.6 },
  dock: {
    x: 0,
    z: 18.3,
    reach: 2.6,
    name: 'The Toe',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 17.3, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 23.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
