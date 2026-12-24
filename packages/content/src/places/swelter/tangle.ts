import type { PlacePart } from '../types.ts';
import {
  AT_ONE,
  AT_TOWN,
  banks,
  barrier,
  clear,
  LEVEL,
  line,
  type Opening,
  type Row,
  reachOf,
  SHAPE,
  sideWalls,
  sown,
  stair,
  stairGap,
  stairSides,
  WATER,
  waysOf,
} from './shape.ts';

/**
 * The Tangle: paths between walls of leaves, with ten small clearings and
 * something in each. At every parting a blue flower stands on the side that goes
 * on to the temple.
 */
const Y = LEVEL.low;
const { stairs } = SHAPE;
/** The giant that fell over the river. */
const BRIDGE: Opening = { x: 36.4, z: 18, width: 13, depth: 1.7 };
const STEPS = [stairs.town, 45.6].map((x): Opening => ({ x, z: AT_TOWN, width: 2.8, depth: 1.4 }));

const LAMPS: readonly Row[] = [
  ['bit-lamp-post', -10.6, Y, 40, 0, 1],
  ['bit-lamp-post', -4, Y, 25.6, 0, 1],
  ['bit-lamp-post', -12.6, Y, -4.6, 0, 1],
  ['bit-lamp-post', 28.8, Y, 20.6, 0, 1],
  ['bit-lamp-jar', -33.4, Y + 0.7, 35.4],
  ['bit-lamp-post', 44.6, Y, 16.2, 0, 1],
];

const THINGS: readonly Row[] = [
  // The blue flowers: wherever a way parts, on the side of the temple.
  ['steam-bloom', -12.8, Y, 29.4, 0, 1, 1.1, 0, 'navy'],
  ['steam-bloom', 3.4, Y, 20, 0, 1, 1.1, 0, 'navy'],
  ['steam-bloom', -5.8, Y, 10.6, 0, 1, 1.1, 0, 'navy'],
  ['steam-bloom', -13, Y, 1.6, 0, 1, 1.1, 0, 'navy'],
  ['steam-bloom', -5.6, Y, 45.8, 0, 1, 1, 0, 'navy'],
  // 1: a table laid for four, with leaves growing out of the plates.
  ['bit-table', -34, Y, 36.8, 20, 0],
  ['bit-chair', -35.4, Y, 37.6, 80, 0],
  ['bit-chair', -32.6, Y, 36, 250, 1],
  ['bit-chair', -33.4, Y, 38.4, 170, 0],
  ['steam-fern', -34, Y + 0.74, 36.8, 0, 0, 0.7],
  // 2: a bed under the greatest leaf of all.
  ['bit-bunk', 17, Y, 39.4, 30],
  ['steam-leaf', 14, Y, 37.8, 200, 2, 1.15],
  ['bit-books', 18.8, Y, 38, 0, 0],
  // 3: a stone face with its mouth open.
  ['ruin-face', 21.6, Y, 1.4, 30, 1, 1, 0, 'rust'],
  ['ruin-basin', 20.2, Y, 4, 0, 1, 1, 0, 'rust'],
  // 4: a door, and nothing on either side of it.
  ['ruin-jamb', -34.5, Y, 3.2, 40, 1, 1, 0, 'rust'],
  ['ruin-jamb', -32.2, Y, 1.27, 40, 0, 1, 0, 'rust'],
  ['ruin-lintel', -33.35, Y + 3.5, 2.23, 40, 1, 1, 0, 'rust'],
  // 5: where the ways meet, a well-worn stone.
  ['ruin-sign', -1, Y, 23.4, 20, 5, 1, 0, 'rust'],
  // 6: chairs round a fire that never lasted.
  ['bit-lamp-brazier', 52.4, Y, 30.4],
  ['bit-chair', 50.6, Y, 31.2, 120, 1],
  ['bit-chair', 54, Y, 31.4, 230, 0],
  ['bit-cauldron', 53.8, Y, 28.6],
  // 7: at the foot of the first stair, what is left of a gate.
  ['ruin-pillar', -13.2, Y, -2.4, 0, 2, 1, 0, 'rust'],
  ['ruin-pillar-broken', -6.6, Y, -2.4, 0, 1, 1, 0, 'rust'],
  // 8: a frog.
  ['same-frog', -26.8, Y, 22.8, 30, 0],
  ['ruin-block', -28, Y, 23.8, 20, 1, 1, 0, 'rust'],
  // 9: a boat, some way from the sea.
  ['rowboat', 48.4, Y, 22.8, 30, 1],
  ['steam-fern', 48.6, Y + 0.3, 22.8, 40, 0],
  // 10: a wall that somebody began.
  ['ruin-low-wall', -13.6, Y, 36.2, 62, 1, 1, 0, 'rust'],
  ['ruin-rubble', -11.6, Y, 33.4, 0, 1, 1, 0, 'rust'],
  // Vines over the way, roots beside it.
  ['steam-vine', -12.4, Y, 38.6, 40, 1],
  ['steam-vine', 12.4, Y, 22.4, 100, 1],
  ['steam-vine', -25.6, Y, 21, 90, 1],
  ['steam-vine', 0.4, Y, 14, 20, 1],
  ['steam-vine', -39, Y, 16.6, 95, 1],
  ['steam-roots', -20.2, Y, 26.2, 40, 1],
  ['steam-roots', 7, Y, 19.6, 10, 1],
  ['steam-roots', -7.4, Y, 17.4, 70, 2],
  ['bit-signpost', -2.8, Y, 24.8, 60, 1],
  ['bench', 58.6, Y, 16.2, 200],
];

