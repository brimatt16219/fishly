import { innThings } from '../../maps/innThings.ts';
import { postThings } from '../../maps/postThings.ts';
import type { PlacePart } from '../types.ts';
import {
  AT_TOWN,
  banks,
  barrier,
  clear,
  LEVEL,
  line,
  type Row,
  reachOf,
  SHAPE,
  sown,
  WATER,
  waysOf,
} from './shape.ts';

/**
 * Under the Leaf: a landing, a market and six houses, all beneath one leaf on
 * poles. It rains on it and beside it and never under it. The river goes by on
 * its right, brown as tea, and any rod is good enough for that.
 */
const { town: Y, sand: SAND } = LEVEL;
const { x: LX, z: LZ, y: HIGH } = SHAPE.leaf;

/** The clock of the town, on the square, and where its float goes: from the foot of its slot to the top. */
export const CLOCK = { x: -4.2, z: 72.4, y: Y, from: 1.0, to: 3.5 } as const;

const LAMPS: readonly Row[] = [
  ['great-leaf-lamps', LX, HIGH, LZ, 0, 0],
  ['great-leaf-lamps', LX, HIGH, LZ, 0, 1],
  ['drip-house', -24.5, Y, 67.4, 45, 0],
  ['drip-house', -16, Y, 60.8, 22, 1],
  ['drip-house', 1.6, Y, 61.6, 12, 2],
  ['drip-house', 11.4, Y, 68.6, 8, 0],
  ['drip-house', -28.6, Y, 80.6, 76, 1],
  ['drip-house', -23.4, Y, 93.4, 62, 2],
  ['bit-lamp-post', -10.6, SAND, 111.2, 0, 0],
  ['bit-lamp-post', -5.8, Y, 103, 0, 1],
  ['bit-lamp-post', 22.8, Y, 80.8, 0, 0],
  ['bit-lamp-post', 47.6, Y, 73, 0, 1],
  ['bit-lamp-post', -5.6, Y, 50.6, 0, 0],
];

const STALLS: readonly Row[] = [
  // The buyer's boards, wet since anybody can remember.
  ['stall-awning', 3.4, Y, 87.2, 20],
  ['stall-umbrella', -17.4, Y, 86, 40],
  ['stall-shelves', -17.2, Y, 72.4, 40],
  ['stall-cart', 9.4, Y, 75.6, -8],
];

