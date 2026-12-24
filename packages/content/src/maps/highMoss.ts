/**
 * The High Moss (task 5.9): the only ground in Mistmere that was never under
 * water. A bog that has grown up higher than the mere round it, and holds a
 * black pool of its own on its top. People have cut peat out of its side for
 * so long that it has three great steps, and on the last evening everybody
 * climbed them with a lamp in their hand.
 *
 * Its outlines (`highMoss.json`, which Blender reads too) and its rows are
 * written as the first camera sees it, x to the right and z towards the
 * camera, round the Fen's own middle, and turned by 45 degrees at the end.
 */

import type { Corner, Placement } from '../types.ts';
import { edgeWalls, type Opening, sideWalls } from './edges.ts';
import shape from './highMoss.json' with { type: 'json' };
import { placements, type Row } from './rows.ts';

type Outline = readonly Corner[];
const lines = shape as unknown as Record<'foot' | 'low' | 'middle' | 'top' | 'eye', Outline>;

/** The tops of its foot and its three steps, and of the pool on the last, over the mere. */
export const MOSS = { foot: 0.6, low: 2.1, middle: 4, top: 5.9, eye: 5.62 } as const;

const SHARE = Math.SQRT1_2;
/** A spot as it is written here, turned to where it is round the Fen's own middle. */
export const onMoss = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((x + z) * SHARE * 100) / 100,
  z: Math.round((z - x) * SHARE * 100) / 100,
});
const turnedLine = (corners: Outline): Corner[] =>
  corners.map(([x, z]) => [(x + z) * SHARE, (z - x) * SHARE] as const);
const turnedSpots = (rows: readonly Row[]): Placement[] =>
  placements(rows).map((spot) => ({
    ...spot,
    ...onMoss(spot.x, spot.z),
    turn: (spot.turn ?? 0) + Math.PI / 4,
  }));

/** Where one goes down to the Cuttings, as it is written here. */
export const CUT_DOOR = { x: -51, z: 9.9 } as const;

/** How wide the steps cut in the peat are. */
const WIDE = 2.4;
const openings: Opening[] = shape.steps.map(({ x, z }) => ({ x, z, width: WIDE, depth: 1.8 }));

/** The eight lamps on its top, one for each of the old houses, in a row behind the pool. */
export const MOSS_LAMPS = [
  { house: 'reedcutters', x: -56.4, z: -11.2 },
  { house: 'eelers', x: -54.6, z: -13 },
  { house: 'netmakers', x: -52.2, z: -14 },
  { house: 'coopers', x: -49.6, z: -14.5 },
  { house: 'grandmothers', x: -47, z: -14.5 },
  { house: 'ferrymens', x: -44.4, z: -14.2 },
  { house: 'water-house', x: -42, z: -13.4 },
  { house: 'potters', x: -39.9, z: -12.1 },
].map(({ house, x, z }) => ({ house, ...onMoss(x, z), y: MOSS.top }));

const WALKWAYS: readonly Row[] = [
  ['fen-walk', -26, MOSS.foot + 0.1, 9.9, 82],
  ['fen-walk-half', -28.2, MOSS.foot + 0.1, 10.2, 82, 1],
  ...shape.steps.map(({ x, z, from }, i): Row => ['turf-steps', x, from, z, 0, i === 0 ? 0 : 1]),
];

const LAMPS: readonly Row[] = [
  ['fen-lamp', -35.4, MOSS.foot, 12.2, 0],
  ['fen-lamp', -56.2, MOSS.low, 3.6, 0, 1],
  ['fen-lamp', -40.6, MOSS.middle, -1, 0, 2],
  ['turf-hut', -45.4, MOSS.middle, 0.2, 8],
];