/** The thickets that shut in the way, along the sides away from the first camera. */
const HEDGES: readonly Row[] = [
  ['steam-hedge', -19.4, Y, 39.4, 55, 2],
  ['steam-hedge', -21.6, Y, 34.6, 100, 1],
  ['steam-hedge', -5.6, Y, 36.4, 120, 1],
  ['steam-hedge', -4.4, Y, 31, 100, 0],
  ['steam-hedge', 4.4, Y, 28, 160, 0],
  ['steam-hedge', -5.6, Y, 20, 100, 1],
  ['steam-hedge', -16.6, Y, 20.4, 30, 1],
  ['steam-hedge', 13, Y, 17.4, 10, 1],
  ['steam-hedge', 21.4, Y, 14.6, 20, 1],
  ['steam-hedge', 13.6, Y, 9.4, 160, 0],
  ['steam-hedge', -20, Y, -1, 5, 1],
  ['steam-hedge', 25.4, Y, -2.6, 84, 1],
  ['steam-hedge', -14.6, Y, 9.6, 110, 1],
  ['steam-hedge', -33.6, Y, 12.6, 20, 1],
  ['steam-hedge', -29, Y, 25.6, 170, 0],
  ['steam-hedge', 26, Y, 24.4, 160, 0],
  ['steam-hedge', 51.4, Y, 12, 40, 1],
  ['steam-hedge', 50.8, Y, 36.6, 85, 1],
];

/**
 * The Basin, at the foot of the shelves: six lengths of one trough, each under a
 * jug of the lowest shelf (`../../pour.ts`). One fishes it from the south.
 */
