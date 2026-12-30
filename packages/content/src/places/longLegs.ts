/**
 * Long Legs (task 4.3): a village of planks on tall crossed stilts, with no
 * ground at all. Its decks are in `long-legs.json`, which Blender reads too
 * (tools/models/place_long_legs.py), and lie at two heights: the floor, the
 * yard and the homes 3.4 m over the sea, the top deck and the lookout 5.8 m.
 *
 * The walk map knows one height at a spot, so no deck lies over another and
 * every way between two is a bridge or a flight of its own. There are two ways
 * up, so that one can walk a round: from the floor to the top deck, over a
 * bridge to the lookout, and down the long flight to the yard.
 *
 * The floor has a hole in it, and one can fish through that.
 */

import { edgeWalls, sideWalls } from '../maps/edges.ts';
import { DECK, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './longLegs.json' with { type: 'json' };
import { OLD_AT } from './rosewater/at.ts';
import type { PlaceData } from './types.ts';

/** Its middle in the sea: it is a district of Rosewater. */
export const LONG_LEGS_AT = OLD_AT.legs;
/** A spot of it in the sea, from its own middle. */
export const onLegs = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((LONG_LEGS_AT.x + x) * 100) / 100,
  z: Math.round((LONG_LEGS_AT.z + z) * 100) / 100,
});
/** How high its decks lie over the sea. */
export const LONG_LEGS_DECKS = { main: shape.main, upper: shape.upper } as const;
const { main: MAIN, upper: UPPER } = LONG_LEGS_DECKS;

/** The lookout's perch, on the deck named after it (`bird.ts`). */
export const LOOKOUT_PERCH = { x: 12.6, z: -7.8, turn: 45 } as const;

/** The four winches at the edges of the decks: a foot, and the way the arm points out over the sea. */
export const WINCH_SPOTS = [
  { id: 'square', x: 5.6, z: 15.2, turn: 0, level: 'main' },
  { id: 'yard', x: 21.2, z: 5.6, turn: 90, level: 'main' },
  { id: 'homes', x: -15.2, z: 12.2, turn: 0, level: 'main' },
  { id: 'lookout', x: 18.2, z: -12.2, turn: 90, level: 'upper' },
] as const;

const decks = Object.entries(shape.decks) as [
  string,
  { x: number; z: number; width: number; depth: number; level: 'main' | 'upper' },
][];

/** Every flight: the middle of its top edge, the height of its foot, and how far it comes out along +z. */
const FLIGHTS = [
  { variant: 0, x: 0, z: 15.9, y: DECK, run: 4.4 },
  { variant: 1, x: -5, z: -4.1, y: MAIN, run: 6.2 },
  { variant: 2, x: 14.1, z: -7.1, y: MAIN, run: 7.3 },
] as const;
const BRIDGES = [
  { x: 11, z: 6.4, y: MAIN },
  { x: -11, z: 6.4, y: MAIN },
  { x: 10, z: -10, y: UPPER },
] as const;

const WALKWAYS: readonly Row[] = [
  ['dock-straight', 0, 0, 21.5],
  ['dock-straight', 0, 0, 24.5],
  ['dock-end', 0, 0, 27.8],
  ...decks.map(
    ([name, { x, z, level }]): Row => [`legs-deck-${name}`, x, LONG_LEGS_DECKS[level], z],
  ),
  ...FLIGHTS.map(({ x, z, y, variant }): Row => ['legs-stair', x, y, z, 0, variant]),
  ...BRIDGES.map(({ x, z, y }): Row => ['legs-bridge', x, y, z]),
];

const LAMPS: readonly Row[] = [
  ['rose-lamp', 1.2, DECK, 28.9, 0, 1],
  ['legs-stall', 5.4, MAIN, 3.8],
  ['trap-shed', 18.6, MAIN, 1.7],
  // The homes, their doors to the +x side.
  ['legs-house', -19, MAIN, 5.2, 0, 0],
  ['legs-house', -19, MAIN, 10.4, 0, 1],
  ['legs-house', -4.6, UPPER, -11.8, 0, 2],
  ['legs-house', 3.4, UPPER, -11.8, 0, 0],
  ['legs-hole-rope', shape.hole.x, MAIN, shape.hole.z],
  ['legs-lantern', 2.4, MAIN, 15.4, 0, 0],
  ['legs-lantern', -8.3, MAIN, 3.0, 0, 1],
  ['legs-lantern', 8.4, MAIN, 9.4, 90, 0],
  ['legs-lantern', 13.6, MAIN, 8.4, 0, 0],
  ['legs-lantern', -13.6, MAIN, 12.4, 0, 1],
  ['legs-lantern', -1.8, UPPER, -4.7, 0, 0],
  ['legs-lantern', 12.7, UPPER, -13.3, 0, 1],
];

