import { edgeWalls, sideWalls } from '../maps/edges.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { DECK, placements, type Row, SAND, scatter } from '../maps/rows.ts';
import type { Corner, Footprints } from '../types.ts';
import { OLD_AT } from './highlorn/at.ts';
import shape from './kitehookBluff.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** Its middle in the sea. */
export const KITEHOOK_AT = OLD_AT.kitehook;
/** A spot of it in the sea, from its own middle. */
export const onBluff = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((KITEHOOK_AT.x + x) * 100) / 100,
  z: Math.round((KITEHOOK_AT.z + z) * 100) / 100,
});
/** How high the top of the headland lies over the sea, and the cloud at its foot. */
export const BLUFF = { top: 4.4, cloud: 2 } as const;
export const BLUFF_TOP = shape.top as unknown as Outline;
export const BLUFF_CLOUD = shape.cloud as unknown as Outline;
const STAIRS = shape.stairs;

const LAMPS: readonly Row[] = [
  ['lantern-post', -4.8, DECK, 27.6],
  ['lantern-post', -4.6, SAND, 19.2],
  ['lantern-post', -8.9, BLUFF.top, 9.6],
  ['kite-loft', -11.4, BLUFF.top, 1.6, 45],
  ['lantern-post', 2.6, BLUFF.top, 4.4],
];

const THINGS: readonly Row[] = [
  ['landing-bell', -8.8, SAND, 19.4, 15],
  ['kitehook-horn', -8.6, BLUFF.top, -8.4, 45],
  ['hook-lines', 0, 0, 0],
  ['wash-line', -3.4, BLUFF.top, -2.2, 45, 0],
  ['wash-line', -6.2, BLUFF.top, -13.2, 40, 1],
  ['wash-line', 0.6, BLUFF.top, -12.4, 50, 2],
  ['wash-stall', -3.6, BLUFF.top, 6.4, 45],
  ['kite-rack', 3.1, BLUFF.top, -4.6, 60],
  ['string-drum', 0.6, BLUFF.top, 0.8, 100],
  ['moored-kite', -14.8, BLUFF.top, 7, -20, 0],
  ['moored-kite', -14.4, BLUFF.top, -10.6, 30, 1],
  ['moored-kite', 1.8, BLUFF.top, -16.6, 10, 2],
  ['moored-kite', -1.2, BLUFF.top, 8.4, -10, 3],
  ['edge-post', 6, BLUFF.top, 1.8, 0, 0],
  ['edge-post', 5, BLUFF.top, -6.8, 0, 1],
  ['edge-post', 7, BLUFF.top, -13.6, 0, 0],
  ['edge-post', 3.5, BLUFF.top, 6.9, 0, 1],
  ['kite-reeds', -9.4, BLUFF.top, 3.4, 20],
  ['wash-basket', -4.7, BLUFF.top, -0.6, 30, 0],
  ['wash-basket', -1.6, BLUFF.top, -10.7, 80, 1],
  ['bench', -6.4, BLUFF.top, 7.6, 160],
  ['crate', -13, BLUFF.top, 4, 20, 1],
  ['barrel', -9, BLUFF.top, 0.4],
  ['lost-string', -7.2, BLUFF.top, -15.8, 0],
  ['rope-coil', 1.7, BLUFF.top, 2],
  // At its foot, on the side a boat comes to.
  ['signpost', -4.4, SAND, 18, 20],
  ['rowboat', -13.4, SAND, 16.2, 60, 0],
  ['driftwood', -18.6, SAND, 7.6, 60, 1],
  ['crab-trap', -10.4, SAND, 18.6, 30],
  ['shells', -1.4, SAND, 18.4, 0],
  ['rock', -21, SAND - 0.2, -4, 30, 3],
  ['boulder', -17.4, SAND, -14.4, 0, 2],
  ['gull', -12, SAND, 18.4, 120],
  ['gull', -20, SAND, 5, -30],
];

