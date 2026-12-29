import type { Corner } from '../../types.ts';
import type { LargePlaceData } from '../types.ts';
import { CROOKGABLE_AT, SPOTS } from './at.ts';
import { EVENING } from './evening.ts';
import { LANES } from './lanes.ts';
import { QUAY } from './quay.ts';
import { line, SHAPE } from './shape.ts';
import { SLATES } from './slates.ts';
import { JETTY, STACK } from './stack.ts';
import { STORY } from './story.ts';
import { VATS } from './vats.ts';

/** The ways over the roofs, a street at a time, from the lowest to the highest. */
const ROOF_WAYS: readonly (readonly Corner[])[] = [
  [
    [-50, -52],
    [-50, 2],
    [-34, 1.5],
    [-17, 1.5],
    [3, 0],
    [22, -1],
    [41, 1],
    [45, -10],
    [45, -48],
  ],
  [
    [-38, -22],
    [-22, -23.5],
    [0, -25.5],
    [24, -24],
    [32, -27],
    [34, -50],
  ],
  [
    [-20, -46],
    [-4, -58],
    [22, -46],
  ],
];

/**
 * Crookgable (task 5.133), the thieves' city and the third of the thirteen big islands:
 * Pedlar's Stack and Everybody's Evening with a town between them that is on no list. Its streets
 * lie on the roofs of the streets below. Undersold, under a boat at Lanternquay, is a branch of
 * the market here (`../../crookgableMarket.ts`).
 */
export const CROOKGABLE: LargePlaceData = {
  sea: {
    id: 'crookgable',
    name: 'Crookgable',
    note: 'A city with its hood up. Nobody here has ever seen anything.',
    ...CROOKGABLE_AT,
    radius: 100,
  },
  area: 'midway-isles',
  dock: {
    x: 4,
    z: 56,
    reach: 3,
    name: 'Lookaway Quay',
    sells: false,
    ferry: true,
    moorings: [
      { x: 8.8, z: 70, turn: 0, length: 6.3, beam: 2.4 },
      { x: 4, z: 76.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  // Both old places keep their landing: the pedlar's is the nearest to home.
  more: [
    {
      x: JETTY.x + 0.6,
      z: JETTY.z + 1.6,
      reach: 2.6,
      name: "Pedlar's Stack",
      sells: false,
      ferry: true,
      moorings: [
        { x: JETTY.x + 4.6, z: JETTY.z - 8, turn: 180, length: 6.3, beam: 2.4 },
        { x: JETTY.x, z: JETTY.z - 13.8, turn: 90, length: 15, beam: 4.7 },
      ],
    },
    {
      x: SPOTS.evening.x,
      z: SPOTS.evening.z + 12.8,
      reach: 2.6,
      name: "Everybody's Evening",
      sells: false,
      ferry: true,
      moorings: [
        { x: SPOTS.evening.x - 4.8, z: SPOTS.evening.z + 14, turn: 0, length: 6.3, beam: 2.4 },
        { x: SPOTS.evening.x, z: SPOTS.evening.z + 18.3, turn: -90, length: 15, beam: 4.7 },
      ],
    },
  ],
  wakes: [
    [0, 51],
    [-6, 52],
  ],
  // Its lanes, and the streets on the roofs, for the maps.
  roads: [...Object.values(SHAPE.ways).map(line), ...ROOF_WAYS],
  parts: [QUAY, LANES, EVENING, STACK, SLATES, VATS, STORY],
};