/** Railing along an edge, two metres to a piece, from one end to the other. */
const rail = (y: number, ax: number, az: number, bx: number, bz: number, variant = 0): Row[] => {
  const count = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2));
  const turn = Math.abs(bx - ax) > Math.abs(bz - az) ? 0 : 90;
  return Array.from({ length: count }, (_, i): Row => {
    const t = (i + 0.5) / count;
    return ['legs-rail', ax + (bx - ax) * t, y, az + (bz - az) * t, turn, variant];
  });
};

const RAILS: readonly Row[] = [
  ...rail(MAIN, -8.9, 15.9, -2, 15.9),
  ...rail(MAIN, 2, 15.9, 4.2, 15.9),
  ...rail(MAIN, 7, 15.9, 8.9, 15.9),
  ...rail(MAIN, 8.9, 8.2, 8.9, 15.9),
  ...rail(MAIN, -8.9, 8.2, -8.9, 15.9),
  ...rail(MAIN, -3.4, 2.1, 8.9, 2.1, 1),
  ...rail(MAIN, 21.9, 0.2, 21.9, 4.2),
  ...rail(MAIN, 13.2, 8.9, 21.9, 8.9),
  ...rail(MAIN, -21.9, 3.1, -21.9, 12.9),
  ...rail(MAIN, -21.8, 12.9, -16.6, 12.9),
  ...rail(MAIN, -21.8, 3.1, -13.2, 3.1, 1),
  ...rail(UPPER, -3.6, -4.1, 7.9, -4.1),
  ...rail(UPPER, -7.9, -13.9, 7.9, -13.9, 1),
  ...rail(UPPER, -7.9, -13.8, -7.9, -4.2),
  ...rail(UPPER, 12.1, -13.9, 18.9, -13.9, 1),
  ...rail(UPPER, 18.9, -10.6, 18.9, -7.2),
];

/** Crossed poles under the edges one sees, and a few behind. */
const stilts = (
  level: 'main' | 'upper',
  spots: readonly (readonly [number, number, number])[],
): Row[] =>
  spots.map(
    ([x, z, turn], i): Row => ['legs-stilts', x, 0, z, turn, (level === 'main' ? 0 : 2) + (i % 2)],
  );
const STILTS: readonly Row[] = [
  ...stilts('main', [
    [-6.8, 15.6, 0],
    [-2.9, 15.6, 0],
    [3, 15.6, 0],
    [6.8, 15.6, 0],
    [8.6, 13.4, 90],
    [8.6, 3.8, 90],
    [8.6, 9.2, 90],
    [-8.6, 4.4, 90],
    [-8.6, 12, 90],
    [14.8, 8.6, 0],
    [19.4, 8.6, 0],
    [21.6, 6.6, 90],
    [21.6, 2.2, 90],
    [-19.8, 12.6, 0],
    [-15.2, 12.6, 0],
    [-13.4, 10.6, 90],
    [-13.4, 3.6, 90],
    [-21.6, 8, 90],
  ]),
  ...stilts('upper', [
    [-6.2, -4.4, 0],
    [-1.6, -4.4, 0],
    [3, -4.4, 0],
    [6.4, -4.4, 0],
    [7.6, -6.6, 90],
    [7.6, -12, 90],
    [-7.6, -9, 90],
    [13.4, -7.4, 0],
    [17.6, -7.4, 0],
    [18.6, -9.4, 90],
    [18.6, -12.8, 90],
  ]),
];