const KEPT: readonly Outline[] = [
  // The ways across the top, and the brink, where people stand.
  [
    [-9, 11],
    [-5, 11],
    [-3, 3],
    [2, 1],
    [7, 3],
    [7, -7],
    [2, -3],
    [-6, 1],
  ],
];
const placed = placements([...LAMPS, ...THINGS]);
const GRASSES = scatter(
  {
    models: [['wind-grass', 3]],
    area: BLUFF_TOP,
    avoid: KEPT,
    y: BLUFF.top,
    count: 46,
    gap: 0.6,
    sizes: [0.85, 1.25],
    seed: 91,
  },
  placed,
  footprintsData as unknown as Footprints,
);

/**
 * Kitehook Bluff: a tall windy headland, a sea of cloud at its foot on one
 * side, washing and kites on lines, all of them tied to a horn of rock. From
 * its brink a bait hangs from a kite, and how high it hangs decides what rises
 * out of the cloud (`kitehook.ts`). Swithin Spool makes the kites, and Dorcas
 * Mangle does the washing and buys fish.
 */
export const KITEHOOK_BLUFF: PlaceData = {
  sea: {
    id: 'kitehook-bluff',
    name: 'Kitehook Bluff',
    note: 'Fish the cloud from a kite: how high the bait hangs decides what rises.',
    ...KITEHOOK_AT,
    radius: 36,
  },
  area: 'ember-isles',
  shore: [
    ['isle-kitehook-bluff', 0, 0, 0],
    ['isle-kitehook-cloud', 0, 0, 0],
  ],
  lawn: [['isle-kitehook-green', 0, 0, 0]],
  walkways: [
    ['dock-straight', -6.4, 0, 21.4],
    ['dock-straight', -6.4, 0, 24.4],
    ['dock-end', -6.4, 0, 27.7],
    ['bluff-stairs', STAIRS.x, SAND, STAIRS.z],
  ],
  lamps: LAMPS,
  things: [
    ...THINGS,
    ...GRASSES.map(
      ({ model, x, y, z, turn = 0, variant = 0, scale = 1 }): Row => [
        model,
        x,
        y,
        z,
        // Every blade lies the way the wind goes.
        ((turn * 180) / Math.PI) % 40,
        variant,
        scale,
      ],
    ),
  ],
  afloat: [
    ['buoy', 3.6, 0, 28.4],
    ['rock', -27, -0.3, -8, 20, 1, 1.8],
    ['rock', 31.4, -0.3, 8.6, 60, 3, 1.7],
    ['rock', 6, -0.3, -30.4, 0, 0, 1.7],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: [
    ...edgeWalls(BLUFF_TOP, [
      { x: STAIRS.x, z: STAIRS.z - STAIRS.depth / 2, width: STAIRS.width, depth: 1.8 },
    ]),
    ...sideWalls(STAIRS, 'z'),
    ...edgeWalls(BLUFF_CLOUD, []),
  ],
  waters: [],
  pools: [{ habitat: 'low-cloud', y: BLUFF.cloud, outline: BLUFF_CLOUD, cloud: true }],
  // The cloud lies higher than the shore and lower than the top, so only from up there is it fished.
  terraces: [
    { y: BLUFF.top, outline: BLUFF_TOP },
    { y: BLUFF.cloud, outline: BLUFF_CLOUD },
  ],
  blocking: {
    'kite-loft': 0.9,
    'kitehook-horn': 0.7,
    'wash-line': 0.94,
    'wash-stall': 0.9,
    'kite-rack': 0.9,
    'string-drum': 0.85,
    'moored-kite': 0.12,
    'edge-post': 0.2,
    'kite-reeds': 0.6,
    'wash-basket': 0.8,
    'lost-string': 0.2,
  },
  dock: {
    x: -6.4,
    z: 19.6,
    reach: 2.5,
    name: 'Kitehook Bluff',
    sells: false,
    ferry: true,
    moorings: [
      { x: -11, z: 26, turn: 0, length: 6.3, beam: 2.4 },
      { x: -6.4, z: 32.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
