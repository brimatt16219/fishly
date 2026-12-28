import { COMFORTS } from '../comforts.ts';
import { GUILDS } from '../guilds.ts';
import { OLD_BOAT } from '../insides/undersoldInsides.ts';
import type { Corner } from '../types.ts';
import { QUAY_AFLOAT, QUAY_THINGS } from './quayThings.ts';
import { CLIFF, DECK, LAWN, type Row, SAND } from './rows.ts';

/**
 * Lanternquay round the old quay. The old quay (the dock, the green and the
 * tackle shop on its terrace) is in `lanternquayLayout.ts`, at the middle of
 * the north coast. This file holds the rest, about 80 m across:
 *
 * - the market lane, running south from the green between stalls, with the
 *   notice board and the wardrobe, to the aquarium hall's doors;
 * - the harbour to the east: the harbourmaster's hut, a boat dock with two
 *   berths, the warehouse, and the cliff in the north-east corner, where the
 *   lighthouse stands, with stairs up;
 * - a few houses along the lanes south of the harbour and the aquarium;
 * - the west road, over the stream on a footbridge and through the wood;
 * - the long sandy beach along the south coast, where boats are pulled up.
 *
 * It is kept as close-packed as the old quay was: something to look at every
 * few steps. Turns are in degrees: 0 faces +z, 90 faces +x, 180 faces -z and
 * -90 faces -x.
 */

/** Where the stairs up the cliff stand: at their foot, below the gap in its wall. They climb east. */
export const STAIRS = { x: 27.2, z: -11 };

/** Where the boat dock meets the shore, east of the harbourmaster's hut. */
export const BOAT_DOCK = { x: 21, z: 8.4 };

/** The aquarium hall, at the south end of the market lane, its doors to the north. */
export const AQUARIUM = { x: 10.5, z: -24.6 };

/**
 * Walkways away from the old quay: the boat dock, running north out to sea
 * with two berths off its west side; the footbridge over the stream; the
 * cliff stairs.
 */
export const ISLAND_WALKWAYS: readonly Row[] = [
  ['dock-straight', BOAT_DOCK.x, 0, BOAT_DOCK.z],
  ['dock-straight', BOAT_DOCK.x, 0, BOAT_DOCK.z + 3],
  ['dock-straight', BOAT_DOCK.x, 0, BOAT_DOCK.z + 6],
  ['dock-end', BOAT_DOCK.x, 0, BOAT_DOCK.z + 9.3],
  ['dock-berth', BOAT_DOCK.x - 4.2, 0, 11.6, 90],
  ['dock-berth', BOAT_DOCK.x - 4.2, 0, 16.2, 90],
  ['footbridge', -21.95, 0, 2.8, 90],
  ['cliff-stairs', STAIRS.x, LAWN, STAIRS.z, -90],
];

/** The buildings away from the old quay. */
export const ISLAND_BUILDINGS: readonly Row[] = [
  // The aquarium hall, whose doors lead to each player's own.
  ['aquarium-hall', AQUARIUM.x, LAWN, AQUARIUM.z, 0],
  // The harbour: the harbourmaster's counter faces the berths; the warehouse's doors the sea.
  ['harbourmaster', 16.2, LAWN, 3.2, 0],
  ['warehouse', 25.6, LAWN, -2.2, 0],
  // Houses along the lane from the harbour to the south beach.
  ['house-tall', 25.6, LAWN, -15.4, -90, 0],
  ['house-narrow', 25.2, LAWN, -22.6, -90, 1],
  ['cottage', 14.2, LAWN, -34.8, 90, 1],
  // Along the path from the aquarium to the beach.
  ['house-tall', -3.8, LAWN, -27.6, 90, 2],
  ['house-narrow', 4.8, LAWN, -34.6, -90, 3],
  // The woodcutter's cottage, at the edge of the wood by the west road.
  ['cottage', -13.4, LAWN, -3.2, 0, 0],
];