const BASIN_THINGS: readonly Row[] = [
  ['bit-lamp-post', -7.4, Y, 0.2, 0, 1],
  ['bit-lamp-post', 20.6, Y, -0.6, 0, 1],
  ['bench', 3.6, Y, 5.4, 184],
  ['steam-jug', -8, Y, -6.6, 40, 1, 1.1],
  ['steam-jug', 21.6, Y, -6.4, 200, 1, 1.1],
];
const BASIN = line(SHAPE.basin);
const WAYS = waysOf('tangle');
const standing: readonly Row[] = [...LAMPS, ...THINGS, ...HEDGES, ...BASIN_THINGS];
const CLEARINGS = [
  clear(-33, 38, 3.4, 2.8),
  clear(16, 38.6, 3.4, 2.8),
  clear(20, 3, 3.4),
  clear(-32, 4, 3.2),
  clear(52, 30, 3),
  clear(46.4, 20.4, 3),
  clear(-10, -5.4, 3.4, 2.4),
  clear(6.75, -1.8, 15.2, 6.4),
  clear(...([BRIDGE.x, BRIDGE.z, 9, 2.4] as const)),
];
const SEEDS = [
  { model: 'steam-tree', variant: 2, room: 3.8, often: 1.5 },
  { model: 'steam-tree', variant: 1, room: 2.6, often: 1.6 },
  { model: 'steam-paddle', variant: 2, room: 2.2, often: 2.2 },
  { model: 'steam-fan', variant: 2, room: 2, often: 1.4 },
  { model: 'steam-leaf', variant: 1, room: 1.4, often: 4 },
  { model: 'steam-paddle', variant: 1, room: 1.4, often: 2.6 },
  { model: 'steam-fern', variant: 2, room: 1.9, often: 3 },
  { model: 'steam-fern', variant: 1, room: 1.1, often: 8 },
  { model: 'steam-fern', variant: 0, room: 0.55, often: 9 },
  { model: 'steam-leaf', variant: 0, room: 0.6, often: 6 },
  { model: 'steam-bloom', variant: 0, room: 0.6, often: 1.2 },
] as const;
const WEST = sown(
  {
    area: line(SHAPE.tangleWest),
    y: Y,
    count: 380,
    seed: 664,
    ways: WAYS,
    avoid: CLEARINGS,
    seeds: SEEDS,
  },
  standing,
);
const EAST = sown(
  {
    area: line(SHAPE.tangleEast),
    y: Y,
    count: 84,
    seed: 665,
    ways: WAYS,
    avoid: CLEARINGS,
    seeds: SEEDS,
  },
  standing,
);

export const TANGLE: PlacePart = {
  id: 'tangle',
  box: [-42, AT_ONE, 62, AT_TOWN],
  givesWay: true,
  shore: [['isle-swelter-tangle', 0, 0, 0]],
  walkways: [['log-bridge', BRIDGE.x, Y + 0.05, BRIDGE.z], stair(stairs.one, AT_ONE, Y)],
  lamps: LAMPS,
  things: [...THINGS, ...HEDGES, ...BASIN_THINGS, ...WEST, ...EAST],
  land: { tangle: line(SHAPE.tangleWest), farTangle: line(SHAPE.tangleEast) },
  walls: [
    ...banks('low', [{ ...BRIDGE, depth: BRIDGE.depth - 0.1 }]),
    ...sideWalls(BRIDGE, 'x'),
    ...barrier(
      [
        [-42, AT_TOWN],
        [30.4, AT_TOWN],
      ],
      STEPS,
    ),
    ...barrier(
      [
        [37.4, AT_TOWN],
        [56, AT_TOWN],
        [62, 44],
      ],
      STEPS,
    ),
    ...barrier(
      [
        [-42, AT_ONE],
        [38.4, AT_ONE],
      ],
      [stairGap(stairs.one, AT_ONE)],
    ),
    ...barrier([
      [47, AT_ONE],
      [62, AT_ONE],
    ]),
    ...stairSides(stairs.one, AT_ONE),
    ...barrier(BASIN),
  ],
  waters: [],
  pools: [reachOf('low'), { habitat: 'basin', y: WATER.basin, outline: BASIN }],
  falls: [
    { x: 33.9, z: AT_TOWN + 0.05, out: 0.7, from: WATER.low + 0.04, to: WATER.town, width: 6.4 },
  ],
  terraces: [
    { y: Y, outline: line(SHAPE.tangleWest) },
    { y: Y, outline: line(SHAPE.tangleEast) },
  ],
  sounds: [
    { effect: 'drip', x: -14, z: 30, every: { least: 3, most: 9 }, size: 1 },
    { effect: 'drip', x: 8, z: 8, every: { least: 4, most: 9 }, size: 1 },
    { effect: 'frogSays', x: -26.8, z: 22.8, every: { least: 14, most: 34 }, size: 1 },
    { effect: 'frogSays', x: 34, z: 34, every: { least: 12, most: 30 }, size: 1 },
  ],
};
