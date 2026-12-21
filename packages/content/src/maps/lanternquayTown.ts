import type { Corner } from '../types.ts';
import { CLIFF, LAWN, type Row, SAND } from './rows.ts';

/**
 * Lanternquay's town and the ways across the island. The old quay (the dock,
 * the green and the tackle shop on its terrace) is at the head of the bay, in
 * `lanternquayLayout.ts`. East of it is the market square; the harbour road
 * runs from the square up the east arm of the horseshoe to the cliff with the
 * lighthouse, and a lane runs from the square to the east beach. A path leads
 * west from the old quay through the wood, round the pond, to the west cliff.
 *
 * Turns are in degrees: 0 faces +z, 90 faces +x, 180 faces -z and -90 faces -x.
 */

/** Where the stairs up each cliff stand, at the foot of the gap in its wall. */
export const WEST_STAIRS = { x: -45, z: 55.7 };
export const EAST_STAIRS = { x: 46, z: 56.4 };

/** Walkways in the wilds: the footbridge over the stream and the cliff stairs. */
export const WILD_WALKWAYS: readonly Row[] = [
  ['footbridge', -63, 0, 30.1],
  ['cliff-stairs', WEST_STAIRS.x, LAWN, WEST_STAIRS.z, 180],
  ['cliff-stairs', EAST_STAIRS.x, LAWN, EAST_STAIRS.z, 180],
];

/** Fifteen houses and a warehouse. */
export const TOWN_BUILDINGS: readonly Row[] = [
  // The market square's north side, backing onto the beach at the head of the bay.
  ['house-tall', 19.5, LAWN, 0.6, 180, 0],
  ['house-narrow', 24.5, LAWN, 0.8, 180, 1],
  ['house-narrow', 28.2, LAWN, 0.8, 180, 2],
  // Its east side.
  ['house-tall', 35.2, LAWN, -5.5, -90, 1],
  ['house-tall', 35.2, LAWN, -11, -90, 2],
  // Its south side. The aquarium hall will stand between these two.
  ['cottage', 18.5, LAWN, -17.2, 0, 0],
  ['house-narrow', 30.5, LAWN, -17.5, 0, 3],
  // The harbour road, facing the bay.
  ['house-narrow', 35, LAWN, 12, -90, 0],
  ['house-tall', 35.5, LAWN, 18.5, -90, 3],
  ['warehouse', 36, LAWN, 27, -90],
  ['house-tall', 35.5, LAWN, 36, -90, 0],
  ['cottage', 35.5, LAWN, 42.5, -90, 1],
  ['house-narrow', 35, LAWN, 48.5, -90, 2],
  // The lane to the east beach.
  ['house-tall', 42, LAWN, -3.2, 180, 2],
  ['cottage', 49, LAWN, -3.4, 180, 0],
  ['house-narrow', 45.5, LAWN, -12.8, 0, 1],
];

/** Lamps along the roads and round the square. */
export const TOWN_LAMPS: readonly Row[] = [
  ['lantern-post', 17.2, LAWN, -2.4],
  ['lantern-post', 31.8, LAWN, -2.4],
  ['lantern-post', 17.2, LAWN, -13.8],
  ['lantern-post', 31.8, LAWN, -13.8],
  ['lantern-post', 11.2, LAWN, -5.4],
  ['lantern-post', 29.0, LAWN, 9],
  ['lantern-post', 28.8, LAWN, 21],
  ['lantern-post', 28.8, LAWN, 33],
  ['lantern-post', 29.0, LAWN, 45],
  ['lantern-post', 32.5, LAWN, 54.3],
  ['lantern-post', 40, LAWN, -9.6],
  ['lantern-post', 52, LAWN, -9.2],
  ['lantern-post', -20, LAWN, 3.2],
  ['lantern-post', -30.2, LAWN, 13],
  ['lantern-post', -31.1, LAWN, 30],
  ['lantern-post', -44, LAWN, 53.4],
  ['lantern-post', -47.5, CLIFF, 61.5],
  ['lantern-post', 44.3, CLIFF, 61.5],
];