/** Lamps along the ways, after the old quay's: only the first few cast light. */
export const ISLAND_LAMPS: readonly Row[] = [
  // Strings of lanterns over the market lane, like the one over the old quay's green.
  ['lantern-line', 10.0, LAWN, -5.4, 0],
  ['lantern-line', 10.3, LAWN, -13.0, 0],
  ['lantern-post', 7.6, LAWN, -18.8],
  ['lantern-post', 13.4, LAWN, -18.8],
  // The harbour.
  ['lantern-post', 19.9, DECK, 12.9],
  ['lantern-post', 22.1, DECK, 17.4],
  ['lantern-post', 18.6, LAWN, 4.6],
  ['lantern-post', 18.0, LAWN, -3.4],
  ['lantern-post', 26.0, LAWN, -9.4],
  ['lantern-post', 31.6, CLIFF, -12.8],
  ['lantern-post', 34.6, CLIFF, 7.8],
  // The lanes to the beach.
  ['lantern-post', 22.8, LAWN, -19.0],
  ['lantern-post', 21.6, LAWN, -29.0],
  ['lantern-post', 15.8, LAWN, -41.6],
  ['lantern-post', 2.2, LAWN, -24.0],
  ['lantern-post', -1.8, LAWN, -11.0],
  ['lantern-post', -1.0, LAWN, -40.4],
  // The west road and the wood.
  ['lantern-line', -11.6, LAWN, 2.6, 80],
  ['lantern-post', -16.6, LAWN, 4.6],
  ['lantern-post', -27.4, LAWN, 4.8],
  ['lantern-post', -30.4, LAWN, -9.6],
  ['lantern-post', -30.8, LAWN, -27.0],
  ['lantern-post', -14.2, LAWN, -39.6],
];

