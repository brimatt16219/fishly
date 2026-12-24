import type { PlacePart } from '../types.ts';
import { greatJugs, jugWalls, smallJugs } from './jugs.ts';
import {
  AT_COURT,
  barrier,
  clear,
  LEVEL,
  line,
  type Opening,
  RIVER,
  type Row,
  SHAPE,
  sideWalls,
  sown,
  stairGap,
  WATER,
  waysOf,
} from './shape.ts';

/**
 * The Asking: a wide wet court, a pool as clear as glass, and a temple whose
 * roof is an umbrella turned up to catch what it asks for. When it rains the
 * bowl runs over, and every step of it at once becomes a waterfall. Behind each
 * of its five doors (`ASKING.doors`) lies a room (`../../insides/swelterInsides.ts`).
 */
const Y = LEVEL.court;
const { stairs } = SHAPE;

/** Where the temple stands, and its heights: what of it water runs over is drawn by the page. */
export const ASKING = {
  x: 2,
  /** The front of its lowest step, the back of the highest, and the middle of its hall. */
  foot: -88,
  head: -94.5,
  hall: -99,
  floor: Y + 2.5,
  bowl: { z: -100.4, y: Y + 9.5, radius: 9.3 },
  /** The five doors, from the left: drizzle, downpour, steam, dew, and the one nobody has read. */
  doors: [0, 1, 2, 3, 4].map((i) => ({ x: 2 - 12 + (i + 0.5) * 4.8, z: -95 })),
} as const;
const STONES: Opening = { x: 2, z: -76.2, width: 1.9, depth: 14 };

const LAMPS: readonly Row[] = [
  ['bit-lamp-brazier', -8.6, Y, -86.4],
  ['bit-lamp-brazier', 12.6, Y, -86.4],
  ['hush-chair', -13.4, Y, -79.6, 60],
  ['bit-lamp-post', -6.6, Y, -55.4, 0, 1],
];
const THINGS: readonly Row[] = [
  ['asking-hall', ASKING.x, ASKING.floor, ASKING.hall, 0, 0],
  ['asking-hall', ASKING.x, ASKING.floor, ASKING.hall, 0, 1],
  ['asking-doors', ASKING.x, ASKING.floor, ASKING.hall, 0, 0],
  ['asking-doors', ASKING.x, ASKING.floor, ASKING.hall, 0, 1],
  ['asking-bowl', ASKING.x, ASKING.bowl.y, ASKING.bowl.z, 0, 0],
  ['asking-bowl', ASKING.x, ASKING.bowl.y, ASKING.bowl.z, 0, 1],
  // Spouts at the ends of the steps.
  ['asking-spout', -14.6, Y, -89.4, 0, 0],
  ['asking-spout', 18.6, Y, -89.4, 0, 1],
  // The way to it, between pillars, most of which stand.
  ['ruin-pillar', -8.4, Y, -60, 0, 2, 1.2, 0, 'rust'],
  ['ruin-pillar', 5.4, Y, -60, 0, 1, 1.2, 0, 'rust'],
  ['ruin-pillar-broken', -8.4, Y, -66.4, 0, 1, 1.2, 0, 'rust'],
  ['ruin-pillar', 8, Y, -66.4, 0, 2, 1.2, 0, 'rust'],
  ['ruin-pillar-fallen', -14, Y, -57, 24, 1, 1.1, 0, 'rust'],
  // Its old walls at the back and to the left.
  ['ruin-wall', -30, Y, -98, 40, 1, 1, 0, 'rust'],
  ['ruin-wall-end', -27.2, Y, -101.6, 40, 1, 1, 0, 'rust'],
  ['ruin-wall-hole', -36, Y, -91, 65, 1, 1, 0, 'rust'],
  ['ruin-wall-corner', -34, Y, -94.6, 40, 1, 1, 0, 'rust'],
  ['ruin-low-wall', -37, Y, -80, 85, 1, 1, 0, 'rust'],
  ['ruin-low-wall', 27, Y, -101, 150, 1, 1, 0, 'rust'],
  ['ruin-face', -26, Y, -86, 50, 0, 1.2, 0, 'rust'],
  ['ruin-face', 34.6, Y, -92, -30, 0, 1.2, 0, 'rust'],
  ['ruin-rubble', -22, Y, -92, 0, 2, 1, 0, 'rust'],
  ['ruin-rubble', 24.6, Y, -90.4, 40, 1, 1, 0, 'rust'],
  ['stone-stand', 20.6, Y, -94.8, 20],
  // A lookout over the yard where it never rains.
  ['bench', 55.6, Y, -64.6, 60],
  ['bit-lamp-post', 53.4, Y, -61, 0, 1],
  ['ruin-post', 48.6, Y, -78.6, 40, 1, 1, 0, 'rust'],
  ['same-frog', 33.6, Y, AT_COURT - 1.6, 40, 0],
  ['bench', -36, Y, -66, 40],
  // One floor stone with each sign, trodden smooth.
  ...[0, 1, 2, 3, 4].map((i): Row => ['ruin-sign', -10 + i * 6, Y, -85, 0, i, 1, 0, 'rust']),
];
const JUGS_HERE = smallJugs('court');
const standing: readonly Row[] = [...LAMPS, ...THINGS, ...JUGS_HERE, ...greatJugs('court')];
const WAYS = waysOf('asking');
const GROWN = sown(
  {
    area: line(SHAPE.court),
    y: Y,
    count: 128,
    seed: 690,
    ways: WAYS,
    half: 1.6,
    avoid: [
      line(SHAPE.pool),
      // The floor before the temple is kept bare: nothing on it but water.
      clear(2, -92, 19, 14),
      clear(-3, -62, 11, 8),
      clear(-22, -72, 9, 8),
      clear(28, -62, 9, 5),
    ],
    seeds: [
      { model: 'steam-tree', variant: 2, room: 3.8, often: 2 },
      { model: 'steam-tree', variant: 1, room: 2.5, often: 1.6 },
      { model: 'steam-paddle', variant: 2, room: 2.1, often: 2 },
      { model: 'steam-fan', variant: 2, room: 1.9, often: 1.2 },
      { model: 'steam-fern', variant: 2, room: 1.8, often: 2 },
      { model: 'steam-fern', variant: 1, room: 1.1, often: 6 },
      { model: 'steam-fern', variant: 0, room: 0.6, often: 6 },
      { model: 'steam-leaf', variant: 1, room: 1.3, often: 3 },
      { model: 'steam-leaf', variant: 0, room: 0.6, often: 3 },
    ],
  },
  standing,
);