/** Things about the town. */
export const TOWN_PROPS: readonly Row[] = [
  // Market stalls, benches and barrels in the square.
  ['market-stall', 20.8, LAWN, -6.8, 90, 0],
  ['market-stall', 20.8, LAWN, -10.6, 90, 1],
  ['market-stall', 28.0, LAWN, -12.4, 0, 0],
  ['bench', 26.0, LAWN, -6.0, 0],
  ['bench', 26.0, LAWN, -9.0, 180],
  ['barrel', 18.4, LAWN, -8.7],
  ['crate', 29.4, LAWN, -13.0, 20, 1],
  ['crate', 33.0, LAWN, -2.8, -10, 0],
  ['barrel', 17.0, LAWN, 2.4],
  ['flowers', 30.0, LAWN, -1.6, 40, 2],
  // Along the harbour road.
  ['barrel', 31.6, LAWN, 23.4],
  ['barrel', 32.2, LAWN, 24.2],
  ['crate', 31.6, LAWN, 31.0, 15, 0],
  ['fish-crate', 31.7, LAWN, 32.3, 80],
  ['rope-coil', 28.3, LAWN, 27.0],
  ['bench', 28.4, LAWN, 39.0, -90],
  // Back gardens: washing lines and walls.
  ['washing-line', 40.6, LAWN, 15.2, 90],
  ['washing-line', 40.4, LAWN, 39.2, 90],
  ['stone-wall', 39.2, LAWN, 9.6],
  ['stone-wall', 39.2, LAWN, 51.0],
  ['stone-wall', 45.5, LAWN, -0.6],
  ['stone-wall', 48.5, LAWN, -0.6],
  ['washing-line', 45.5, LAWN, -16.2],
  ['flowers', 41.5, LAWN, -0.9, 0, 0],
  ['bush', 38.2, LAWN, -15.4, 0, 1],
  // A seat on each cliff, looking out to sea.
  ['bench', -45.5, CLIFF, 76.5, 180],
  ['signpost', -43.2, CLIFF, 61.5, 160],
  ['bench', 39.5, CLIFF, 76.0, 200],
  // The beach by the footbridge.
  ['rowboat', -64.8, SAND + 0.16, 20.5, 95, 0, 1, 9],
  ['rowboat', -65.2, SAND + 0.16, 40.5, 80, 1, 1, -8],
  ['crab-trap', -62.4, SAND, 38.6, 30, 1],
  ['anchor', -61.5, SAND, 21.6, -30],
];

/** The paving of the square, in squares of 3 m. */
export const SQUARE: readonly Row[] = [18.5, 21.5, 24.5, 27.5, 30.5].flatMap((x, i) =>
  [-12.5, -9.5, -6.5, -3.5].map(
    (z, j): Row => ['cobbles', x, LAWN, z, ((i + j) % 4) * 90, (i * 2 + j) % 3],
  ),
);

/** Paths of paving stones, each a line of corners. */
export const TOWN_PATHS: readonly (readonly Corner[])[] = [
  // From the old quay's paving to the square.
  [
    [5.2, -2.4],
    [9, -3.4],
    [13, -4.2],
    [16.5, -5],
  ],
  // The harbour road, from the square to the east cliff's stairs.
  [
    [31.5, -1.5],
    [30.8, 4],
    [30.5, 10],
    [30, 20],
    [30, 30],
    [30.2, 40],
    [30.8, 50],
    [33, 55],
    [40, 55.8],
    [EAST_STAIRS.x, EAST_STAIRS.z - 0.6],
  ],
  // The lane from the square to the east beach.
  [
    [32.4, -8],
    [38, -8.2],
    [44, -8],
    [50, -7.6],
    [57, -7.5],
  ],
  // West from the old quay, through the wood and round the pond to the west cliff.
  [
    [-9, 2],
    [-14, 3.4],
    [-21, 4.4],
    [-27, 8.6],
    [-31, 15],
    [-32.4, 22],
    [-32.1, 28],
    [-32.2, 34],
    [-34, 41],
    [-38, 47.5],
    [-43, 52.6],
    [WEST_STAIRS.x, WEST_STAIRS.z - 0.6],
  ],
];
