import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { BEACONS } from './beacons.ts';
import {
  clear,
  edgeWalls,
  type Flight,
  flightGap,
  flightRow,
  flightSides,
  LEVEL,
  lane,
  line,
  type Row,
  SHAPE,
  sideWalls,
  strewn,
} from './frame.ts';

/**
 * The Arm: three shelves of violet snow with his arm lying broken over them,
 * hollow, and shining. The way goes up from side to side. Along the right of it
 * runs the bed of the slide, which wakes four times a day.
 */
const { top: TOP, arm1: ONE, arm2: TWO, arm3: THREE } = LEVEL;
const { foot, arm1, arm2, arm3 } = SHAPE.arm;
const FLIGHTS: readonly Flight[] = [
  { model: 'snow-stair', x: -60, z: -25, y: TOP },
  { model: 'snow-stair', x: -84, z: -45, y: ONE },
  { model: 'snow-stair', x: -54, z: -65, y: TWO },
];
/** Where the slide comes down, from shelf to shelf. */
export const CHUTE = clear(-33.6, -44, 4.6, 32);

const LAMPS: readonly Row[] = [
  ['arm-bone', -72, ONE, -38, 20, 0],
  ['arm-bone', -47.4, TWO, -53, 26, 1],
  ['arm-bone', -76, THREE, -85.4, 10, 2],
  ['marrow-door', -91, TWO, -59.6, 45],
  ['green-door', -70.6, TWO, -62.6, 20],
  ['comb-bench', -84.4, TWO, -55.4, 45],
  ['climber-hut', -64.6, THREE, -72, 40, 1],
  ['reach-brazier', -60, THREE, -70.4],
  ['snow-lamp', -57.4, TOP, -20, 45],
  ['snow-lamp', -62.6, ONE, -27, 45],
  ['snow-lamp', -86.6, ONE, -39.6, 45],
  ['snow-lamp', -81.4, TWO, -47.4, 45],
  ['snow-lamp', -56.6, TWO, -59.8, 45],
  ['snow-lamp', -51.4, THREE, -67.4, 45],
  ['snow-lamp', -84, THREE, -73.4, 45],
  ['snow-lamp', -96, THREE, -79, 45],
];
const THINGS: readonly Row[] = [
  ['warm-crack', -76, TWO, -60, 0, 0],
  ['warm-crack', -65.4, TWO, -60.4, 0, 1],
  ['snow-chute', -33.6, ONE, -65, 0, 0],
  ['snow-chute', -33.6, TOP, -45, 0, 1],
  ['snow-chute', -33.6, TOP - 1.8, -25, 0, 2],
  ['snow-fence', -40.4, THREE, -68, 70, 0],
  ['snow-fence', -40.8, THREE, -74, 80, 1],
  ['snow-fence', -40.6, ONE, -33, 80, 0],
  ['slide-bell', -42.6, TOP, -20, 45],
  ['ice-arch', -57.6, TOP, -13.4, 40],
  ['ice-arch', -90, THREE, -76.6, 90],
  ['crystal-wall', -56, THREE, -86, 45, 1, 1.1],
  // His sleeve, with his arm coming out of it, and his name in the cuff.
  ['coat-sleeve', -90.4, THREE, -84.6, 10],
  ['frozen-scarf', -52, THREE, -81.6, 24],
  ['crystal-wall', -88, ONE, -33.4, 45, 1, 0.7],
  ['crystal-wall', -44.4, ONE, -35, 45, 1, 0.7],
  ['wind-ridge', -70, THREE, -70, 30, 0],
  ['wind-ridge', -48, THREE, -70, 40, 2],
  ['snow-party', -68, TWO, -49.6, 0],
  ['watch-dig', -51.6, ONE, -37.4, 0],
  ['carver-crane', -81, TWO, -61.4, -24],
  ['coat-button', -44, ONE, -41.4, 30, 0],
  ['crystal-wall', -42.6, TWO, -51.4, 40, 1, 0.8],
  ['toe-bone', -41.4, ONE, -36.4, 50, 2],
  ['reach-pine', -40.8, TWO, -56.4, 0, 1],
  ['reach-pine', -43.6, TWO, -62, 20, 2],
  ['ice-spire', -41, ONE, -44, 0, 1],
  ['reach-cairn', -44.6, ONE, -27.6, 0, 1],
  ['coat-button', -47, TOP, -14.6, 40, 1],
  ['coat-button', -77.6, THREE, -69.4, 20, 2],
  ['coat-button', -89, ONE, -36, 60, 1],
  ['wind-ridge', -76, ONE, -28.4, 24, 1],
  ['wind-ridge', -89, THREE, -70, 30, 1],
  // What breaks the long edges of the shelves: snow over the lip, and where it has gone.
  ['snow-cornice', -72.4, ONE, -25, 0, 0],
  ['snow-cornice', -49.6, ONE, -25, 0, 2],
  ['drift-spill', -80, TOP, -25, 0, 1],
  ['drift-spill', -41.4, TOP, -25, 0, 0],
  ['snow-cornice', -91.6, TWO, -45, 0, 1],
  ['snow-cornice', -62.6, TWO, -45, 0, 0],
  ['drift-spill', -74.6, ONE, -45, 0, 2],
  ['drift-spill', -45.6, ONE, -45, 0, 1],
  ['snow-cornice', -78.4, THREE, -65, 0, 2],
  ['snow-cornice', -46.6, THREE, -65, 0, 0],
  ['drift-spill', -63.6, TWO, -65, 0, 0],
  ['drift-spill', -40.4, TWO, -65, 0, 2],
  ['toe-bone', -82, THREE, -81, 30, 0],
  ['ice-candle', -58, ONE, -31, 0, 0],
  ['ice-candle', -72, ONE, -30.4, 0, 1],
  ['ice-candle', -82, TWO, -51.6, 0, 0],
  ['ice-candle', -68, TWO, -55.4, 0, 0],
  ['ice-candle', -58.6, TWO, -55, 0, 1],
  ['ice-candle', -58, THREE, -72.6, 0, 0],
  ['ice-candle', -78, THREE, -74.6, 0, 1],
  ['bench', -62, THREE, -68.4, 45],
  ['bench', -45, ONE, -31, 45],
  ['reach-cairn', -70, THREE, -78, 0, 0],
  ['reach-sledge', -48, THREE, -72, 30, 2],
  ['way-flag', -64.4, TOP, -18, 0, 0],
  ['way-flag', -70, ONE, -30, 0, 1],
  ['way-flag', -79.6, TWO, -50.4, 0, 0],
  ['way-flag', -58.4, THREE, -76, 0, 2],
  ['way-flag', -92, THREE, -73, 0, 0],
  ['ice-spire', -88, ONE, -29.4, 0, 2],
  ['ice-spire', -92.6, TWO, -49, 0, 0],
  ['ice-spire', -44, THREE, -84, 30, 2],
  ['ice-spire', -58, THREE, -89, 0, 0],
  ['reach-pine', -76, TOP, -18, 0, 0],
  ['reach-pine', -80.6, TOP, -21, 0, 2],
  ['reach-pine', -44, ONE, -29, 0, 1],
  ['reach-pine', -66, THREE, -84, 0, 2],
  ['reach-pine', -42, TWO, -60, 0, 0],
];
const WAY: readonly Corner[] = [
  [-52, -10],
  [-60, -22],
  [-60, -29],
  [-70, -31.4],
  [-84, -41],
  [-84, -49],
  [-76, -56],
  [-56, -57],
  [-54, -61],
  [-54, -69],
  [-62, -76],
  [-82, -77],
  [-100, -76],
];
const standing = [...LAMPS, ...THINGS];
const over = (outline: readonly (readonly number[])[]) => line(outline);
const STREWN: readonly Row[] = (
  [
    [foot, [arm1], TOP, 16, 197],
    [arm1, [arm2], ONE, 24, 198],
    [arm2, [arm3], TWO, 24, 199],
    [arm3, [], THREE, 34, 200],
  ] as const
).flatMap(([area, above, y, count, seed]) =>
  strewn(
    {
      area: over(area),
      avoid: [
        ...above.map(over),
        ...lane(WAY, 1.8),
        CHUTE,
        ...FLIGHTS.map(({ x, z }) => clear(x, z + 2, 2.4, 4.4)),
      ],
      y,
      count,
      seed,
      models: [
        ['snow-drift', 3],
        ['snow-stone', 4],
        ['frost-fern', 3],
        ['reach-pine', 3],
        ['ice-spire', 4],
      ],
    },
    standing,
  ),
);
const gaps = FLIGHTS.map(flightGap);
/** On to the hand. */
const WEST = { x: -100, z: -75, width: 1, depth: 19.6 };

