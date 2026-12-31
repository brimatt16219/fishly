import { edgeWalls } from '../maps/edges.ts';
import { DECK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './glasswrack.json' with { type: 'json' };
import { LEVEL, OLD_AT } from './thunderhearth/at.ts';
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** Its middle in the sea. */
export const GLASSWRACK_AT = OLD_AT.glasswrack;
/** The height of its ground: warm ash now, and black sand only by the sea. */
export const WRACK_GROUND = LEVEL.ash;
/** The kiln, round the place's own middle, and the spot before its mouth where one blows glass. */
export const KILN_AT = { x: 3.4, z: -3.6 } as const;
export const KILN_MOUTH = { x: 4.7, z: -2.3, reach: 1.7 } as const;
/** The water in the bowl of glass, over the sea. */
const BOWL_WATER = WRACK_GROUND + 0.3;

/**
 * Glasswrack: black sand that lightning strikes over and over, and trees of
 * green glass where it did. One bowl of glass, thrown up like a splash, holds
 * water. Lettice Gaffer lives there under an upturned boat and lets anybody
 * blow a bobber of their own at her kiln (`glasswrackKiln.ts`).
 */
export const GLASSWRACK: PlaceData = {
  sea: {
    id: 'glasswrack',
    name: 'Glasswrack',
    note: 'Lightning left trees of glass here. Blow a bobber of your own at the kiln.',
    ...GLASSWRACK_AT,
    radius: 20,
  },
  area: 'ember-isles',
  shore: [['isle-glasswrack', 0, 0, 0]],
  walkways: [
    ['dock-straight', 1.6, 0, 10.6],
    ['dock-straight', 1.6, 0, 13.6],
    ['dock-end', 1.6, 0, 16.9],
  ],
  lamps: [
    ['lantern-post', 2.8, DECK, 17.9],
    ['glass-kiln', KILN_AT.x, WRACK_GROUND, KILN_AT.z, 45],
    ['hull-house', 7.4, WRACK_GROUND, -6.2, 40],
  ],
  things: [
    ['landing-bell', 4.2, WRACK_GROUND, 7.6, -15],
    ['strike-bowl', shape.bowl.x, WRACK_GROUND, shape.bowl.z],
    ['glass-tree-great', -5.4, WRACK_GROUND, -6.2, 20, 0],
    ['glass-tree-great', -5.4, WRACK_GROUND, -6.2, 20, 1],
    ['glass-tree-great', -5.4, WRACK_GROUND, -6.2, 20, 2],
    ['glass-tree-great', -5.4, WRACK_GROUND, -6.2, 20, 3],
    ['glass-tree', -9.6, WRACK_GROUND, 0.6, 0, 0],
    ['glass-tree', -8.2, WRACK_GROUND, 5.6, 60, 1],
    ['glass-tree', -0.4, WRACK_GROUND, -10.2, 200, 2],
    ['glass-tree', 10, WRACK_GROUND, -2.4, 120, 3],
    ['glass-tree', -9.4, WRACK_GROUND, -5.4, 30, 3],
    ['glass-tree', 4.6, WRACK_GROUND, 5.4, 90, 3],
    ['glass-arch', -4.6, WRACK_GROUND, 7.2, 100],
    ['float-line', 0.2, WRACK_GROUND, -5.6, 45, 0],
    ['float-line', 9.4, WRACK_GROUND, -3.9, 118, 1],
    ['blowing-bench', 7.2, WRACK_GROUND, -1.4, 45],
    ['cullet-heap', 1.2, WRACK_GROUND, -2.6, 0, 0],
    ['cullet-heap', 5.6, WRACK_GROUND, -8.8, 40, 1],
    ['log-pile', 0.6, WRACK_GROUND, -7.6, 45],
    ['bucket', 5.9, WRACK_GROUND, -4.2, 20],
    ['crate', 4.6, WRACK_GROUND, -6.6, 35, 1],
    ['driftwood', -6.6, WRACK_GROUND, 8, -20, 1],
    ['odd-flask', -7.6, WRACK_GROUND, -8.4, 30],
    ['glass-shoots', -0.2, WRACK_GROUND, 6.2, 0, 0],
    ['glass-shoots', -7.6, WRACK_GROUND, -2.2, 40, 1],
    ['glass-shoots', 2.9, WRACK_GROUND, 1.2, 90, 2],
    ['glass-shoots', -3, WRACK_GROUND, -9.6, 10, 0],
    ['glass-shoots', -10.4, WRACK_GROUND, 3, 140, 2],
    ['glass-shoots', 8.6, WRACK_GROUND, -9, 70, 1],
    ['glass-shoots', 7.9, WRACK_GROUND, 0.2, 30, 0],
  ],
  afloat: [
    ['glass-roots', 9.6, 0, 4.2, 0, 0],
    ['glass-roots', 13.4, 0, 0.4, 80, 1],
    ['glass-roots', -13.6, 0, 4.8, 30, 1],
    ['glass-roots', 7.4, 0, -13.6, 200, 0],
    ['rock', -14.2, -0.3, -7.6, 40, 1, 1.6],
    ['buoy', 11, 0, 14],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: edgeWalls(shape.rim as unknown as Outline, []),
  waters: shape.waters as unknown as PlaceData['waters'],
  pools: [{ habitat: 'strike-bowl', y: BOWL_WATER, outline: shape.pool as unknown as Outline }],
  blocking: {
    'glass-kiln': 0.92,
    'hull-house': 0.82,
    'glass-tree-great': 0.24,
    'glass-tree': 0.22,
    'glass-arch': 0.9,
    'float-line': 0.96,
    'blowing-bench': 0.85,
    'cullet-heap': 0.7,
  },
  dock: {
    x: 3.6,
    z: 8.6,
    reach: 2.5,
    name: 'Glasswrack',
    sells: false,
    ferry: true,
    moorings: [
      { x: -3, z: 15.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 1.6, z: 21.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
