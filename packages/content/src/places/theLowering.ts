/**
 * The Lowering (task 5.73.4): the city's old quarry, now a stepped court, drowned to the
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
import { terraceRows } from './rosewater/terrace.ts';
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
export const SNAP_HATCH = { x: -19.6, z: -8.6, y: RIM } as const;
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

const [FIRST = { y: 0, stair: { x: 0, z: 0, to: 'x' } }] = shape.ledges;
/** The small arches in the faces to the north and the west of each step down, but where its stair is. */
const ARCHES: readonly Row[] = steps.slice(0, -1).flatMap((box, i): Row[] => {
  const { y, stair } = shape.ledges[i] ?? FIRST;
  const [x0 = 0, x1 = 0] = box.x;
  const [z0 = 0, z1 = 0] = box.z;
  const face = (from: number, to: number, stairAt: number | undefined, at: (u: number) => Row) => {
    const count = Math.round((to - from) / 1.7);
    return Array.from({ length: count }, (_, k) => from + ((to - from) * (k + 0.5)) / count)
      .filter((u) => stairAt === undefined || Math.abs(u - stairAt) >= 1.9)
      .map(at);
  };
  return [
    ...face(x0, x1, stair.to === 'z' ? stair.x : undefined, (x) => ['quarry-arch', x, y, z0, 0, i]),
    ...face(z0, z1, stair.to === 'x' ? stair.z : undefined, (z) => [
      'quarry-arch',
      x0,
      y,
      z,
      90,
      i,
    ]),
  ];
});

const LAMPS: readonly Row[] = [
  ['rose-lamp', 1.2, DECK, 28.2, 0, 1],
  ['rose-lamp', 9, RIM, 14.6, 0, 0],
  ['rose-lamp', 20.6, RIM, -6.6, 90, 0],
  // Columns round the water, where the camera looks: to its west and its north.
  ['quarry-colonnade', -19.7, RIM, 0.8, 90],
  ['quarry-colonnade', -8.6, RIM, -19.8, 0],
  ['quarry-office', -18.1, RIM, 14.8, 135],
  ['rose-lamp', 17.4, RIM, -17.2, 0, 0],
];

const THINGS: readonly Row[] = [
  ...terraceRows(rim, RIM, way, LAWN),
  ...ARCHES,
  ['quarry-arcade', -19.7, RIM, 0.8, 90],
  ['quarry-arcade', -8.6, RIM, -19.8, 0],
  ['quarry-gauge', 0.4, RIM, 13.9, 180],
  ['quarry-pump', -4.6, RIM, 17.1, 180],
  ['quarry-derrick', 9.4, RIM, -17.8, 0],
  // Blocks that were cut, and stayed.
  ['quarry-block', 19.7, RIM, -12.3, 8, 0],
  ['quarry-block', 19.6, RIM, -9.1, -6, 1],
  ['quarry-block', 19.5, RIM + 1.1, -10.9, 14, 2],
  ['quarry-block', 1.6, LAWN, 19.3, 4, 1],
  ['quarry-hatch', SNAP_HATCH.x, RIM, SNAP_HATCH.z, 90],
  ['quarry-barrow', -18.4, RIM, 9.2, 40],
  ['quarry-barrow', 19.4, RIM, 9.2, 200],
  ['bit-bucket', -6.2, RIM, 16.9, 0, 0],
  ['rose-cypress', -0.6, RIM, -19.4, 0, 0],
  ['rose-tub', 1.6, RIM, -19.4, 0, 2],
  ['rose-cypress', 3.8, RIM, -19.4, 0, 1],
  ['rose-cypress', 14.2, RIM, -19.6, 0, 1],
  ['rose-cypress', -17.4, RIM, -17.8, 0, 0],
  ['rose-cypress', -18.8, RIM, -14.8, 0, 1],
  ['rose-tub', -18.8, RIM, -12.2, 0, 0],
  ['rose-hedge', 18.9, RIM, -2.2, 90, 0],
  ['rose-hedge', 18.9, RIM, 2.2, 90, 0],
  ['rose-tub', 19, RIM, 5.8, 0, 2],
  ['rose-tub', 18.6, RIM, 13, 0, 2],
  ['rose-hedge', 13, RIM, 16.5, 0, 0],
  ['rose-tub', -14.7, RIM, 16.6, 0, 2],
  ['rose-tub', -10.6, RIM, 17.2, 0, 0],
  ['rose-tub', 8.8, LAWN, 19, 0, 2],
  ['rose-tub', -2.6, LAWN, 19.1, 0, 0],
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
  ['quarry-block', -1, LEDGE_2, -10.75, 0, 1],
  // On the third, the hut with its chimney.
  ['quarry-snap-hut', SNAP_HUT.x, LEDGE_3, SNAP_HUT.z, 0],
  ['bit-stool', -7.4, LEDGE_3, -4.4, 0, 0],
  ['ruin-rubble', -7, LEDGE_3, 7.6, 40, 0],
  ['quarry-block', 7.6, LEDGE_3, -7.3, 0, 0],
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
    'quarry-colonnade': 0.96,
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