const THINGS: readonly Row[] = [
  ...postThings('swelter'),
  ...innThings('swelter'),
  // The leaf itself is the page's, which opens it over whoever is under it.
  ['great-leaf-veins', LX, HIGH, LZ, 0],
  ['great-leaf-stalk', LX - 0.2, Y, 58.4, 0],
  ['leaf-prop', -30.4, Y, 71, 80, 0],
  ['leaf-prop', -27.6, Y, 88.4, 50, 1],
  ['leaf-prop', -15.6, Y, 97.4, 20, 0],
  ['leaf-prop', 1.4, Y, 96.6, -20, 1],
  ['leaf-prop', 12.6, Y, 86.4, -50, 0],
  ['leaf-prop', 14.6, Y, 72.6, -80, 1],
  ['leaf-prop', 8.4, Y, 62.2, 40, 0],
  ['leaf-prop', -24, Y, 61.6, -40, 0],
  ['drip-clock', CLOCK.x, Y, CLOCK.z, 24],
  ...STALLS,
  ['town-parasol', -13.4, Y, 90.8, 0, 0],
  ['bit-table', -12.9, Y, 91.6, 20, 0],
  ['bit-chair', -14.2, Y, 91.2, 110, 0],
  ['bit-chair', -11.8, Y, 92.4, 250, 1],
  ['town-parasol', 15.6, Y, 80.8, 0, 0],
  ['bit-stool', 16.6, Y, 81.4],
  ['bit-stool', 14.8, Y, 81.8],
  ['town-parasol', -21.4, Y, 74.2, 0, 2],
  ['town-parasol', 6.2, Y, 65.8, 30, 2],
  ['town-parasol', -1.4, Y, 94.4, 60, 1],
  ['town-parasol', -11.6, Y, 105.4, 160, 1],
  ['town-parasol', 19.6, Y, 75.6, 200, 1],
  // The mender's corner, by the landing: hers, other people's, and what is left of some.
  ['town-parasol', -15.8, Y, 103.6, 0, 0],
  ['town-parasol', -17.6, Y, 105, 0, 2],
  ['bit-basket', -13, Y, 104.6, 0, 0],
  ['bit-crate', -17.8, Y, 102.8, 20, 1],
  // Clutter of a market where nothing has ever been dry.
  ['bit-fish-plate', 3.1, Y + 0.92, 87.1, 40],
  ['bit-tub', 6, Y, 88.8, 30],
  ['bit-crate', 1, Y, 88.8, 12, 0],
  ['bit-crate', 0.4, Y, 87.9, 50, 2],
  ['bit-bucket', 5.4, Y, 86, 0, 0],
  ['bit-teapot', -17.2, Y + 0.92, 85.9, 30],
  ['bit-mugs', -16.7, Y + 0.92, 86.3, 0],
  ['bit-bottles', -17.4, Y + 0.92, 72.3, 40, 0],
  ['bit-jar', -16.6, Y + 0.92, 72.7, 0, 1],
  ['bit-pot-plant', 9.2, Y + 0.92, 75.5, 0, 0],
  ['bit-basket', 11.2, Y, 76.6, 0, 1],
  ['bit-sack', -19.6, Y, 72.6, 0, 0],
  ['bit-washing', -21.8, Y + 2.2, 84.6, 80, 0],
  ['bit-washing', 6.6, Y + 2.4, 69.6, 20, 1],
  ['bit-signpost', -5.7, Y, 98, 30, 0],
  ['bit-board', -11, Y, 100.2, 30, 0],
  ['bit-board', 21.8, Y, 76.2, 60, 1],
  ['bit-rug', -8, Y + 0.02, 84.6, 0, 0],
  ['bit-tub', -27, Y, 76.4, 0],
  ['bit-pot-plant', -21, Y, 66.4, 0, 2],
  ['bit-pot-plant', 5, Y, 63.2, 0, 1],
  ['bit-pot-plant', -12.8, Y, 62.8, 0, 0],
  ['bit-keg', 14.6, Y, 71.2, 20, 0],
  ['bit-keg', 15.5, Y, 70.6, 0, 1],
  ['bench', 23.4, Y, 83.4, -70],
  ['bench', -12.6, Y, 80.4, 100],
  ['bench', -2.6, Y, 81.2, 200],
  // By the water: somebody fishes here every day.
  ['bit-bucket', 22.8, Y, 84.8, 0, 1],
  ['bit-stool', 23.6, Y, 73.4],
  ['bit-fish-line', 20.2, Y, 70.6, 70],
  ['same-frog', -26.4, Y, 98.6, 50, 0],
  // On the beach.
  ['bit-lobster-pot', -15.2, SAND, 110.6, 20, 0],
  ['bit-coil', -11.8, SAND, 112],
  ['bit-float', -2.6, SAND, 111.4, 0, 0],
  ['rowboat', -23.6, SAND, 107.6, 120, 0],
  ['bit-oars', -21, SAND, 108.4, 30],
  ['ruin-post', 8.4, Y, 104, 20, 1, 1, 0, 'rust'],
  ['ruin-block', 12, Y, 101.4, 40, 1, 1, 0, 'rust'],
  // The far bank.
  ['ruin-pillar-broken', 50.6, Y, 80, 0, 1, 1, 0, 'rust'],
  ['ruin-wall-end', 51.6, Y, 60, 80, 1, 1, 0, 'rust'],
  ['bench', 41.4, Y, 74.8, 110],
  ['bit-signpost', 47.4, Y, 51.4, 20, 1],
];

const WAYS = waysOf('town');
const standing: readonly Row[] = [...LAMPS, ...THINGS];
const HOUSES = [
  clear(LX, LZ, 21, 16),
  clear(-8, 108, 8, 8),
  clear(-24, 92, 5),
  clear(24, 79, 4, 9),
];
const GROWN = sown(
  {
    area: line(SHAPE.town),
    y: Y,
    count: 190,
    seed: 661,
    ways: WAYS,
    avoid: [...HOUSES, line(SHAPE.river.town.outline)],
    seeds: [
      { model: 'steam-tree', variant: 1, room: 3, often: 1 },
      { model: 'steam-paddle', variant: 2, room: 2.3, often: 2 },
      { model: 'steam-paddle', variant: 1, room: 1.4, often: 3 },
      { model: 'steam-fan', variant: 2, room: 2, often: 1.4 },
      { model: 'steam-leaf', variant: 1, room: 1.5, often: 3 },
      { model: 'steam-fern', variant: 1, room: 1.2, often: 6 },
      { model: 'steam-fern', variant: 0, room: 0.6, often: 6 },
      { model: 'steam-leaf', variant: 0, room: 0.6, often: 5 },
    ],
  },
  standing,
);
const EAST = sown(
  {
    area: line(SHAPE.townEast),
    y: Y,
    count: 84,
    seed: 662,
    ways: WAYS,
    avoid: [line(SHAPE.river.town.outline)],
    seeds: [
      { model: 'steam-tree', variant: 2, room: 4, often: 1 },
      { model: 'steam-paddle', variant: 2, room: 2.2, often: 2 },
      { model: 'steam-fern', variant: 2, room: 2, often: 2 },
      { model: 'steam-fern', variant: 1, room: 1.1, often: 5 },
      { model: 'steam-leaf', variant: 1, room: 1.3, often: 3 },
      { model: 'steam-fern', variant: 0, room: 0.6, often: 6 },
      { model: 'steam-bloom', variant: 0, room: 0.6, often: 1.4 },
    ],
  },
  standing,
);
/** Under the leaf itself only what bears the shade. */
const SHADE = sown(
  {
    area: clear(LX, LZ, 21, 16),
    y: Y,
    count: 34,
    seed: 663,
    ways: WAYS,
    half: 2,
    avoid: [clear(-8, 80, 9, 7)],
    seeds: [
      { model: 'steam-fern', variant: 0, room: 0.7, often: 5 },
      { model: 'steam-leaf', variant: 0, room: 0.7, often: 4 },
      { model: 'steam-leaf', variant: 1, room: 1.4, often: 1 },
    ],
  },
  standing,
);

