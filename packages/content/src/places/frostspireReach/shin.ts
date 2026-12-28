import { campThings } from '../../maps/campThings.ts';
import type { Corner } from '../../types.ts';
import { LARDER_DOOR } from '../larderDoor.ts';
import type { PlacePart } from '../types.ts';
import { BEACONS } from './beacons.ts';
import {
  edgeWalls,
  LEVEL,
  lane,
  line,
  type Opening,
  type Row,
  SHAPE,
  sideWalls,
  strewn,
} from './frame.ts';

/**
 * The Shin Road: two bones laid over a crevasse, with a pillar of ice to rest
 * on half way and green water far below. One fishes down past the rails, on a
 * very long line. Its bones run along x, which is up the screen and to the left.
 */
const { top: TOP, crag: CRAG, green: GREEN, sill: SILL } = LEVEL;
const { east, west, stack, crag, floor, sill, pool } = SHAPE.shin;
const [EAST, WEST, STACK] = [line(east), line(west), line(stack)];

/** The four lengths of bone, by their middles, as long and as wide as one can walk on them. */
const BONES: readonly (Opening & { model: string; variant: number })[] = [
  { model: 'shin-bone', x: 47.4, z: 25, width: 20.6, depth: 3.5, variant: 0 },
  { model: 'shin-bone', x: 12.4, z: 25, width: 20.6, depth: 3.5, variant: 1 },
  { model: 'shin-splint', x: 47.6, z: 35, width: 17, depth: 1.8, variant: 0 },
  { model: 'shin-splint', x: 12.8, z: 35.4, width: 18.6, depth: 1.8, variant: 1 },
];
const GAPS = BONES.flatMap(({ x, z, width, depth }): Opening[] =>
  [-1, 1].map((side) => ({ x: x + (side * width) / 2, z, width: 4.4, depth: depth - 0.1 })),
);

