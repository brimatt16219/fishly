import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import {
  barrier,
  boxOf,
  clear,
  groundOf,
  grown,
  LEVEL,
  landOf,
  line,
  type Outline,
  type Row,
  SHAPE,
  WATER,
} from './shape.ts';

/**
 * Daylight itself: a round lake in which the last light of the old world lies,
 * and the High Shelf over it, where only what flies comes. Round its bank there
 * are thirteen hollows, each trodden by one beast; the seventh is grown over.
 */
const Y = LEVEL.ground;
const LAKE: Outline = line(SHAPE.lake);
const DEEP: Outline = line(SHAPE.deep);

/** The foot of the cliff comes down into the water: between these two nobody goes round it. */
const FOOT: readonly Outline[] = [
  [
    [-14, -33.2],
    [-15.2, -18.2],
  ],
  [
    [14, -33.2],
    [15.2, -18.2],
  ],
];

const { hollow } = SHAPE;
const BY_THE_LAKE: readonly Row[] = [
  ['day-hollow', hollow.x, Y, hollow.z, 0],
  ['bench', 9.6, Y, 27.6, 200],
  ['day-flag', 6.4, Y, 25.8, 60],
  // What has been brought to the hollow over the years, and left at its edge.
  ['day-stone-ring', -5.6, Y, 24.8, 0],
];
const GROWN_BY_IT = grown(
  'lake',
  {
    count: 150,
    seed: 6920,
    // The bank itself is kept low, so that the ring is seen from everywhere.
    avoid: [LAKE, clear(hollow.x, hollow.z, 6, 5), clear(0, -26, 14, 5)],
    seeds: [
      { model: 'dawn-fern', variant: 0, room: 0.7, often: 8 },
      { model: 'dawn-fern', variant: 1, room: 1.2, often: 4 },
      { model: 'dawn-curl', variant: 1, room: 0.8, often: 2 },
      { model: 'dawn-curl', variant: 0, room: 0.5, often: 3 },
      { model: 'dawn-cushion', variant: 1, room: 0.8, often: 3 },
      { model: 'dawn-cushion', variant: 2, room: 1.1, often: 2 },
      { model: 'dawn-rush', variant: 0, room: 0.7, often: 3 },
      { model: 'dawn-cycad', variant: 0, room: 0.9, often: 1.4 },
      { model: 'dawn-treefern', variant: 1, room: 2.4, often: 0.8 },
    ],
  },
  BY_THE_LAKE,
);

export const LAKE_PART: PlacePart = {
  id: 'lake',
  box: boxOf('lake'),
  givesWay: true,
  shore: [['isle-old-daylight-lake', 0, 0, 0]],
  things: [...BY_THE_LAKE, ...GROWN_BY_IT],
  land: landOf('lake'),
  walls: [...barrier([...LAKE, ...LAKE.slice(0, 1)]), ...FOOT.flatMap((one) => barrier(one))],
  waters: [],
  // The deep first: of two that lie over each other the first counts.
  pools: [
    { habitat: 'daylight-deep', y: WATER.lake, outline: DEEP, comesAndGoes: true },
    { habitat: 'daylight-lake', y: WATER.lake, outline: LAKE, comesAndGoes: true },
  ],
  terraces: [groundOf('lake')],
  sounds: [
    { effect: 'lightHums', x: 0, z: 14, every: { least: 6, most: 15 }, size: 1 },
    { effect: 'fernDrips', x: -30, z: 30, every: { least: 6, most: 16 }, size: 1 },
  ],
};

const TOP: Outline = line(SHAPE.shelfTop);
const RIDGE: Outline = line(SHAPE.ridge);
const HIGH = LEVEL.shelf;
/** Left clear for the door of the Honey Mine, at the foot of the cliff (task 5.69.4). */
export const MINE_DOOR: Corner = [27.4, -42.4];

const ON_THE_LEDGE: readonly Row[] = [
  ['day-mine-door', MINE_DOOR[0], Y, MINE_DOOR[1], 0],
  ['day-roots', -18.6, Y, -40.1, -39],
  ['day-nest', 15.4, HIGH, -55.6, 40, 1],
  ['day-nest', -17.6, HIGH, -57.2, 160, 1],
  ['bench', 0, HIGH, -39.6, 0],
  ['day-flag', 9.6, HIGH, -31, 20],
  ['day-ribs', 1.6, HIGH, -57.6, 90, 1],
];
const AT_ITS_FOOT = grown(
  'shelf',
  {
    count: 74,
    seed: 6930,
    avoid: [TOP, RIDGE, clear(...MINE_DOOR, 4.5), clear(-21.4, -36.6, 2.4)],
    seeds: [
      { model: 'dawn-treefern', variant: 1, room: 2.4, often: 2 },
      { model: 'dawn-treefern', variant: 0, room: 1.6, often: 2 },
      { model: 'dawn-scale', variant: 1, room: 2, often: 1.4 },
      { model: 'dawn-fern', variant: 1, room: 1.2, often: 5 },
      { model: 'dawn-fern', variant: 0, room: 0.7, often: 5 },
      { model: 'dawn-cushion', variant: 1, room: 0.8, often: 2 },
    ],
  },
  ON_THE_LEDGE,
);
const ABOVE = grown(
  'shelf',
  {
    area: TOP,
    y: HIGH,
    count: 46,
    seed: 6931,
    avoid: [clear(0, -33, 13, 6), clear(-16.9, -40.6, 3), clear(0, -45, 4, 8)],
    seeds: [
      { model: 'dawn-cushion', variant: 2, room: 1.1, often: 3 },
      { model: 'dawn-cushion', variant: 0, room: 0.5, often: 4 },
      { model: 'dawn-fern', variant: 0, room: 0.7, often: 5 },
      { model: 'dawn-curl', variant: 0, room: 0.5, often: 3 },
      { model: 'dawn-rush', variant: 0, room: 0.7, often: 2 },
    ],
  },
  ON_THE_LEDGE,
);

export const HIGH_SHELF: PlacePart = {
  id: 'shelf',
  box: boxOf('shelf'),
  givesWay: true,
  shore: [['isle-old-daylight-shelf', 0, 0, 0]],
  cliffs: [['isle-old-daylight-shelf-high', 0, 0, 0]],
  things: [...ON_THE_LEDGE, ...AT_ITS_FOOT, ...ABOVE],
  land: landOf('shelf'),
  walls: [
    ...barrier([...TOP, ...TOP.slice(0, 1)]),
    ...barrier([
      [28, -58],
      [30, -62],
      [31, -77.6],
    ]),
    ...barrier([
      [-28, -58],
      [-30, -62],
      [-30, -80.4],
    ]),
  ],
  waters: [],
  terraces: [{ y: LEVEL.ridge, outline: RIDGE }, { y: HIGH, outline: TOP }, groundOf('shelf')],
  sounds: [{ effect: 'ledgeWind', x: 0, z: -46, every: { least: 7, most: 17 }, size: 1 }],
};