export const TOWN: PlacePart = {
  id: 'town',
  box: [-52, AT_TOWN, 58, 124],
  givesWay: true,
  shore: [['isle-swelter-town', 0, 0, 0]],
  walkways: [
    ['dock-straight', -8, 0, 114.8],
    ['dock-straight', -8, 0, 117.8],
    ['dock-end', -8, 0, 121.1],
    ['ruin-steps', -8, Y, AT_TOWN + 0.675, 0, 1, 1, 0, 'rust'],
    ['ruin-steps', 45.6, Y, AT_TOWN + 0.675, 0, 0, 1, 0, 'rust'],
  ],
  lamps: LAMPS,
  things: [...THINGS, ...GROWN, ...EAST, ...SHADE],
  land: { sand: line(SHAPE.townSand), town: line(SHAPE.town), farBank: line(SHAPE.townEast) },
  // Its banks, and the brink where it falls to the sea.
  walls: [
    ...banks('town'),
    ...barrier([
      [33.4, 101],
      [41, 101],
    ]),
  ],
  // Leaves as large as sails, two stones that say what this is, and what has gone adrift.
  afloat: [
    ['ruin-post', -25, -0.6, 126.4, 30, 1, 1.5, 0, 'rust'],
    ['ruin-post', 9, -0.6, 128.6, 30, 0, 1.5, 0, 'rust'],
    ['steam-pad', -31, 0, 117, 40, 2, 1.2],
    ['steam-pad', -36.6, 0, 112, 200, 1, 1.2],
    ['steam-pad', -18.6, 0, 121, 90, 2],
    ['steam-pad', -44, 0, 108, 300, 2, 1.1],
    ['steam-pad', 2.4, 0, 120.6, 130, 1, 1.2],
    ['steam-pad', 14, 0, 120, 10, 2, 1.2],
    ['steam-pad', 20.4, 0, 115.4, 260, 1],
    ['steam-pad', 27, 0, 121.6, 170, 2],
    ['steam-pad', -52.6, 0, 97, 80, 2, 1.2],
    ['steam-pad', -56, 0, 90, 210, 1],
    ['steam-pad', 45, 0, 106, 60, 1, 1.1],
    ['steam-pad', 58, 0, 101.6, 310, 2],
    ['steam-pad', -14, 0, 132, 20, 1],
    ['town-parasol', 17.6, 0.2, 127, 60, 1],
  ],
  waters: [
    {
      habitat: 'pad-shade',
      outline: [
        [-66, 54],
        [-68, 84],
        [-54, 112],
        [-34, 126],
        [-8, 130],
        [20, 128],
        [46, 118],
        [66, 100],
        [72, 74],
        [70, 52],
        [57, 52],
        [57, 86],
        [40, 101],
        [0, 112],
        [-40, 98],
        [-50, 72],
        [-46, 52],
      ],
    },
  ],
  pools: [reachOf('town')],
  falls: [{ x: 37.2, z: 101.05, out: 0.8, from: WATER.town + 0.04, to: 0, width: 6.8 }],
  terraces: [
    { y: Y, outline: line(SHAPE.town) },
    { y: Y, outline: line(SHAPE.townEast) },
  ],
  sounds: [
    { effect: 'drip', x: -8, z: 78, every: { least: 3, most: 8 }, size: 1 },
    { effect: 'drip', x: 12, z: 92, every: { least: 4, most: 10 }, size: 1 },
    { effect: 'gutterRuns', x: -20, z: 70, every: { least: 9, most: 21 }, size: 1 },
  ],
  blocking: {
    'great-leaf-stalk': 1,
    'leaf-prop': 1,
    'drip-house': 1,
    'drip-clock': 1,
    'town-parasol': 1,
    'root-stair': 1,
    'same-frog': 1,
    'stone-stand': 1,
    'hush-chair': 1,
    'cracked-jar': 1,
    'night-flower': 1,
    'night-vine': 1,
    'asking-hall': 1,
  },
};