const LAMPS: readonly Row[] = [
  ...campThings('camp-one'),
  ...campThings('camp-two'),
  ...campThings('camp-three'),
  ['climber-hut', 63.4, TOP, 13, 40, 0],
  ['climber-hut', 31.4, TOP, 17.4, 32, 1],
  ['climber-hut', -5.6, TOP, 13.4, 44, 2],
  ['reach-brazier', 63.4, TOP, 18.4],
  ['reach-brazier', 28.6, TOP, 29.6],
  ['reach-brazier', -5.4, TOP, 19],
  ['snow-lamp', 58.6, TOP, 21.6, 0],
  ['snow-lamp', 36.4, TOP, 28.2, 0],
  ['snow-lamp', 24.4, TOP, 29.8, 0],
  ['snow-lamp', 1, TOP, 21.8, 0],
  ['snow-lamp', -12.4, TOP, 30, 0],
  ['snow-lamp', 60, TOP, 38.6, 0],
  ['snow-lamp', 1.4, TOP, 40, 0],
];
const THINGS: readonly Row[] = [
  // The ropes along the bones, which their walls are for.
  ...[47.4, 12.4].flatMap((x): Row[] =>
    [-1.86, 1.86].map((side): Row => ['shin-rope', x, TOP, 25 + side, 0, 0]),
  ),
  ...[
    [47.6, 35],
    [12.8, 35.4],
  ].flatMap(([x = 0, z = 0]): Row[] =>
    [-0.98, 0.98].map((side): Row => ['shin-rope', x, TOP, z + side, 0, 1]),
  ),
  // What one steers by: the gate, and his oar beyond; flags from the one to the other.
  ['shin-gate', 60.2, TOP, 25, 90],
  ['great-oar', -0.6, TOP, 18, 0],
  ['flag-mast', 39, TOP, 21.8, 0],
  ['flag-mast', 23, TOP, 19.8, 0],
  ['flag-string', 49.4, TOP + 1.2, 22.2, 0, 0],
  ['flag-string', 11.4, TOP + 1.4, 19.4, 4, 1],
  ['snow-goat', 9.4, CRAG, 9.2, 30, 0],
  ['snow-goat', 41.4, CRAG, 8, -20, 1],
  ['snow-goat', 26.6, CRAG, 10, 60, 0],
  ['frozen-washing', 60.4, TOP, 10.6, 20],
  ['frozen-washing', -11.4, TOP, 11, 40],
  ['bone-chimes', 59, TOP, 30, 60, 0],
  ['bone-chimes', -0.8, TOP, 30, 60, 1],
  ['hanging-line', 36.6, TOP, 33, 0],
  ['hanging-line', 0, TOP, 44.6, 0],
  ['reach-cairn', 66.6, TOP, 33, 0, 0],
  ['reach-cairn', -14.6, TOP, 22.4, 0, 1],
  ['knee-cap', -9.4, TOP, 50, 30],
  ['toe-bone', 64, TOP, 42, 30, 0],
  ['toe-bone', 64.6, TOP, 6.4, 70, 1],
  ['toe-bone', -15, TOP, 27.6, 60, 2],
  ['toe-bone', -16.6, TOP, 17, 20, 1],
  ['wind-ridge', -13, TOP, 40, 30, 0],
  ['wind-ridge', 66, TOP, 38, 30, 1],
  ['wind-ridge', -13, TOP, 14, 24, 0],
  ['crystal-wall', -17.4, TOP, 7, 30, 0, 0.9],
  ['crystal-wall', 45.6, CRAG, 5, 20, 0, 0.8],
  ['crystal-wall', 12.6, CRAG, 5.4, 60, 0, 0.7],
  ['ice-candle', 56.8, TOP, 21.4, 0, 0],
  ['ice-candle', 25.4, TOP, 27.6, 0, 1],
  ['ice-candle', 35, TOP, 28, 0, 0],
  ['ice-candle', -3.4, TOP, 23, 0, 0],
  ['ice-candle', -11.6, TOP, 25.6, 0, 1],
  ['ice-candle', 65.4, TOP, 27, 0, 0],
  ['ice-candle', -15.6, TOP, 33.4, 0, 0],
  ['bench', 65.6, TOP, 20.8, 45],
  ['bench', 26.4, TOP, 32.8, 45],
  ['bench', -8.6, TOP, 21.6, 45],
  ['way-flag', 57.6, TOP, 28.4, 0, 0],
  ['way-flag', 2, TOP, 28.4, 0, 1],
  ['way-flag', -17, TOP, 37.4, 0, 0],
  ['reach-sledge', -13, TOP, 43, 100, 0],
  ['log-pile', 67, TOP, 8.6, 30],
  ['crate', 28, TOP, 21, 15, 1],
  ['barrel', 60.8, TOP, 45.8],
  ['crate', 62.2, TOP, 46.8, 30],
  ['ice-spire', 66.4, TOP, 45.4, 0, 0],
  ['ice-spire', -14, TOP, 9.4, 0, 2],
  ['ice-spire', 25, TOP, 38, 0, 1],
  ['ice-spire', 12, CRAG, 7, 0, 2],
  ['ice-spire', 28, CRAG, 7.4, 60, 0],
  ['reach-pine', 7.4, CRAG, 7.8, 0, 0],
  ['reach-pine', 18, CRAG, 5.4, 0, 2],
  ['reach-pine', 22, CRAG, 9, 40, 1],
  ['reach-pine', 35.6, CRAG, 5, 0, 0],
  ['reach-pine', 46, CRAG, 6.4, 0, 2],
  ['reach-pine', 51.6, CRAG, 8.6, 60, 1],
  ['ice-spire', 8, SILL, 65, 0, 2],
  ['ice-spire', 46, SILL, 64.6, 0, 0],
  ['ice-spire', 33, SILL, 71, 50, 1],
];
const ROAD: readonly Corner[] = [
  [70, 26],
  [58, 25],
  [2, 25],
  [-9, 27],
  [-20, 34],
];
/**
 * The bow of a great boat, looking out of the ice. The page draws it (`apps/client/src/caves`),
 * for as long as its player has not had it out of the larder behind it.
 */