const THINGS: readonly Row[] = [
  // The foot: where the sledge comes down to.
  ['turf-sled', -43.6, MOSS.foot, 12.4, 70],
  ['peat-stack', -47.6, MOSS.foot, 12.2, 6, 1],
  // The low step, which is being cut now.
  ['peat-stack', -46.6, MOSS.low, 7, -8, 0],
  ['peat-stack', -50, MOSS.low, 6.6, 10, 1],
  ['peat-stack', -33.2, MOSS.low, 4, 30, 0],
  // The way down to the Cuttings, in the side of the low step (`insides/caveInsides.ts`).
  ['cut-door', CUT_DOOR.x, MOSS.foot, CUT_DOOR.z, -6],
  ['turf-spade', -41.6, MOSS.low, 5.3, 0],
  ['larder-mouth', -38.4, MOSS.low, 3.62, -14],
  // The middle step: a hut with its roof still growing.
  ['peat-stack', -50.6, MOSS.middle, -0.6, 4, 1],
  ['washing-line', -51.4, MOSS.middle, -2.6, 4],
  ['bench', -42.2, MOSS.middle, 1.6, 0],
  ['bog-pine', -34, MOSS.middle, -1.8, 40, 0],
  // The top: bare, but for the pool, a stump older than anybody, and one seat.
  ['bog-pine', -57.4, MOSS.top, -7.6, 0, 1],
  ['bench', -44.4, MOSS.top, -4.6, 0],
];

/** Cotton grass and sundew: the middle of each patch, how far it reaches and how many. */
const PATCHES: readonly (readonly [
  x: number,
  z: number,
  y: number,
  reach: number,
  count: number,
])[] = [
  [-55.6, -9.6, MOSS.top, 1.7, 7],
  [-42, -7, MOSS.top, 1.9, 8],
  [-37.4, -9.6, MOSS.top, 2.4, 9],
  [-47.6, -4.6, MOSS.top, 1.2, 4],
  [-53, -4.9, MOSS.top, 1, 3],
  [-57.6, -1.2, MOSS.middle, 1.6, 6],
  [-36, -0.4, MOSS.middle, 1.3, 5],
  [-32.4, -5, MOSS.middle, 1, 4],
  [-58, 3.6, MOSS.low, 1.2, 4],
  [-30.6, 1.4, MOSS.low, 1, 4],
  [-54, 10.9, MOSS.foot, 1.6, 5],
  [-31.4, 9.4, MOSS.foot, 1.3, 4],
  [-59, 7.6, MOSS.foot, 1, 3],
];
const cotton: Row[] = PATCHES.flatMap(([x, z, y, reach, count], patch) =>
  Array.from({ length: count }, (_, i): Row => {
    // A sunflower's turn, so that no two of a patch stand in a row.
    const angle = i * 2.4 + patch;
    const far = reach * Math.sqrt((i + 0.4) / count);
    return [
      i % 4 === 3 ? 'sundew' : 'cotton-grass',
      x + far * Math.cos(angle),
      y,
      z + far * Math.sin(angle) * 0.8,
      i * 77,
      (i + patch) % 3,
    ];
  }),
);

export const HIGH_MOSS = {
  ground: [
    ['isle-mistmere-fen-moss', 0, 0, 0, 45],
    ['isle-mistmere-fen-cushions', 0, 0, 0, 45],
  ] as readonly Row[],
  walkways: turnedSpots(WALKWAYS),
  lamps: turnedSpots(LAMPS),
  things: [
    ...turnedSpots([...THINGS, ...cotton]),
    ...MOSS_LAMPS.map(
      ({ x, y, z }): Placement => ({ model: 'moss-lamp', x, y, z, turn: Math.PI / 4 }),
    ),
  ],
  land: { moss: turnedLine(lines.foot) },
  terraces: (['top', 'middle', 'low'] as const).map((name) => ({
    y: MOSS[name],
    outline: turnedLine(lines[name]),
  })),
  walls: [
    ...(['low', 'middle', 'top'] as const).flatMap((name) => edgeWalls(lines[name], openings)),
    ...edgeWalls(lines.eye, []),
    ...shape.steps.flatMap(({ x, z, run }) =>
      sideWalls({ x, z: z + run / 2, width: WIDE - 0.2, depth: run + 0.4 }, 'z'),
    ),
  ].map(turnedLine),
  pools: [
    {
      habitat: 'high-water',
      area: 'mistmere-within' as const,
      y: MOSS.eye,
      outline: turnedLine(lines.eye),
      warm: false,
      // Black, and yet it has a light in it, from under everything.
      glow: { rim: 0x7fc9b4, deep: 0x0d2430, light: 0xd8f4e4 },
      shapes: 3,
    },
  ],
} as const;

export const HIGH_MOSS_BLOCKING: Readonly<Record<string, number>> = {
  'turf-sled': 0.85,
  'peat-stack': 0.95,
  'turf-spade': 0.6,
  'turf-hut': 0.95,
  'cut-door': 1,
  'bog-pine': 0.6,
  'moss-lamp': 0.7,
  'larder-mouth': 0.8,
};
