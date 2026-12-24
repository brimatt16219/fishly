import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import {
  AT_COURT,
  AT_FOUR,
  AT_ONE,
  AT_THREE,
  AT_TWO,
  banks,
  barrier,
  clear,
  LEVEL,
  line,
  type Outline,
  type Row,
  reachOf,
  SHAPE,
  sown,
  stair,
  stairGap,
  stairSides,
  WATER,
  waysOf,
} from './shape.ts';

/**
 * The Pitchers: four shelves of old stone, each 1.6 m over the last, and thirty
 * plants like jugs on their brinks and on that of the court above. Where each
 * jug stands is in `swelter.json` by its shelf, closer together from shelf to
 * shelf, down to the Basin. What they do is in `../../pour.ts`.
 */
const { stairs, jugs, shelves, east, river } = SHAPE;
const SHELVES = [
  { id: 'one', front: AT_ONE, back: AT_TWO },
  { id: 'two', front: AT_TWO, back: AT_THREE },
  { id: 'three', front: AT_THREE, back: AT_FOUR },
  { id: 'four', front: AT_FOUR, back: AT_COURT },
] as const;
type Shelf = (typeof SHELVES)[number]['id'] | 'court';

/** The thirty jugs, round the middle of the place: six to a shelf, from the court down. */
export const JUGS = jugs.map(([shelf, x, z]) => ({
  shelf: shelf as Shelf,
  x: x as number,
  z: z as number,
  y: LEVEL[shelf as Shelf],
}));
/** The page draws the great ones, which lean over as they are tipped. Here they only keep their room. */
export const greatJugs = (shelf: Shelf): Row[] =>
  JUGS.filter((one) => one.shelf === shelf).map(({ x, z, y }): Row => ['pour-jug', x, y, z]);
/** Small ones at the foot of the great, one to each, by turns on either side. */
export const smallJugs = (shelf: Shelf): Row[] =>
  JUGS.filter((one) => one.shelf === shelf).map(
    ({ x, z, y }, i): Row => ['steam-jug', x + (i % 2 ? 1.6 : -1.6), y, z + 0.7, i * 80, i % 2, 1],
  );
/** So near its middle nobody walks. */
const JUG_HALF = 0.8;
export const jugWalls = (shelf: Shelf): Corner[][] =>
  JUGS.filter((one) => one.shelf === shelf).map(({ x, z }) => [
    ...clear(x, z, JUG_HALF),
    [x - JUG_HALF, z - JUG_HALF],
  ]);

const LAMPS: readonly Row[] = [
  ['bit-lamp-post', -12.4, LEVEL.one, AT_ONE - 1.6, 0, 1],
  ['bit-lamp-post', 18.8, LEVEL.two, AT_TWO - 1.8, 0, 1],
  ['bit-lamp-post', -11.4, LEVEL.three, AT_THREE - 1.6, 0, 1],
  ['bit-lamp-post', 14.6, LEVEL.four, AT_FOUR - 1.6, 0, 1],
];
const THINGS: readonly Row[] = [
  // The same frog, on every shelf: the same place, and hands folded the same way.
  ...SHELVES.map(({ id, front }): Row => ['same-frog', 33.6, LEVEL[id], front - 1.4, 40, 0]),
  ['bench', -20.4, LEVEL.two, AT_TWO - 4.4, 20],
  ['bench', 24.6, LEVEL.four, AT_FOUR - 5, 20],
  ['ruin-spout', 27.4, LEVEL.one, AT_TWO + 0.36, 0, 1, 1, 0, 'rust'],
  ['ruin-spout', -29, LEVEL.three, AT_FOUR + 0.36, 0, 0, 1, 0, 'rust'],
  ['ruin-rubble', 0.8, LEVEL.three, AT_FOUR + 2, 0, 1, 1, 0, 'rust'],
  ['ruin-pillar-broken', -38.6, LEVEL.two, AT_TWO - 5, 0, 0, 1, 0, 'rust'],
  ['ruin-pillar', 34.6, LEVEL.three, AT_THREE - 7.6, 0, 1, 1, 0, 'rust'],
  ['town-parasol', 17.6, LEVEL.two, AT_TWO - 7.4, 70, 1],
];

