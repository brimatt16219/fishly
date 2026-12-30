/**
 * Ebb Street (task 5.15): one street of a town that has moved away, in a terrace whose
 * wall was to keep the sea out and has kept it in. Twice a day the sea goes out by its
 * gate, and then one walks there (`src/ebb.ts`). Its outlines are in `ebbStreet.json`,
 * which Blender reads too (tools/models/place_ebb_street.py).
 *
 * All of the street is land on the walk map with a pool over it. The two stairs down are
 * ways that open while it is dry, by the clock alone.
 */

import { edgeWalls, type Opening, sideWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './ebbStreet.json' with { type: 'json' };
import { OLD_AT } from './rosewater/at.ts';
import { terraceRows } from './rosewater/terrace.ts';
import type { PlaceData } from './types.ts';

/** Its middle in the sea: it is a district of Rosewater. */
export const EBB_AT = OLD_AT.ebb;
/** How high the wall is, the water when it is in, and the stones of the street. */
export const EBB_HEIGHTS = { rim: shape.rim, brim: shape.brim, floor: shape.floor } as const;
const { rim: RIM, floor: FLOOR } = shape;

const square = (box: { x: readonly number[]; z: readonly number[] }): Corner[] => {
  const [x0 = 0, x1 = 0] = box.x;
  const [z0 = 0, z1 = 0] = box.z;
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
};
/** The whole of the street, from wall to wall. */
export const EBB_PIT = square(shape.pit);
const GATE_POOL = square(shape.gatePool);

/** How far before the head of a stair one is set down. */
const HEAD = 1.4;
export const EBB_STAIRS = shape.stairs.map(({ x, z, to }, i) => {
  const { long, wide } = shape.stair;
  const flight: Opening = { x: x + (to * long) / 2, z, width: long, depth: wide };
  const gate: readonly Corner[] = [
    [x, z - wide / 2],
    [x, z + wide / 2],
  ];
  return {
    id: `ebb-stair-${i + 1}`,
    head: { x: x - to * HEAD, z },
    gate,
    opening: { x, z, width: 0.6, depth: wide },
    sides: sideWalls(flight, 'x'),
  };
});

export const EBB_TUBS = shape.tubs.map(([x = 0, z = 0]) => ({ x, z }));
export const EBB_TUB_Y = shape.tub.y;
const tubRound = (tub: { x: number; z: number }): Corner[] =>
  shape.tub.outline.map(([x = 0, z = 0]): Corner => [tub.x + x, tub.z + z]);

/** The house with the lamp over its door, and the five lamps of the street from the west. */
export const EBB_PUB = { ...shape.pub, y: FLOOR } as const;
export const EBB_LAMPS = shape.lamps.map((x) => ({ x, z: 0.2 }));
export const EBB_HOUSES = shape.houses;
/** Where the hours are written up, and the bell. */
export const EBB_DIAL = { x: -1.6, z: 11.6, y: RIM } as const;
export const EBB_BELL = { x: 2.6, z: 11.8, y: RIM } as const;

const { quay, rim } = shape.land as unknown as Record<'quay' | 'rim', readonly Corner[]>;
const { ramp } = shape;
const way: Opening = {
  x: ramp.x,
  z: (ramp.from + ramp.to) / 2,
  width: ramp.width,
  depth: ramp.from - ramp.to,
};

const LAMPS: readonly Row[] = [
  ['rose-lamp', 1.2, DECK, 28.2, 0, 1],
  ['rose-lamp', 9.2, RIM, 14, 0, 0],
  ['rose-lamp', -9.2, RIM, 14, 0, 0],
  ['rose-lamp', -19.4, RIM, -3.4, 90, 0],
  ['rose-lamp', 19.4, RIM, -3.4, 90, 0],
  // Behind the street the city goes on, one floor higher.
  ['rose-arcade', -8.5, RIM, -16.4, 0, 0],
  ['rose-arcade', 8.5, RIM, -16.4, 0, 1],
  // These five burn under water as well. Nobody has found the switch.
  ...EBB_LAMPS.map(({ x, z }): Row => ['ebb-lamp', x, FLOOR, z]),
];

const THINGS: readonly Row[] = [
  ...terraceRows(rim, RIM, way, LAWN),
  ['ebb-dial', EBB_DIAL.x, RIM, EBB_DIAL.z, 0],
  ['ebb-bell', EBB_BELL.x, RIM, EBB_BELL.z, 0],
  ['ebb-gate', 15.4, FLOOR, -5.5, -90],
  ...shape.houses.map(({ x, variant }): Row => ['ebb-house', x, FLOOR, -10, 0, variant]),
  ['ebb-pub', EBB_PUB.x, FLOOR, EBB_PUB.z, 0],
  ...EBB_TUBS.map(({ x, z }, i): Row => ['ebb-tub', x, FLOOR, z, 0, i % 3]),
  // Up on the wall: whoever waits, waits on these.
  ['ebb-bench', -6.4, RIM, 11, 180],
  ['ebb-bench', 7.4, RIM, 11, 180],
  ['ebb-bench', -18.6, RIM, 6.4, 90],
  ['ebb-cart', -5, RIM, 16, 80],
  ['rose-cypress', 0, RIM, -17.6, 0, 0],
  ['rose-cypress', -19.6, RIM, -11, 0, 0],
  ['rose-tub', -19.6, RIM, -8.8, 0, 2],
  ['rose-cypress', -19.6, RIM, -6.4, 0, 1],
  ['rose-cypress', -19.8, RIM, 10.6, 0, 1],
  ['rose-tub', -20, RIM, 5.2, 0, 0],
  ['rose-tub', 19.6, RIM, -10.8, 0, 2],
  ['rose-tub', 19.6, RIM, -8.6, 0, 0],
  ['rose-tub', 19.6, RIM, -6.4, 0, 2],
  ['rose-tub', 19.6, RIM, 5.6, 0, 2],
  ['rose-hedge', 19.6, RIM, 8.8, 90, 0],
  ['rose-hedge', -13.2, RIM, 16.5, 0, 0],
  ['rose-tub', -9.6, RIM, 16.4, 0, 2],
  ['rose-hedge', 13.2, RIM, 16.5, 0, 0],
  ['rose-tub', 10.2, RIM, 16.4, 0, 2],
  ['rose-tub', 8.8, LAWN, 19, 0, 2],
  ['rose-tub', -2.6, LAWN, 19.1, 0, 0],
  // On the street, where it was left.
  ['ebb-postbox', -10.4, FLOOR, -7.2, 0],
  ['ebb-stop', 11.8, FLOOR, 3.4, -20],
  ['ebb-bicycle', -5.4, FLOOR, -7.6, 8],
  ['ebb-weed', -14.6, FLOOR, 6.6, 0, 0],
  ['ebb-weed', 13.8, FLOOR, 7.4, 60, 1],
  ['ebb-weed', -14.8, FLOOR, -7, 100, 1],
  ['ebb-weed', 5.2, FLOOR, 7.6, 30, 0],
  ['bit-boot', -2.4, FLOOR, 7.2, 40, 0],
  ['bit-bucket', 9.6, FLOOR, -7.6, 0, 1],
];

export const EBB_STREET: PlaceData = {
  sea: {
    id: 'ebb-street',
    name: 'Ebb Street',
    note: 'Roofs in the sea, and five lamps lit. Twice a day the sea goes out, and there is a street.',
    ...EBB_AT,
    radius: 36,
  },
  area: 'midway-isles',
  shore: [['isle-ebb-street', 0, 0, 0]],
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
    ...edgeWalls(
      EBB_PIT,
      EBB_STAIRS.map(({ opening }) => opening),
    ),
    ...EBB_STAIRS.flatMap(({ sides }) => sides),
    ...edgeWalls(GATE_POOL, []),
  ],
  waters: [],
  pools: [
    // The page draws all of it (`smallPlaces/EbbShow.ts`). What lies in the street comes first.
    ...EBB_TUBS.map((tub) => ({
      habitat: 'kept-tub',
      y: shape.tub.y,
      outline: tubRound(tub),
      moves: true as const,
    })),
    { habitat: 'gate-pool', y: shape.gatePool.y, outline: GATE_POOL, moves: true },
    { habitat: 'street-high', y: shape.brim, outline: EBB_PIT, moves: true },
  ],
  ways: EBB_STAIRS.map(({ id, gate }) => ({
    id,
    walkways: [],
    walls: [gate],
    open: [{ by: 'drained', ledge: id }],
  })),
  blocking: {
    'ebb-dial': 0.7,
    'ebb-bell': 0.6,
    'ebb-gate': 0.95,
    'ebb-house': 0.96,
    'ebb-pub': 0.96,
    'ebb-lamp': 0.5,
    'ebb-tub': 0.95,
    'ebb-bench': 0.85,
    'ebb-cart': 0.8,
    'ebb-postbox': 0.8,
    'ebb-stop': 0.6,
    'ebb-bicycle': 0.6,
  },
  dock: {
    x: 0,
    z: 28,
    reach: 2.6,
    name: 'Ebb Street',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 27, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 33.5, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