/** Things about the island, cluster by cluster. */
export const ISLAND_PROPS: readonly Row[] = [
  // The market lane: stalls either side, the notice board and the wardrobe among them.
  ['market-stall', 7.2, LAWN, -8.2, 90, 0],
  ['market-stall', 7.2, LAWN, -11.8, 90, 1],
  ['market-stall', 13.2, LAWN, -7.4, -90, 1],
  ['market-stall', 13.2, LAWN, -14.4, -90, 0],
  ['notice-board', 13.6, LAWN, -10.8, -90],
  // Where the lanes cross: the heaviest that anybody landed today.
  ['heaviest-board', COMFORTS.heaviest.x, LAWN, COMFORTS.heaviest.z],
  ['barrel', 6.0, LAWN, -9.9],
  ['crate', 5.9, LAWN, -10.9, 20, 1],
  ['fish-crate', 14.5, LAWN, -8.9, 80],
  ['bucket', 14.4, LAWN, -12.4, 30],
  ['barrel', 14.6, LAWN, -16.0],
  ['crate', 14.4, LAWN, -5.8, -15, 0],
  ['flowers', 6.2, LAWN, -6.4, 0, 1],
  ['flowers', 6.4, LAWN, -13.6, 40, 2],
  ['flowers', 14.4, LAWN, -11.6, 0, 0],
  ['signpost', 7.4, LAWN, -4.6, 30],
  ['bench', 13.8, LAWN, -20.6, 180],
  // Before the aquarium's doors.
  ['flowers', 8.2, LAWN, -19.6, 0, 2],
  ['flowers', 12.8, LAWN, -19.6, 0, 1],
  ['crate', 15.6, LAWN, -20.6, 10, 1],
  ['barrel', 5.2, LAWN, -20.4],
  // The harbourmaster's hut: traps, nets and an anchor by the shore.
  ['net-rack', 12.6, LAWN, 2.2, 80],
  ['crab-trap', 13.4, LAWN, 4.2, 20, 1],
  ['crab-trap', 12.4, LAWN, 3.9, -30, 0],
  ['anchor', 11.0, LAWN, 3.4, 40],
  ['barrel', 18.5, LAWN, 3.4],
  ['bucket', 14.0, LAWN, 0.4, 10],
  ['flowers', 15.0, LAWN, 0.8, 0, 2],
  ['signpost', 18.6, LAWN, -1.6, -30],
  // Keel up, and shut by day: the way down to Undersold (`undersold.ts`).
  ['old-boat', OLD_BOAT.x, OLD_BOAT.y, OLD_BOAT.z, OLD_BOAT.turn],
  // The boat dock: rope, crates and buckets, and a gull on the end.
  ['rope-coil', 20.4, DECK, 10.0, 30],
  ['bucket', 21.8, DECK, 14.4, 60],
  ['crate', 20.1, DECK, 18.5, 12, 0],
  ['crate', 20.3, DECK, 19.6, -20, 1],
  ['barrel', 22.1, DECK, 19.2],
  ['fish-crate', 22.0, DECK, 16.2, 90],
  ['crab-trap', 22.0, DECK, 12.2, 10, 0],
  ['rope-coil', 14.6, DECK, 16.2],
  ['dock-post', 19.98, DECK, 13.6],
  ['dock-post', 22.02, DECK, 10.6],
  ['gull', 23.4, 1.5, 19.9, -120],
  // Goods waiting outside the warehouse's doors, to go aboard.
  ['crate', 23.4, LAWN, 3.6, 12, 0],
  ['crate', 24.4, LAWN, 3.9, -20, 1],
  ['crate', 23.8, LAWN, 4.5, 40, 0],
  ['fish-crate', 27.0, LAWN, 3.5, 80],
  ['barrel', 28.1, LAWN, 3.8],
  ['rope-coil', 26.0, LAWN, 4.2],
  ['gull', 25.6, LAWN + 5.95, -2.2, 200],
  ['crate', 21.8, LAWN, -5.6, 30, 1],
  ['barrel', 22.0, LAWN, -6.6],
  // The cliff: a seat and a sign at the top of the stairs, looking out to sea.
  ['signpost', 31.6, CLIFF, -9.0, -60],
  ['bench', 33.6, CLIFF, 7.6, 0],
  ['bench', 40.0, CLIFF, -3.4, 90],
  ['fence', 32.0, CLIFF, 8.8, 15],
  ['fence', 39.8, CLIFF, 6.8, 50],
  ['rock', 40.2, CLIFF, -11.6, 0, 1],
  ['rock', 37.6, CLIFF, 8.8, 120, 3],
  ['flowers', 33.4, CLIFF, -6.0, 0, 0],
  ['flowers', 38.4, CLIFF, 3.6, 0, 2],
  ['bush', 34.2, CLIFF, -14.4, 0, 1],
  ['bush', 31.4, CLIFF, 4.4, 80, 2],
  ['crate', 35.2, CLIFF, -2.6, 20, 0],
  ['barrel', 35.6, CLIFF, -1.6],
  // The houses by the harbour lane: back gardens, washing, walls and flowers by the doors.
  ['flowers', 23.2, LAWN, -13.2, 0, 0],
  ['flowers', 23.0, LAWN, -24.4, 0, 2],
  ['bucket', 23.2, LAWN, -17.6, 20],
  ['washing-line', 29.0, LAWN, -15.0, 90],
  ['washing-line', 29.8, LAWN, -22.6, 90],
  ['stone-wall', 28.6, LAWN, -19.0],
  ['stone-wall', 31.6, LAWN, -19.0],
  ['fence', 28.8, LAWN, -26.2, 0],
  ['log-pile', 30.6, LAWN, -24.4, 90],
  ['flowers', 28.6, LAWN, -12.8, 0, 2],
  ['gull', 25.6, LAWN + 6.95, -15.4, 60],
  ['bench', 24.2, LAWN, -7.6, 0],
  // The guild clerk's square, west of the harbour lane: her desk, and a statue for each board of the guilds.
  ['guild-square', 16.6, LAWN, -14.9],
  ['guild-desk', 17.6, LAWN, -14.9, 90],
  ...GUILDS.boards.map(
    ({ id, place }) => [`guild-statue-${id}`, place.x, place.y, place.z, place.turn] as const,
  ),
  ['signpost', 22.8, LAWN, -12.6, -60],
  // The cottage over the lane from the aquarium.
  ['flowers', 16.6, LAWN, -33.2, 0, 1],
  ['flowers', 16.6, LAWN, -36.4, 0, 0],
  ['washing-line', 11.0, LAWN, -34.8, 90],
  ['fence', 12.2, LAWN, -38.6, 0],
  ['fence', 14.8, LAWN, -38.6, 10],
  ['barrel', 16.4, LAWN, -31.8],
  // The two houses on the path to the beach.
  ['flowers', -1.2, LAWN, -25.6, 0, 2],
  ['flowers', -1.2, LAWN, -29.8, 0, 1],
  ['washing-line', -8.4, LAWN, -27.6, 90],
  ['stone-wall', -6.4, LAWN, -31.6],
  ['stone-wall', -3.4, LAWN, -31.6],
  ['bucket', -1.6, LAWN, -31.0, 40],
  ['flowers', 2.8, LAWN, -36.6, 0, 0],
  ['crate', 7.6, LAWN, -32.8, 10, 1],
  ['log-pile', 7.8, LAWN, -36.6, 90],
  ['gull', -3.8, LAWN + 6.95, -27.6, -40],
  ['signpost', 3.0, LAWN, -16.0, 120],
  // The woodcutter's cottage, with logs, a chopping stump and a fence.
  ['log-pile', -10.0, LAWN, -2.4, 90],
  ['log-pile', -10.2, LAWN, -4.4, 80],
  ['stump', -11.0, LAWN, -6.2],
  ['fence', -16.4, LAWN, -5.2, 90],
  ['fence', -15.6, LAWN, -0.6, 20],
  ['flowers', -12.0, LAWN, -0.8, 0, 1],
  ['bucket', -14.8, LAWN, -0.9, 0],
  // The workbench by his door, which is for anybody (`BENCH`).
  ['workbench', -12.6, LAWN, 0.9, 0],
  // The footbridge: a sign at each end, and a bench by the stream.
  ['signpost', -16.8, LAWN, 1.0, 120],
  ['signpost', -27.0, LAWN, 1.2, 200],
  ['bench', -16.6, LAWN, -8.4, -90],
  ['bucket', -17.6, LAWN, -6.6, 0],
  // The wood: a woodpile and stumps where trees were felled, and a seat by the road.
  ['log-pile', -29.4, LAWN, -4.4, 20],
  ['stump', -28.6, LAWN, -6.2],
  ['stump', -33.6, LAWN, -18.4],
  ['log-pile', -25.2, LAWN, -22.2, 60],
  ['bench', -27.6, LAWN, -16.0, 90],
  ['signpost', -29.2, LAWN, -26.0, 160],
  ['stump', -17.6, LAWN, -35.2],
  // The pond in the middle of the island, where the stream rises: a seat, rocks on the bank and a boat pulled up.
  ['bench', -0.2, LAWN, -16.4, -90],
  // The one red tree of the island, which leans over the pond.
  ['quay-red-tree', 0.8, LAWN, -19.5, 0],
  ['flowers', -1.0, LAWN, -12.4, 0, 2],
  ['flowers', -5.2, LAWN, -9.2, 0, 0],
  ['flowers', -12.0, LAWN, -24.0, 0, 1],
  ['rock', -2.0, 0.35, -17.8, 40, 2],
  ['rock', -13.8, 0.35, -19.9, 200, 0],
  ['rowboat', -8.6, SAND + 0.16, -10.6, 100, 1, 1, 8],
  ['crab-trap', -11.8, LAWN, -9.4, 20, 0],
  ['log-pile', -14.4, LAWN, -11.0, 0],
  // The south beach: boats pulled up, nets drying, traps and anchors.
  ['rowboat', -6.4, SAND + 0.16, -49.2, 95, 0, 1, 9],
  ['rowboat', 5.8, SAND + 0.16, -49.6, 80, 1, 1, -8],
  ['rowboat', 21.4, SAND + 0.16, -47.6, 110, 2, 1, 7],
  ['net-rack', -2.4, SAND, -48.4, 5],
  ['net-rack', 10.6, SAND, -48.8, -10],
  ['crab-trap', -4.0, SAND, -50.4, 30, 1],
  ['crab-trap', 8.0, SAND, -50.8, -20, 0],
  ['crab-trap', 18.6, SAND, -48.6, 10, 1],
  ['anchor', 2.4, SAND, -49.8, -30],
  ['anchor', -14.6, SAND, -48.2, 20],
  ['barrel', 13.2, SAND, -48.4],
  ['fish-crate', 14.2, SAND, -48.9, 70],
  ['bucket', -0.8, SAND, -50.0, 40],
  ['rope-coil', 24.4, SAND, -46.6],
  ['bench', 5.0, LAWN, -45.6, 180],
  ['bench', -9.6, LAWN, -45.0, 180],
  ['signpost', 13.0, LAWN, -42.0, 60],
  ['flowers', 0.6, LAWN, -45.0, 0, 2],
  ['flowers', 18.0, LAWN, -43.6, 0, 1],
  // The west beach by the stream's mouth.
  ['rowboat', -31.0, SAND + 0.16, 6.8, 120, 1, 1, 8],
  ['crab-trap', -28.4, SAND, 7.4, 20, 0],
  ['anchor', -33.6, SAND, 5.2, -30],
  ['net-rack', -35.2, LAWN, -2.0, 70],
  ...QUAY_THINGS,
];

