import type { Corner } from '../types.ts';
import { CLIFF, DECK, LAWN, type Row, SAND } from './rows.ts';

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

/** Where the boat dock meets the shore, by the harbourmaster's hut. */
export const BOAT_DOCK = { x: 26, z: 12 };

/**
 * Walkways away from the old quay: the boat dock, running west into the bay
 * with two berths and a platform at its end; the footbridge over the stream;
 * and the cliff stairs.
 */
export const WILD_WALKWAYS: readonly Row[] = [
  ['dock-straight', 24.5, 0, BOAT_DOCK.z, 90],
  ['dock-straight', 21.5, 0, BOAT_DOCK.z, 90],
  ['dock-straight', 18.5, 0, BOAT_DOCK.z, 90],
  ['dock-end', 15.2, 0, BOAT_DOCK.z, 90],
  ['dock-berth', 23.9, 0, BOAT_DOCK.z + 4.2],
  ['dock-berth', 20.3, 0, BOAT_DOCK.z + 4.2],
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
  ['house-tall', 35.2, LAWN, -4.7, -90, 1],
  ['house-tall', 35.2, LAWN, -11.5, -90, 2],
  // Its south side: the aquarium hall, shut until the aquarium opens, between two houses.
  ['aquarium-hall', 24.5, LAWN, -18.8, 0],
  ['cottage', 14.4, LAWN, -16.8, 0, 0],
  ['house-narrow', 34.6, LAWN, -17.0, 0, 3],
  // The harbourmaster's hut, where the harbour road meets the bay, its counter to the boat dock.
  ['harbourmaster', 26.8, LAWN, 7.0, 0],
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
  // Strings of lanterns over the ways in, like the one over the old quay's green.
  ['lantern-line', 16.4, LAWN, -5.2, 90],
  ['lantern-line', 30.2, LAWN, 15, 0],
  ['lantern-line', 30.3, LAWN, 38, 0],
  ['lantern-line', 47, LAWN, -8, 90],
  ['lantern-line', -14.2, LAWN, 3.6, 80],
  ['lantern-post', 17.2, LAWN, -2.4],
  ['lantern-post', 31.8, LAWN, -2.4],
  ['lantern-post', 17.2, LAWN, -13.8],
  ['lantern-post', 31.8, LAWN, -13.8],
  ['lantern-post', 11.2, LAWN, -5.4],
  ['lantern-post', 29.0, LAWN, 9],
  ['lantern-post', 14.0, DECK, 9.8],
  ['lantern-post', 25.7, LAWN, 10.3],
  ['lantern-post', 28.8, LAWN, 21],
  ['lantern-post', 28.8, LAWN, 33],
  ['lantern-post', 29.0, LAWN, 45],
  ['lantern-post', 34.2, LAWN, 53.2],
  ['lantern-post', 40, LAWN, -9.6],
  ['lantern-post', 52, LAWN, -9.2],
  ['lantern-post', -20, LAWN, 3.2],
  ['lantern-post', -27.6, LAWN, 12.7],
  ['lantern-post', -31.1, LAWN, 30],
  ['lantern-post', -42.6, LAWN, 54.8],
  ['lantern-post', -47.5, CLIFF, 61.5],
  ['lantern-post', 44.3, CLIFF, 61.5],
];

/** Things about the town. */
export const TOWN_PROPS: readonly Row[] = [
  // The notice board, on the square's west edge, facing into it.
  ['notice-board', 17.6, LAWN, -11.2, 90],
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
  // Flowers by the doors, and a bucket left out, as round the old quay's green.
  ['flowers', 18.0, LAWN, -1.9, 0, 0],
  ['flowers', 26.4, LAWN, -1.6, 30, 1],
  ['bucket', 29.7, LAWN, -2.2, 20],
  ['flowers', 33.0, LAWN, -6.9, 0, 2],
  ['flowers', 20.6, LAWN, -15.2, 0, 1],
  ['flowers', 32.6, LAWN, 11.0, 0, 0],
  ['flowers', 33.2, LAWN, 34.6, 0, 2],
  ['flowers', 33.0, LAWN, 47.0, 0, 1],
  ['flowers', 43.6, LAWN, -5.6, 0, 0],
  ['flowers', 47.6, LAWN, -10.6, 0, 2],
  // Gulls on the roofs and the warehouse.
  ['gull', 19.5, LAWN + 6.95, 0.6, 30],
  ['gull', 35.5, LAWN + 6.95, 18.0, 200],
  ['gull', 36.0, LAWN + 5.95, 25.0, -60],
  ['gull', 42.0, LAWN + 6.95, -3.6, 120],
  // Signposts where the ways meet.
  ['signpost', 15.6, LAWN, -8.4, 60],
  ['signpost', 32.6, LAWN, 3.2, -30],
  ['signpost', -29.6, LAWN, 16.8, 120],
  ['signpost', -34.6, LAWN, 45.4, 200],
  // The bay side of the harbour road: nets drying, traps and a rope, as on the old quay.
  ['net-rack', 27.8, LAWN, 18.0, 90],
  ['crab-trap', 27.6, LAWN, 21.0, 30, 1],
  ['crab-trap', 28.0, LAWN, 21.9, -20, 0],
  ['net-rack', 28.4, LAWN, 44.5, 80],
  ['barrel', 27.9, LAWN, 47.3],
  ['rope-coil', 24.0, DECK, 12.9, 10],
  ['anchor', 27.6, LAWN, 15.8, 30],
  // The warehouse's doors open onto the road: goods waiting to go aboard.
  ['crate', 32.4, LAWN, 24.9, 12, 0],
  ['crate', 32.6, LAWN, 29.4, -20, 1],
  ['fish-crate', 32.3, LAWN, 30.6, 80],
  ['bucket', 32.5, LAWN, 23.9, 0],
  // Back gardens behind the harbour road.
  ['fence', 40.2, LAWN, 21.6, 90],
  ['fence', 40.2, LAWN, 23.6, 90],
  ['flowers', 39.4, LAWN, 22.6, 0, 1],
  ['fence', 40.6, LAWN, 44.4, 90],
  ['bush', 41.6, LAWN, 46.6, 0, 2],
  ['log-pile', 41.0, LAWN, 31.6, 90],
  ['stump', 41.6, LAWN, 34.0],
  // The east beach, where the lane comes out: a boat pulled up, nets and an anchor.
  ['rowboat', 61.2, SAND + 0.16, -10.6, 100, 2, 1, 8],
  ['net-rack', 58.6, LAWN, -3.8, 10],
  ['anchor', 60.6, SAND, -6.6, 40],
  ['crab-trap', 61.4, SAND, -8.0, 10, 0],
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

/** Afloat in the bay, off the harbour road. The boat dock comes later, between them. */
export const TOWN_AFLOAT: readonly Row[] = [
  ['rowboat', 22.1, 0, 16.6, 0, 2],
  ['fishing-boat', 17.6, 0, 18.0, 180],
  ['rowboat', 24.6, 0, 20.5, 10, 1],
  ['rowboat', 25.6, 0, 43.0, 170, 0],
  ['buoy', 20.0, 0, 22.0],
  ['buoy', 15.5, 0, 35.0],
  ['buoy', 21.5, 0, 48.0],
  ['buoy', -18.0, 0, 30.0],
  ['buoy', -12.0, 0, 46.0],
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
    [4.6, -1.3],
    [6.6, -1.5],
    [8.4, -2.2],
    [10.5, -3.3],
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
