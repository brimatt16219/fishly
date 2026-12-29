/**
 * The Lowering (task 5.73.4): a square quarry on a rock of its own, drowned to the
 * brim at dawn, which every fish that is landed there drains by a finger's breadth
 * (`src/lowering.ts`). Its outlines are in `theLowering.json`, which Blender reads too
 * (tools/models/place_the_lowering.py).
 *
 * Under the water lie three ledges and a floor, one within the other, each a big step
 * lower. The broad sides of them are the far ones, where the camera sees them; the stairs
 * go down by turns on the left and at the back. All of it is land on the walk map with a
 * pool over it: a way for each ledge opens its stair once the water is under it.
 */

import { edgeWalls, type Opening, sideWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './rosewater/at.ts';
import shape from './theLowering.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea: it is a district of Rosewater. */
export const LOWERING_AT = OLD_AT.quarry;
/** How high the ground at the top lies, the water when it is full, and what is left of it at the end. */
export const QUARRY_HEIGHTS = { rim: shape.rim, brim: shape.brim, low: shape.low } as const;
export const QUARRY_FINGERS = shape.fingers;

interface Square {
  x: readonly number[];
  z: readonly number[];
}
const corners = ({ x: [x0 = 0, x1 = 0], z: [z0 = 0, z1 = 0] }: Square): Corner[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** How wide a stair is, and how far before it one stands. */
const STAIR = 2.2;
const HEAD = 1.3;

/** The pit and what is within it: the outline of each step down, round the place's own middle. */
const steps: readonly Square[] = [shape.pit, ...shape.ledges.map(({ inner }) => inner)];
/** The ledges, the highest first and the floor last. */
export const QUARRY_LEDGES = shape.ledges.map(({ y, stair }, i) => {
  const isAlongX = stair.to === 'x';
  const half = STAIR / 2;
  const gate: readonly Corner[] = isAlongX
    ? [
        [stair.x, stair.z - half],
        [stair.x, stair.z + half],
      ]
    : [
        [stair.x - half, stair.z],
        [stair.x + half, stair.z],
      ];
  const opening: Opening = {
    x: stair.x,
    z: stair.z,
    width: isAlongX ? 0.6 : STAIR,
    depth: isAlongX ? STAIR : 0.6,
  };
  return {
    id: `quarry-ledge-${i + 1}`,
    y,
    /** It, and all that lies farther in. */
    outline: corners(steps[i] ?? shape.pit),
    /** Before the head of its stair, on the ground above. */
    head: { x: stair.x - (isAlongX ? HEAD : 0), z: stair.z - (isAlongX ? 0 : HEAD) },
    gate,
    opening,
  };
});
/** What is left at the bottom when the water has gone as low as it goes. */
export const QUARRY_SUMP = corners(steps.at(-1) ?? shape.pit);

const [LEDGE_1 = 0, LEDGE_2 = 0, LEDGE_3 = 0, FLOOR = 0] = shape.ledges.map(({ y }) => y);
const RIM = shape.rim;

/** The hut on the third ledge, whose chimney is all that shows of it at dawn, and the hatch that its ladder comes up at. */
export const SNAP_HUT = { x: -6.9, z: -6.9, y: LEDGE_3 } as const;
export const SNAP_HATCH = { x: -18.4, z: -8.6, y: RIM } as const;
/** What they were quarrying round. */
export const KEEPSTONE = { x: -0.9, z: 1.4, y: FLOOR } as const;

const { quay, rim } = shape.land as unknown as Record<'quay' | 'rim', readonly Corner[]>;
const { ramp } = shape;
const way: Opening = {
  x: ramp.x,
  z: (ramp.from + ramp.to) / 2,
  width: ramp.width,
  depth: ramp.from - ramp.to,
};

const LAMPS: readonly Row[] = [
  ['lantern-post', 1.2, DECK, 28.2],
  ['bit-lamp-post', 8.6, RIM, 15.6],
  ['bit-lamp-post', -17.2, RIM, 3.6, 90],
  ['quarry-office', -10.4, RIM, 16.1, 160],
  ['bit-lamp-stern', 17.6, RIM, -17.4],
];

const THINGS: readonly Row[] = [
  ['landing-bell', -3.4, LAWN, 21.4, 15],
  ['quarry-gauge', 0.4, RIM, 13.9, 180],
  ['quarry-pump', -4.6, RIM, 15.3, 180],
  ['quarry-derrick', 9.4, RIM, -17.8, 0],
  // Blocks that were cut, and stayed.
  ['quarry-block', 18.2, RIM, -12, 8, 0],
  ['quarry-block', 18, RIM, -8.8, -6, 1],
  ['quarry-block', 17.9, RIM + 1.1, -10.6, 14, 2],
  ['quarry-block', 18.4, RIM, 2.4, 4, 1],
  ['quarry-block', -14.4, RIM, -18.6, 92, 0],
  ['quarry-block', -11.2, RIM, -18.8, 80, 2],
  ['quarry-block', -5.4, LAWN, 19.6, 95, 1],
  ['quarry-hatch', SNAP_HATCH.x, RIM, SNAP_HATCH.z, 90],
  ['quarry-barrow', -18.4, RIM, 9.2, 40],
  ['quarry-barrow', 17, RIM, 8.8, 200],
  ['bit-crate', 12.4, RIM, 15.6, 10, 0],
  ['bit-coil', 13.8, RIM, 15.2, 0, 0],
  ['bit-crate', -18.8, RIM, -14.6, 30, 1],
  ['bit-bucket', -6.6, RIM, 15, 0, 0],
  ['ruin-rubble', 19.2, RIM, -3.6, 0, 0],
  ['ruin-rubble', -4, RIM, -19.4, 70, 1],
  ['ruin-rubble', 2.6, RIM, -19.6, 30, 2],
  ['shore-grass', -19.2, RIM, 0.4, 0, 0],
  ['shore-grass', -19.4, RIM, -4.4, 20, 1],
  ['shore-grass', 19.2, RIM, 12.8, 10, 1],
  ['shore-grass', -14.2, RIM, 16.6, 10, 0],
  ['shore-grass', 13.6, RIM, -19.6, 0, 1],
  ['shore-grass', 0.8, LAWN, 20.4, 0, 0],
  ['shore-grass', -19.2, RIM, -11.8, 15, 0],
  // On the first ledge: rails, and a truck that has not been anywhere.
  ['quarry-rail', -4.4, LEDGE_1, -14, 90],
  ['quarry-rail', -0.4, LEDGE_1, -14, 90],
  ['quarry-truck', -8.4, LEDGE_1, -14, 90],
  ['ruin-rubble', -13.8, LEDGE_1, -13.8, 0, 1],
  ['bit-bucket', -14, LEDGE_1, -3.6, 0, 1],
  // On the second: a trestle, and a pair of boots that somebody meant to come back for.
  ['quarry-trestle', -10.6, LEDGE_2, -10.6, 45],
  ['bit-boot', -10.8, LEDGE_2, 5.2, 20, 0],
  ['bit-boot', -10.7, LEDGE_2, 6, 40, 0],
  ['bit-coil', 8.6, LEDGE_2, -10.6, 0, 0],
  ['quarry-block', -1, LEDGE_2, -10.7, 90, 1],
  // On the third, the hut with its chimney.
  ['quarry-snap-hut', SNAP_HUT.x, LEDGE_3, SNAP_HUT.z, 0],
  ['bit-stool', -7.4, LEDGE_3, -4.4, 0, 0],
  ['ruin-rubble', -7, LEDGE_3, 7.6, 40, 0],
  ['quarry-block', 7.6, LEDGE_3, -7.2, 84, 0],
  // And on the floor what they were cutting round.
  ['quarry-keepstone', KEEPSTONE.x, FLOOR, KEEPSTONE.z, 0],
  ['quarry-chisels', 7.2, FLOOR, -3.2, 20],
];

export const THE_LOWERING: PlaceData = {
  sea: {
    id: 'the-lowering',
    name: 'The Lowering',
    note: 'A drowned quarry, full at dawn. Each fish landed takes a finger of the water with it.',
    ...LOWERING_AT,
    radius: 36,
  },
  area: 'midway-isles',
  shore: [['isle-the-lowering', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 25.2],
    ['dock-end', 0, 0, 28.5],
  ],
  lamps: LAMPS,
  things: THINGS,
  land: { quay, rim },
  walls: [
    ...edgeWalls(rim, [way]),
    ...sideWalls(way, 'z'),
    ...QUARRY_LEDGES.flatMap(({ outline, opening }) => edgeWalls(outline, [opening])),
    ...edgeWalls(QUARRY_SUMP, []),
  ],
  waters: [],
  pools: [{ habitat: 'brim-water', y: shape.brim, outline: corners(shape.pit), moves: true }],
  ways: QUARRY_LEDGES.map(({ id, gate }) => ({
    id,
    walkways: [],
    walls: [gate],
    open: [{ by: 'drained', ledge: id }],
  })),
  blocking: {
    'quarry-office': 0.92,
    'quarry-gauge': 0.6,
    'quarry-pump': 0.85,
    'quarry-derrick': 0.5,
    'quarry-block': 0.95,
    'quarry-hatch': 0.9,
    'quarry-barrow': 0.7,
    'quarry-truck': 0.9,
    'quarry-trestle': 0.8,
    'quarry-snap-hut': 0.95,
    'quarry-keepstone': 0.86,
    'quarry-chisels': 0.7,
  },
  dock: {
    x: 0,
    z: 28,
    reach: 2.6,
    name: 'The Lowering',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 27, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 33.5, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