/** Afloat off the docks and round the coast. */
export const ISLAND_AFLOAT: readonly Row[] = [
  ['quay-red-leaves', -4.6, 0, -18.4, 0, 0],
  ['quay-red-leaves', -7.2, 0, -14.6, 70, 1],
  ['buoy', 31.0, 0, 24.0],
  ['buoy', -13.6, 0, 14.0],
  ['buoy', -30.0, 0, 13.0],
  ['buoy', 36.0, 0, 16.0],
  ['buoy', -38.0, 0, -44.0],
  ['buoy', 30.0, 0, -50.0],
  ['rowboat', 46.0, 0, -22.0, 20, 0],
  ...QUAY_AFLOAT,
];

/** Paths of paving stones, each a line of corners. */
export const ISLAND_PATHS: readonly (readonly Corner[])[] = [
  // The market lane, from the old quay's green to the aquarium's doors.
  [
    [4.6, -1.3],
    [6.6, -1.5],
    [8.4, -2.2],
    [9.6, -4],
    [9.9, -6],
    [10.2, -10],
    [10.4, -15],
    [10.5, -18.6],
  ],
  // The harbour road, from the market lane to the boat dock.
  [
    [8.4, -2.2],
    [12, -2],
    [16, -0.6],
    [19.6, 0.6],
    [20.2, 4.6],
  ],
  // From the harbour road to the cliff stairs.
  [
    [19.6, 0.6],
    [19.9, -5],
    [21.6, -9.6],
    [24.5, -11.2],
    [STAIRS.x - 0.4, STAIRS.z],
  ],
  // The harbour lane, past the houses to the south beach.
  [
    [21.6, -9.6],
    [21.2, -15],
    [20.4, -22],
    [19.6, -30],
    [17.4, -37],
    [14, -43.4],
  ],
  // From the market lane past the aquarium's west side to the beach.
  [
    [10.4, -16.6],
    [5, -17.4],
    [1.4, -20],
    [0.4, -27],
    [0.8, -35],
    [-0.6, -43.6],
  ],
  // Along the top of the south beach.
  [
    [-10, -44.2],
    [-0.6, -43.6],
    [8, -43.4],
    [14, -43.4],
  ],
  // The west road, from the foot of the terrace steps to the footbridge over the stream, and on
  // through the wood to the south beach.
  [
    [-2.6, 1.3],
    [-5, 1.6],
    [-7.2, 1.9],
    [-9, 2],
    [-14, 3.2],
    [-16.8, 3],
  ],
  [
    [-27.2, 2.8],
    [-30, 0.6],
    [-32.2, -6],
    [-31.6, -14],
    [-29, -24],
    [-24.6, -33],
    [-18, -40.4],
    [-10, -44.2],
  ],
];