export const ARM: PlacePart = {
  id: 'arm',
  box: [-100, -100, -20, -10],
  shore: [],
  cliffs: [['isle-frostspire-reach-arm', 0, 0, 0]],
  walkways: FLIGHTS.map(flightRow),
  lamps: [...LAMPS, ...BEACONS.arm],
  things: [...THINGS, ...STREWN],
  land: { shoulder: line(foot) },
  walls: [
    ...edgeWalls(line(foot), [{ x: -62, z: -10, width: 43.6, depth: 1 }, WEST]),
    ...[arm1, arm2, arm3].flatMap((shelf) => edgeWalls(line(shelf), [...gaps, WEST])),
    ...FLIGHTS.flatMap((flight) => sideWalls(flightSides(flight), 'z')),
    // Nobody walks on the slide's bed: they would not stay on it long.
    [
      [-38, -12],
      [-38, -76],
      [-29, -76],
    ],
  ],
  waters: [],
  terraces: [
    { y: THREE, outline: line(arm3) },
    { y: TWO, outline: line(arm2) },
    { y: ONE, outline: line(arm1) },
    { y: TOP, outline: line(foot) },
  ],
  hazards: [
    // The first stairs, and all that is over them.
    {
      kind: 'cold',
      grade: 2,
      name: 'his arm',
      outline: [
        [-100, -100],
        [-20, -100],
        [-20, -24],
        [-100, -24],
      ],
    },
    {
      kind: 'cold',
      grade: 1,
      name: 'the foot of his arm',
      outline: [
        [-100, -24],
        [-20, -24],
        [-20, -10],
        [-100, -10],
      ],
    },
  ],
  sounds: [
    { effect: 'marrowHum', x: -88, z: -56, every: { least: 8, most: 18 }, size: 1 },
    { effect: 'creak', x: -34, z: -50, every: { least: 14, most: 32 }, size: 2 },
  ],
};