const BOW: Row = ['bow-in-ice', 3.4, GREEN, 43.4, 0];
/** The hatch to the larder. What is strewn about keeps clear of the front of it by where it is. */
const HATCH: Row = ['larder-door', LARDER_DOOR.x, TOP, LARDER_DOOR.z, 0];
const standing = [...LAMPS, ...THINGS, BOW];
const STREWN: readonly Row[] = (
  [
    [EAST, 15, 193],
    [WEST, 28, 194],
    [STACK, 8, 195],
  ] as const
).flatMap(([area, count, seed]) =>
  strewn(
    {
      area,
      avoid: [
        ...lane(ROAD, 2.1),
        ...lane(
          [
            [60, 35],
            [0, 35.4],
          ],
          1.6,
        ),
        ...lane(
          [
            [35, 35],
            [31, 25],
          ],
          1.4,
        ),
        ...lane(
          [
            [-2, 35.4],
            [-10, 30],
          ],
          1.4,
        ),
        ...lane(
          [
            [62, 35],
            [63, 25],
          ],
          1.4,
        ),
      ],
      y: TOP,
      count,
      seed,
      models: [
        ['snow-drift', 3],
        ['snow-stone', 4],
        ['frost-fern', 3],
        ['reach-pine', 3],
      ],
    },
    standing,
  ),
);

export const SHIN: PlacePart = {
  id: 'shin',
  box: [-20, 0, 70, 90],
  shore: [['isle-frostspire-reach-shin', 0, 0, 0]],
  cliffs: [['isle-frostspire-reach-shin-high', 0, 0, 0]],
  walkways: BONES.map(({ model, x, z, variant }): Row => [model, x, TOP, z, 0, variant]),
  lamps: [...LAMPS, ...BEACONS.shin],
  things: [...THINGS, HATCH, ...STREWN],
  land: {
    crevasse: line(floor),
    sill: line(sill),
    crag: line(crag),
    eastBank: EAST,
    westBank: WEST,
    pillar: STACK,
  },
  walls: [
    ...edgeWalls(EAST, [...GAPS, { x: 70, z: 27, width: 1, depth: 45.6 }]),
    ...edgeWalls(WEST, [...GAPS, { x: -20, z: 32, width: 1, depth: 55.6 }]),
    ...edgeWalls(STACK, GAPS),
    ...BONES.flatMap((bone) => sideWalls(bone, 'x')),
  ],
  afloat: [
    ['ice-horn', 6, 0, 82, 60, 1],
    ['drift-floe', 26, 0, 85, 0, 1],
    ['drift-floe', 48, 0, 82, 40, 0],
    ['drift-floe', -10, 0, 79, 90, 3],
  ],
  waters: [],
  pools: [{ habitat: 'green-deep', y: GREEN, outline: line(pool) }],
  terraces: [
    { y: CRAG, outline: line(crag) },
    { y: TOP, outline: EAST },
    { y: TOP, outline: WEST },
    { y: TOP, outline: STACK },
    { y: SILL, outline: line(sill) },
  ],
  hazards: [
    {
      kind: 'cold',
      grade: 1,
      name: 'the Shin Road',
      outline: [
        [-20, 0],
        [57.4, 0],
        [57.4, 90],
        [-20, 90],
      ],
    },
  ],
  sounds: [
    { effect: 'boneChime', x: 59, z: 30, every: { least: 7, most: 16 }, size: 1 },
    { effect: 'boneChime', x: -1, z: 30, every: { least: 9, most: 20 }, size: 1 },
    { effect: 'drip', x: 30, z: 26, every: { least: 8, most: 18 }, size: 1 },
  ],
};