const standing: readonly Row[] = [
  ...LAMPS,
  ...THINGS,
  ...SHELVES.flatMap(({ id }) => smallJugs(id)),
];
const GREAT = SHELVES.flatMap(({ id }) => greatJugs(id));
const GROWN = SHELVES.flatMap(({ id }, i) =>
  sown(
    {
      area: line(shelves[id]),
      y: LEVEL[id],
      count: 46,
      seed: 670 + i,
      ways: waysOf(id),
      half: 1.35,
      seeds: [
        { model: 'steam-fern', variant: 1, room: 1.1, often: 4, dye: 'lime' },
        { model: 'steam-fern', variant: 0, room: 0.55, often: 8, dye: 'lime' },
        { model: 'steam-leaf', variant: 0, room: 0.6, often: 5, dye: 'lime' },
        { model: 'steam-jug', variant: 0, room: 0.7, often: 4 },
        { model: 'steam-jug', variant: 1, room: 1, often: 1.6 },
        { model: 'steam-paddle', variant: 1, room: 1.3, often: 1.2, dye: 'lime' },
        { model: 'steam-bloom', variant: 0, room: 0.6, often: 1.6 },
      ],
    },
    [...standing, ...GREAT],
  ),
);
/** Over the river, where nobody goes: a wood that leans over the Dry Yard. */
const FAR = SHELVES.flatMap(({ id }, i) =>
  sown(
    {
      area: line(east[id]),
      y: LEVEL[id],
      count: 11,
      seed: 680 + i,
      ways: [],
      half: 0,
      seeds: [
        { model: 'steam-tree', variant: 1, room: 2.6, often: 2 },
        { model: 'steam-paddle', variant: 2, room: 2, often: 2 },
        { model: 'steam-fern', variant: 2, room: 1.7, often: 3, dye: 'lime' },
        { model: 'steam-fern', variant: 1, room: 1, often: 3, dye: 'lime' },
      ],
    },
    [],
  ),
);

const GAPS = SHELVES.map(({ id, front }) => stairGap(stairs[id], front));
const TOP = stairGap(stairs.court, AT_COURT);
/** The front of a shelf, from the cliff to the river. */
const frontOf = (id: Shelf): Outline => line(SHAPE.fronts[id]);
const mouth = (id: 'one' | 'two' | 'three' | 'four'): number =>
  line(river[id].outline)[river[id].course.length - 1]?.[0] ?? 38;

export const PITCHERS: PlacePart = {
  id: 'jugs',
  box: [-42, AT_COURT, 62, AT_ONE],
  givesWay: true,
  shore: [['isle-swelter-jugs', 0, 0, 0]],
  cliffs: [['isle-swelter-jugs-high', 0, 0, 0]],
  walkways: [
    stair(stairs.two, AT_TWO, LEVEL.one),
    stair(stairs.three, AT_THREE, LEVEL.two),
    stair(stairs.four, AT_FOUR, LEVEL.three),
    stair(stairs.court, AT_COURT, LEVEL.four),
  ],
  lamps: LAMPS,
  things: [...standing.slice(LAMPS.length), ...GROWN, ...FAR],
  land: Object.fromEntries(SHELVES.map(({ id }) => [`shelf-${id}`, line(shelves[id])])),
  walls: [
    ...SHELVES.flatMap(({ id }) => [...banks(id), ...jugWalls(id)]),
    ...SHELVES.slice(1).flatMap(({ id, front }) =>
      barrier([...frontOf(id), [mouth(id), front]], GAPS),
    ),
    ...barrier(
      [
        [-41.5, AT_ONE],
        [-41.5, AT_COURT],
        [40, AT_COURT],
      ],
      [TOP],
    ),
    ...SHELVES.slice(1).flatMap(({ id, front }) => stairSides(stairs[id], front)),
    ...stairSides(stairs.court, AT_COURT),
  ],
  waters: [],
  pools: SHELVES.map(({ id }) => reachOf(id)),
  falls: [
    { x: 43.7, z: AT_FOUR + 0.05, out: 0.6, from: WATER.four + 0.04, to: WATER.three, width: 6 },
    { x: 43.3, z: AT_THREE + 0.05, out: 0.6, from: WATER.three + 0.04, to: WATER.two, width: 6 },
    { x: 42.9, z: AT_TWO + 0.05, out: 0.6, from: WATER.two + 0.04, to: WATER.one, width: 6 },
    { x: 42.7, z: AT_ONE - 0.02, out: 0.6, from: WATER.one + 0.04, to: WATER.low, width: 6.6 },
  ],
  terraces: [...SHELVES].reverse().map(({ id }) => ({ y: LEVEL[id], outline: line(shelves[id]) })),
  sounds: [
    { effect: 'jugGlugs', x: -20, z: -14, every: { least: 7, most: 18 }, size: 1 },
    { effect: 'jugGlugs', x: 18, z: -34, every: { least: 7, most: 18 }, size: 1 },
    { effect: 'drip', x: 0, z: -26, every: { least: 4, most: 10 }, size: 1 },
  ],
};