const THINGS: readonly Row[] = [
  ['landing-bell', -1.4, DECK, 28.6, 20, 0, 0.75],
  ...WINCH_SPOTS.map(
    ({ x, z, turn, level }): Row => ['legs-winch', x, LONG_LEGS_DECKS[level], z, turn],
  ),
  // The floor.
  ['fish-crate', 8.0, MAIN, 4.2, 15],
  ['fish-crate', 7.9, MAIN, 3.0, -8],
  ['legs-mural', 3.9, MAIN + 0.005, 10.6, -14],
  ['barrel', 2.9, MAIN, 3.0],
  ['legs-cat', 2.9, MAIN + 1.0, 3.0, 40],
  ['trap-stack', -7.4, MAIN, 14.2, 10, 1],
  ['rose-tub', 7.9, MAIN, 14.6, 0, 2],
  ['bench', -1.0, MAIN, 14.4, 180],
  ['net-rack', 8.0, MAIN, 7.8, 90],
  ['rose-tub', -7.9, MAIN, 11.4, 0, 0],
  ['legs-garden', 7.9, MAIN, 12.0, 90, 1],
  ['bucket', -5.6, MAIN, 7.4, 40],
  ['legs-pole', -8.4, MAIN, 7.6],
  ['legs-pole', 0.6, MAIN, 7.6],
  ['legs-pennants', -3.9, MAIN, 7.6],
  // The yard, full of traps.
  ['trap-stack', 20.4, MAIN, 8.0, 0, 1],
  ['trap-stack', 18.6, MAIN, 7.9, 20, 2],
  ['trap-stack', 16.6, MAIN, 8.1, -10, 0],
  // The homes.
  ['legs-garden', -14.4, MAIN, 4.4, 30, 0],
  ['legs-garden', -16.4, MAIN, 8.0, 0, 1],
  ['washing-line', -18.6, MAIN, 7.9, 0, 0, 0.8],
  ['rose-tub', -21, MAIN, 7.8, 0, 2],
  ['bench', -16.4, MAIN, 11.6, 90],
  // The top deck.
  ['legs-hammock', 6.0, UPPER, -6.0, 20],
  ['legs-garden', -0.6, UPPER, -12.8, 0, 0],
  ['legs-pole', -7.2, UPPER, -8.6],
  ['legs-pole', 1.8, UPPER, -8.6],
  ['legs-pennants', -2.7, UPPER, -8.6],
  ['rose-tub', 6.9, UPPER, -12.9, 0, 1],
  ['rose-tub', 7, UPPER, -11.5, 0, 0],
  // The lookout.
  ['lookout-perch', LOOKOUT_PERCH.x, UPPER, LOOKOUT_PERCH.z, LOOKOUT_PERCH.turn],
  ['legs-crane', 17.7, UPPER, -8.7, 90],
  ['rose-tub', 14.4, UPPER, -13.1, 0, 0],
  ['rope-coil', 16.8, UPPER, -13.2],
  ['gull', 18.9, UPPER + 0.9, -9.5, 60],
  ['gull', -21.9, MAIN + 0.9, 9, -70],
  ['gull', 8.9, MAIN + 0.9, 13.8, 30],
];

/** The hole in the floor, square, with a rope round it. */
const HOLE: readonly Corner[] = [
  [shape.hole.x - shape.hole.width / 2, shape.hole.z - shape.hole.depth / 2],
  [shape.hole.x + shape.hole.width / 2, shape.hole.z - shape.hole.depth / 2],
  [shape.hole.x + shape.hole.width / 2, shape.hole.z + shape.hole.depth / 2],
  [shape.hole.x - shape.hole.width / 2, shape.hole.z + shape.hole.depth / 2],
];

/** All the water a line reaches from its decks. */
const WATER: readonly Corner[] = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2;
  return [
    Math.round(Math.cos(a) * 320) / 10,
    Math.round(3 + Math.sin(a) * 320) / 10 + 2.7,
  ] as const;
});

export const LONG_LEGS: PlaceData = {
  sea: {
    id: 'long-legs',
    name: 'Long Legs',
    note: 'A village on stilts. Its winches let your traps down deeper than a line goes.',
    ...LONG_LEGS_AT,
    radius: 36,
  },
  area: 'midway-isles',
  shore: [['isle-long-legs', 0, 0, 0]],
  walkways: WALKWAYS,
  lamps: LAMPS,
  things: [...RAILS, ...THINGS],
  afloat: [
    ...STILTS,
    ['legs-ladder', -7.2, 0, 16.4],
    ['buoy', 9, 0, 26],
    ['buoy', -12, 0, 24],
    ['rowboat', 12.4, 0, 13.6, 70, 1],
  ],
  land: {},
  walls: [
    ...edgeWalls(HOLE, []),
    ...FLIGHTS.flatMap(({ x, z, run }) =>
      sideWalls({ x, z: z + run / 2, width: 1.9, depth: run - 0.4 }, 'z'),
    ),
    ...BRIDGES.flatMap(({ x, z }) => sideWalls({ x, z, width: 3.9, depth: 1.8 }, 'x')),
  ],
  waters: [{ habitat: 'under-the-legs', outline: WATER }],
  blocking: {
    'legs-house': 0.96,
    'legs-stall': 0.95,
    'trap-shed': 0.95,
    'trap-stack': 0.9,
    'legs-winch': 0.9,
    'legs-lantern': 0.3,
    'legs-garden': 0.9,
    'legs-hammock': 0.95,
    'legs-pole': 1,
    'legs-crane': 0.3,
    'washing-line': 1,
  },
  dock: {
    x: 0,
    z: 27.4,
    reach: 2.6,
    name: 'Long Legs',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 26, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 32.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
