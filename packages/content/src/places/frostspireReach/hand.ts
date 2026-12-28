import { campThings } from '../../maps/campThings.ts';
import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { BEACONS } from './beacons.ts';
import {
  edgeWalls,
  type Flight,
  flightGap,
  flightRow,
  flightSides,
  frame,
  LEVEL,
  lane,
  line,
  type Row,
  SHAPE,
  strewn,
} from './frame.ts';

/**
 * The Hand: the end of the way up. A palm to stand in, with his fingers bent
 * over it and a lantern hung from them that was meant for the sky; and in the
 * hollow of the palm a pool that the sky has run into.
 */
const { at, outline, rows, edge, sides } = frame('hand');
const { arm3: WRIST, palm: PALM } = LEVEL;
const wristLine = line(SHAPE.hand.wrist);
const palmLine = line(SHAPE.hand.local.palm);
const skyLine = line(SHAPE.hand.local.sky);
/** The pool of melted sky, and where the lantern hangs, round the middle of the place. */
export const SKY_POOL = outline(skyLine);
/** How high the sky lies in his palm. */
export const SKY_LEVEL = PALM + 0.12;
export const LANTERN = { at: at(-0.8, -8.4), y: PALM + 9.2 } as const;

const UP: Flight = { model: 'snow-stair', x: 0, z: 13, y: WRIST };
const LAMPS: readonly Row[] = [
  ['snow-lamp', -2.6, WRIST, 18, 0],
  ['snow-lamp', 2.6, WRIST, 18, 0],
  ['snow-lamp', 25, WRIST, 10, 0],
  ['reach-brazier', 12.4, WRIST, 20.4],
  ...campThings('camp-last'),
];
const THINGS: readonly Row[] = [
  ['star-bloom', -13.6, PALM, 4.6, 0, 0],
  ['star-bloom', 13.8, PALM, 6.2, 0, 1],
  ['star-bloom', -14.4, PALM, -3.6, 0, 2],
  ['star-bloom', 14.4, PALM, -4.4, 0, 0],
  ['star-bloom', -10.6, PALM, 9.4, 0, 1],
  ['star-bloom', 11, PALM, 10, 0, 2],
  // Up from the well in the marrow (`insides/frostInsides.ts`).
  ['bone-lift-top', -16.4, WRIST, 16.4, 30],
  ['titan-finger', -13.4, PALM, -10.6, 62, 0],
  ['titan-finger', -5.6, PALM, -13, 38, 2],
  ['titan-finger', 4.4, PALM, -13.2, -36, 1],
  ['titan-finger', 12.6, PALM, -11.2, -60, 3],
  ['titan-thumb', -19.4, PALM - 1, 0.6, -14],
  ['wrist-bone', 21.6, WRIST, 16.4, 0, 0],
  ['wrist-bone', 26.8, WRIST, 20.6, 40, 2],
  ['wrist-bone', 19.4, WRIST, 26.6, 80, 1],
  ['wrist-bone', -7, WRIST, 25.6, 0, 0],
  ['wrist-bone', -13.6, WRIST, 22.4, 60, 1],
  ['wrist-bone', 29.4, WRIST, 3.4, 20, 1],
  ['crystal-wall', -25.4, WRIST, 1, 20, 2],
  ['crystal-wall', 25, WRIST, -16.6, -10, 2, 0.9],
  ['crystal-wall', -20.6, WRIST, -16, 20, 2, 0.8],
  ['crystal-wall', 0, WRIST, -20.6, 0, 2, 1.1],
  ['ice-candle', -2.2, PALM, 10.6, 0, 0],
  ['ice-candle', 2.2, PALM, 10.6, 0, 1],
  ['ice-candle', 19, WRIST, 20.6, 0, 0],
  ['lamp-step', 7.8, PALM, -9.6, 0],
  ['last-camp', 15, WRIST, 21.6, -20],
  ['reach-cairn', 8.4, WRIST, 21.6, 0, 0],
  ['bench', 6, PALM, 9.8, 180],
  ['bench', -6, PALM, 9.8, 180],
  ['way-flag', 26, WRIST, 14, 0, 0],
  ['way-flag', 4.6, WRIST, 20, 0, 1],
  ['ice-spire', -24.6, WRIST, 12, 0, 2],
  ['ice-spire', -20, WRIST, 19, 0, 0],
  ['ice-spire', 24.6, WRIST, -8, 0, 2],
];
const standing = rows([...LAMPS, ...THINGS]);
const WAY: readonly Corner[] = [
  [-100, -76],
  [-107, -71],
  at(27, 14),
  at(14, 24),
  at(0, 22),
  at(0, 14),
];
const PALM_AT = outline(palmLine);
const STREWN: readonly Row[] = strewn(
  {
    area: wristLine,
    avoid: [
      PALM_AT,
      ...lane(WAY, 1.9),
      outline([
        [-4, 12],
        [4, 12],
        [4, 24],
        [-4, 24],
      ]),
    ],
    y: WRIST,
    count: 48,
    seed: 201,
    models: [
      ['snow-stone', 4],
      ['frost-fern', 3],
      ['ice-spire', 4],
      ['star-bloom', 3],
      ['star-bloom', 3],
    ],
  },
  standing,
);

export const HAND_AT = at;
export const HAND: PlacePart = {
  id: 'hand',
  box: [-160, -100, -100, -10],
  shore: [],
  cliffs: [['isle-frostspire-reach-hand', 0, 0, 0]],
  walkways: rows([flightRow(UP)]),
  lamps: [...rows(LAMPS), ...BEACONS.hand],
  things: [...standing.slice(LAMPS.length), ...STREWN],
  land: { wrist: wristLine },
  walls: [
    ...edgeWalls(wristLine, [{ x: -100, z: -75.7, width: 1, depth: 21 }]),
    ...edge(palmLine, [flightGap(UP)]),
    ...sides(flightSides(UP)),
    ...edge(skyLine),
  ],
  waters: [],
  pools: [{ habitat: 'melted-sky', y: SKY_LEVEL, outline: SKY_POOL, comesAndGoes: true }],
  terraces: [
    { y: PALM, outline: PALM_AT },
    { y: WRIST, outline: wristLine },
  ],
  hazards: [
    {
      kind: 'cold',
      grade: 2,
      name: 'his hand',
      outline: [
        [-160, -100],
        [-100, -100],
        [-100, -10],
        [-160, -10],
      ],
    },
  ],
  sounds: [{ effect: 'skyDrop', x: -130, z: -58, every: { least: 5, most: 13 }, size: 1 }],
};