export const COURT: PlacePart = {
  id: 'asking',
  box: [-48, -124, 62, AT_COURT],
  givesWay: true,
  shore: [['isle-swelter-asking', 0, 0, 0]],
  cliffs: [['isle-swelter-asking-high', 0, 0, 0]],
  walkways: [
    ['asking-steps', ASKING.x, Y, ASKING.head],
    // Stones over the pool, just above it.
    ...[-71, -73.2, -75.4, -77.6, -79.8, -82].map(
      (z, i): Row => ['ruin-slab', 2, Y - 0.08, z, 0, i % 3, 0.95, 0, 'rust'],
    ),
  ],
  lamps: LAMPS,
  things: [...THINGS, ...JUGS_HERE, ...GROWN],
  land: { court: line(SHAPE.court) },
  walls: [
    ...barrier(
      [...line(SHAPE.court), line(SHAPE.court)[0] ?? [0, 0]],
      [stairGap(stairs.court, AT_COURT)],
    ),
    ...barrier(
      [...line(SHAPE.pool), line(SHAPE.pool)[0] ?? [0, 0]],
      [{ ...STONES, width: STONES.width - 0.1 }],
    ),
    ...sideWalls(STONES, 'z'),
    ...jugWalls('court'),
  ],
  waters: [],
  pools: [
    {
      habitat: RIVER,
      y: WATER.court,
      outline: line(SHAPE.pool),
      flow: line(SHAPE.courtCourse),
    },
  ],
  falls: [
    { x: 43.5, z: AT_COURT + 0.05, out: 0.6, from: WATER.court + 0.04, to: WATER.four, width: 6.4 },
  ],
  terraces: [{ y: Y, outline: line(SHAPE.court) }],
  sounds: [
    { effect: 'drip', x: 2, z: -84, every: { least: 2, most: 6 }, size: 2 },
    { effect: 'drip', x: -12, z: -74, every: { least: 4, most: 9 }, size: 1 },
  ],
};
