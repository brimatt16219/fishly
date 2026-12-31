import { edgeWalls } from '../maps/edges.ts';
import { turned } from '../maps/emberjawCaldera.ts';
import footprintsData from '../maps/footprints.json' with { type: 'json' };
import { DECK, insideOutline, placements, type Row, scatter } from '../maps/rows.ts';
import type { Corner, Footprints } from '../types.ts';
import shape from './slagwaterCut.json' with { type: 'json' };
import { OLD_AT } from './thunderhearth/at.ts';
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/**
 * Slagwater Cut (task 4.11): where the drool of the giant of Emberjaw comes up
 * out of the sea floor and sets. A path of black stone runs across the first
 * picture with a field of lava under a crust above it and blue sea below, each
 * a step away. The crust parts and shuts by the hour (`slagwaterCut.ts` beside
 * this folder), and slag runs under the path and drips into the sea.
 *
 * As Emberjaw is, it is written as the first camera sees it, x to the right and
 * +z towards the sea, and turned by 45 degrees. Its outlines and its cracks are
 * in `slagwaterCut.json`, which Blender reads too (tools/models/place_slagwater_cut.py).
 */
export const CUT_AT = OLD_AT.cut;
/** The tops of the path and of the crust, and how high the lava stands under it. */
export const CUT = { path: 1.1, crust: 0.82, lava: 0.6 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot as this file writes it, round the place's own middle. */
const spot = (x: number, z: number): { x: number; z: number } => {
  const [toX, toZ] = turned(x, z);
  return { x: round(toX), z: round(toZ) };
};
/** The same in the sea. */
export const inCut = (x: number, z: number): { x: number; z: number } => {
  const { x: toX, z: toZ } = spot(x, z);
  return { x: round(CUT_AT.x + toX), z: round(CUT_AT.z + toZ) };
};
const line = (corners: Outline): Corner[] => corners.map(([x, z]) => turned(x, z));
const rows = (list: readonly Row[]): Row[] =>
  list.map(([model, x, y, z, turn = 0, ...rest]) => {
    const at = spot(x, z);
    return [model, at.x, y, at.z, turn + 45, ...rest];
  });

const rock = shape.land.rock as unknown as Outline;
const field = shape.field as unknown as Outline;

const { path: PATH } = CUT;

/** Everybody's things, along the two ends of the path. The middle of it is kept clear. */
const THINGS: readonly Row[] = [
  ['landing-bell', -15.6, PATH, 6.2, -10],
  ['crust-slate', -14.6, PATH, 1.9, 8],
  ['pole-rack', -21.6, PATH, 2.7, 4],
  ['bench', -6.4, PATH, 4.7, 180],
  ['bench', 13, PATH, 5.7, 184],
  ['barrel', -26.4, PATH, 5.2],
  ['crate', -25.2, PATH, 6.1, 20, 1],
  ['slag-heap', -27.4, PATH, 0.4, 0, 0],
  ['slag-heap', 25.6, PATH, 0.6, 70, 1],
  ['slag-heap', 21, PATH, 6.6, 140, 0],
  ['bucket', -22.8, PATH, 5, 30],
  // The one that never fell.
  ['cold-drip', 25.6, PATH, 4.2, 0],
];

const LAMPS: readonly Row[] = [
  ['slag-spout', -11.4, 0, -18, 0],
  ['crust-hut', -25.4, PATH, 2.4, 42],
  ['slag-brazier', -18, PATH, 2, 0],
  ['slag-brazier', -8.4, PATH, 1.2, 0],
  ['slag-brazier', 8, PATH, 1.2, 0],
  ['slag-brazier', 21.6, PATH, 1.4, 0],
  ['lantern-post', -20.3, DECK, 10.6],
  ['lantern-post', -17.6, DECK, 16],
];

const AFLOAT: readonly Row[] = [
  ['pumice', -31, 0, 12, 0, 0, 1.2],
  ['pumice', -5, 0, 14.6, 40, 1, 0.9],
  ['pumice', 12, 0, 13.4, 100, 0, 0.8],
  ['pumice', 27, 0, 12.4, 10, 1, 1.3],
  ['buoy', -8.6, 0, 21],
  ['buoy', -29.6, 0, 21],
];

const standing = placements([...THINGS, ...LAMPS]);
/** Little things blown about the path, off its middle and off the runnels. */
const STREWN = scatter(
  {
    models: [
      ['slag-crumbs', 3],
      ['glass-tears', 2],
    ],
    area: rock,
    avoid: [
      field,
      // What lies behind the field is the wall of it, which is not flat.
      [
        [-34, -1.6],
        [34, -1.6],
        [34, -24],
        [-34, -24],
      ],
      ...(shape.runnels as unknown as Outline).map(([x, z]): Corner[] => [
        [x - 1, -2],
        [x + 1, -2],
        [x + 1, z + 1],
        [x - 1, z + 1],
      ]),
    ],
    y: PATH,
    count: 34,
    gap: 0.3,
    sizes: [0.7, 1.15],
    seed: 411,
  },
  standing,
  footprintsData as unknown as Footprints,
).map(
  ({ model, variant = 0, x, y, z, turn = 0, scale }): Row => [
    model,
    x,
    y,
    z,
    (turn * 180) / Math.PI,
    variant,
    scale,
  ],
);

/** Whether a spot of this file lies in the field of lava, for its tests. */
export const inField = (x: number, z: number): boolean => insideOutline(field, x, z);

export const SLAGWATER_CUT: PlaceData = {
  sea: {
    id: 'slagwater-cut',
    name: 'Slagwater Cut',
    note: 'Lava on one side of the path and sea on the other. Mind which cracks glow.',
    ...CUT_AT,
    radius: 36,
  },
  area: 'ember-isles',
  shore: [
    ['isle-slagwater-cut', 0, 0, 0, 45],
    ['isle-slagwater-crust', 0, CUT.lava - 0.06, 0, 45],
  ],
  cliffs: [['isle-slagwater-wall', 0, 0, 0, 45]],
  walkways: rows([
    ['dock-straight', -19, 0, 9.5],
    ['dock-straight', -19, 0, 12.5],
    ['dock-end', -19, 0, 15.8],
  ]),
  lamps: rows(LAMPS),
  things: rows([...THINGS, ...STREWN]),
  afloat: rows(AFLOAT),
  land: { rock: line(rock) },
  walls: [
    ...edgeWalls(field, []),
    // Nobody goes round behind the field, wading or not.
    [
      [-23.8, -1.6],
      [-34, -1.6],
    ],
    [
      [23.4, -1.8],
      [34, -1.8],
    ],
  ].map((wall) => line(wall as unknown as Outline)),
  waters: [{ habitat: 'quench', outline: line(shape.water as unknown as Outline) }],
  pools: [{ habitat: 'red-cracks', y: CUT.lava, outline: line(field) }],
  blocking: {
    'crust-hut': 0.92,
    'crust-slate': 0.9,
    'pole-rack': 0.9,
    'slag-heap': 0.75,
    'slag-brazier': 0.8,
    'cold-drip': 0.8,
    'slag-spout': 0.9,
    pumice: 0.85,
  },
  dock: {
    ...spot(-15.6, 7),
    reach: 2.4,
    name: 'Slagwater Cut',
    sells: false,
    ferry: true,
    moorings: [
      { ...spot(-23, 14), turn: 45, length: 6.3, beam: 2.4 },
      { ...spot(-19, 20.8), turn: -45, length: 15, beam: 4.7 },
    ],
  },
};
