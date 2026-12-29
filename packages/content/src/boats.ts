import { emberjaw } from './caldera.ts';
import { CANDLE_DOCK } from './insides/candleFolk.ts';
import { JOKE_BOATS } from './jokeBoats.ts';
import { at } from './maps/quayPlaces.ts';
import { MORE_BOATS } from './moreBoats.ts';
import { CREW_BOATS } from './places/crews/ships.ts';
import { SMALL_PLACES } from './places/index.ts';
import { LARGE_PLACES } from './places/large.ts';
import type { Boat, BoatDock } from './types.ts';

/**
 * The boats players own. Each is bought once, or earned, and kept for good:
 * no upkeep, no damage and nothing to run out. A boat is for getting about
 * and for company. It never holds fish and gives no luck or better bites.
 *
 * Each is a Blender model named `boat-<id>` (`tools/models/fleet.py`), and
 * one with `sails` has two more, `-set` and `-furled`. The bow is at +z.
 * `deck` lists the flat pieces a player may stand on, as [lowest x, lowest z,
 * highest x, highest z, height over the sea]; they are drawn in a step from
 * the boards, so a player's body never goes through them. Players walk
 * between pieces that touch or overlap, up or down a step at most. `posts`
 * are masts and wheels to walk round, as [x, z, how near a player gets].
 *
 * The first few are cheap, so that nobody waits long to get out on the
 * water. After those, each is a goal for hours of play in the areas to come.
 */
export const BOATS: readonly Boat[] = [
  // --- Working boats ---
  {
    id: 'rowboat',
    name: 'Rowboat',
    description: 'Four metres of honest planks. Everyone starts somewhere.',
    fleet: 'working',
    soldIn: 'lanternquay',
    price: 1_500,
    level: 5,
    places: 2,
    speed: 4,
    turn: 80,
    gather: 1.6,
    length: 4.1,
    beam: 1.5,
    helm: { x: 0, z: -0.9 },
    deck: [
      [-0.4, -1.3, 0.4, 0.6, 0.22],
      [-0.25, 0.6, 0.25, 0.95, 0.22],
    ],
    posts: [],
  },
  {
    id: 'sailing-skiff',
    name: 'Sailing Skiff',
    description: 'One mast, two sails, and a tiller that listens.',
    fleet: 'working',
    soldIn: 'lanternquay',
    price: 8_000,
    level: 12,
    places: 2,
    speed: 6,
    turn: 75,
    gather: 2.2,
    length: 5.2,
    beam: 1.8,
    helm: { x: 0, z: -1.4 },
    deck: [
      [-0.45, -1.7, 0.45, -1.0, 0.3],
      [-0.58, -1.0, 0.58, 0.6, 0.3],
    ],
    posts: [],
    sails: true,
  },
  {
    id: 'fishing-boat',
    name: 'Fishing Boat',
    description: 'A warm wheelhouse, and a wide deck for four rods.',
    fleet: 'working',
    soldIn: 'lanternquay',
    price: 40_000,
    level: 30,
    places: 4,
    speed: 6.5,
    turn: 60,
    gather: 2.6,
    length: 7.7,
    beam: 2.7,
    helm: { x: 0, z: 0.5 },
    deck: [
      [-0.85, -2.65, 0.85, -1.8, 0.55],
      [-1, -1.8, 1, 0.65, 0.55],
    ],
    posts: [],
  },
  // --- Fast boats ---
  {
    id: 'outrigger-canoe',
    name: 'Outrigger Canoe',
    description: 'Turns on a wave top. Keep your balance.',
    fleet: 'fast',
    soldIn: 'lanternquay',
    price: 25_000,
    level: 20,
    places: 2,
    speed: 7.5,
    turn: 110,
    gather: 1.3,
    length: 6.2,
    beam: 1.4,
    helm: { x: 0, z: -1.4 },
    deck: [[-0.14, -1.8, 0.14, 1.8, 0.24]],
    posts: [],
  },
  {
    id: 'catamaran',
    name: 'Catamaran',
    description: 'Two hulls, one big sail, and a net to lie in.',
    fleet: 'fast',
    soldIn: 'lanternquay',
    price: 120_000,
    level: 45,
    places: 3,
    speed: 9,
    turn: 70,
    gather: 2,
    length: 7.6,
    beam: 3.8,
    helm: { x: 0, z: -2.3 },
    deck: [
      [-1.3, -2.7, 1.3, 0.45, 0.62],
      [-0.85, 0.45, 0.85, 2, 0.57],
    ],
    posts: [[0, 0.72, 0.34]],
    sails: true,
  },
  {
    id: 'racing-cutter',
    name: 'Racing Cutter',
    description: 'Built to win. The paint alone took a month.',
    fleet: 'fast',
    soldIn: 'lanternquay',
    price: 500_000,
    level: 90,
    places: 3,
    speed: 11,
    turn: 65,
    gather: 2.6,
    length: 9.2,
    beam: 2.4,
    helm: { x: 0, z: -3.3 },
    deck: [
      [-0.5, -3.6, 0.5, -3, 0.62],
      [-0.8, -3, 0.8, 0.8, 0.62],
      [-0.6, 0.8, 0.6, 1.5, 0.62],
    ],
    posts: [
      [0, -2.7, 0.32],
      [0, 1.1, 0.36],
    ],
    sails: true,
  },
  // --- Big decks ---
  {
    id: 'ketch',
    name: 'Ketch',
    description: 'Two masts, a snug deckhouse, and room for friends.',
    fleet: 'deck',
    soldIn: 'lanternquay',
    price: 200_000,
    level: 60,
    places: 6,
    speed: 6,
    turn: 50,
    gather: 3.4,
    length: 11.1,
    beam: 3.4,
    helm: { x: 0, z: -3.4 },
    deck: [
      [-0.9, -4.7, 0.9, -4, 0.85],
      [-1.2, -4, 1.2, -1.3, 0.85],
      [-1.3, -1.4, -1, 1.5, 0.85],
      [1, -1.4, 1.3, 1.5, 0.85],
      [-1.2, 1.45, 1.2, 1.9, 0.85],
      [-0.95, 1.9, 0.95, 2.6, 0.85],
    ],
    posts: [
      [0, -4.35, 0.35],
      [0, -2.75, 0.34],
      [0, 1.75, 0.38],
    ],
    sails: true,
  },
  {
    id: 'paddle-steamer',
    name: 'Paddle Steamer',
    description: 'She arrives when she arrives, and everyone hears about it.',
    fleet: 'deck',
    soldIn: 'lanternquay',
    price: 900_000,
    level: 130,
    places: 8,
    speed: 6.5,
    turn: 42,
    gather: 4,
    length: 13,
    beam: 4.6,
    helm: { x: 0, z: -3.4 },
    deck: [
      [-1.2, -5.5, 1.2, -4.7, 0.75],
      [-1.55, -4.7, 1.55, -2.1, 0.75],
      [-1.6, -2.2, -1.28, 3, 0.75],
      [1.28, -2.2, 1.6, 3, 0.75],
      [-1.5, 2.9, 1.5, 3.7, 0.75],
      [-1, 3.7, 1, 4.9, 0.75],
    ],
    posts: [[0, -2.75, 0.34]],
  },
  {
    id: 'old-galleon',
    name: 'Old Galleon',
    description: 'Older than the harbour. She has seen things, and floats anyway.',
    fleet: 'deck',
    soldIn: 'lanternquay',
    price: 3_000_000,
    level: 180,
    places: 10,
    speed: 5.5,
    turn: 35,
    gather: 5,
    length: 14.8,
    beam: 4.6,
    helm: { x: 0, z: -4.9 },
    deck: [
      // The quarterdeck, the steps up to it, the main deck, a step and the forecastle.
      [-1.25, -6.9, 1.25, -5.9, 2.45],
      [-1.5, -5.9, 1.5, -3.7, 2.45],
      [0.95, -3.75, 1.75, -3, 2.15],
      [0.95, -3, 1.75, -2.6, 1.85],
      [0.95, -2.6, 1.75, -2.2, 1.55],
      [-1.85, -3.3, 1.85, 2.6, 1.25],
      [-1.45, 2.6, 1.45, 3.4, 1.25],
      [-0.5, 3.3, 0.5, 3.75, 1.55],
      [-1.2, 3.75, 1.2, 5.2, 1.85],
      [-0.6, 5.2, 0.6, 6, 1.85],
    ],
    posts: [
      [0, -6.3, 0.38],
      [0, -4.2, 0.34],
      [0, 0.3, 0.42],
      [0, 4.7, 0.4],
    ],
    sails: true,
  },
  // --- Odd boats, which are earned ---
  {
    id: 'barrel-raft',
    name: 'Barrel Raft',
    description: "Four barrels and somebody's best shirt.",
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'catches', catches: 500 },
    places: 2,
    speed: 3.4,
    turn: 95,
    gather: 1.4,
    length: 2.6,
    beam: 2.3,
    helm: { x: 0, z: -0.5 },
    deck: [[-0.85, -0.85, 0.85, 0.85, 0.42]],
    posts: [[0.85, 0.95, 0.32]],
  },
  {
    id: 'bench-raft',
    name: 'Bench Raft',
    description: 'Two benches, four corks and good company. It is in no hurry.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'together', did: 'raft' },
    places: 4,
    speed: 3.4,
    turn: 80,
    gather: 1.8,
    length: 3.6,
    beam: 2.8,
    helm: { x: 0, z: -1.1 },
    deck: [[-1.1, -1.4, 1.1, 1.4, 0.42]],
    posts: [],
  },
  {
    id: 'bathtub',
    name: 'Bathtub',
    description: 'The plug is in. Please leave the plug in.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    earn: { by: 'giant', species: 8 },
    places: 1,
    speed: 4.2,
    turn: 130,
    gather: 0.9,
    length: 2.6,
    beam: 1.5,
    helm: { x: 0, z: -0.4 },
    deck: [[-0.35, -0.85, 0.35, 0.7, 0.24]],
    posts: [[0.5, 0.85, 0.3]],
  },
  {
    id: 'paper-ship',
    name: 'Paper Ship',
    description: 'Folded from the front page. It has not gone soggy yet.',
    fleet: 'odd',
    soldIn: null,
    price: 0,
    level: 1,
    // As many fish as the page had when this was first written: 12 of its 17.
    earn: { by: 'page', area: 'lanternquay', share: 0.7 },
    places: 2,
    speed: 5,
    turn: 105,
    gather: 1.1,
    length: 4.8,
    beam: 1.7,
    helm: { x: 0, z: -0.7 },
    deck: [
      [-0.28, -1.4, 0.28, -1.1, 0.26],
      [-0.45, -1.1, 0.45, 0.15, 0.26],
    ],
    posts: [],
  },
  ...JOKE_BOATS,
  ...MORE_BOATS,
  ...CREW_BOATS,
];

/**
 * Where boats are called to, by standing at the spot. Boats are bought only
 * where a shipwright `sells` them. A called boat lies at the first free
 * mooring long and wide enough for it, so list the small ones first.
 */
export const BOAT_DOCKS: readonly BoatDock[] = [
  {
    // Beside Hattie, at the root of the boat dock. Its moorings are at both docks of the harbour.
    area: 'lanternquay',
    ...at.boatDock(0, -0.8),
    reach: 2.6,
    name: 'Boatyard',
    sells: true,
    moorings: [
      // Between the two berths of the boat dock, bow out, and between those of the east dock.
      { ...at.boatDock(-4.4, 5.5), turn: -90, length: 6.3, beam: 2.4 },
      { ...at.eastDock(4.4, 5.5), turn: 90, length: 6.3, beam: 2.4 },
      // Along the inner sides of both docks.
      { ...at.boatDock(4, 4), turn: 0, length: 6.3, beam: 1.9 },
      { ...at.eastDock(-3.8, 3.6), turn: 0, length: 6.3, beam: 1.9 },
      { ...at.boatDock(5.6, 13), turn: 0, length: 8, beam: 3.9 },
      // Off the ends, and off the berths of the boat dock.
      { ...at.boatDock(0, 14.1), turn: -90, length: 15, beam: 4.7 },
      { ...at.boatDock(-9.6, 11.2), turn: 0, length: 15, beam: 4.7 },
      { ...at.eastDock(0, 14.1), turn: 90, length: 15, beam: 4.7 },
    ],
  },
  {
    // The end of the old quay's pier.
    area: 'lanternquay',
    ...at.pier(0, 17.6),
    reach: 2.8,
    name: 'Old quay',
    sells: false,
    moorings: [
      { ...at.pier(2.5, 11.6), turn: 0, length: 6.3, beam: 1.9 },
      { ...at.pier(0, 22.6), turn: -90, length: 15, beam: 4.7 },
    ],
  },
  // The landing bells on the islets, each with one mooring for a small boat and one for any.
  {
    area: 'lanternquay',
    x: 102.2,
    z: 409.8,
    reach: 2.4,
    name: 'Coral Steps',
    sells: false,
    ferry: true,
    moorings: [
      { x: 95.9, z: 417.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 100, z: 424.4, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  {
    area: 'lanternquay',
    x: -282.8,
    z: -209,
    reach: 2.4,
    name: 'Mistmere Fen',
    sells: false,
    ferry: true,
    clears: 120,
    calls: 'Raise the lamp',
    moorings: [
      { x: -283.4, z: -204, turn: 45, length: 6.3, beam: 2.4 },
      { x: -278.7, z: -199.2, turn: 45, length: 6.3, beam: 2.4 },
      { x: -271.9, z: -203.6, turn: 45, length: 15, beam: 4.7 },
    ],
  },
  // The dock under the giant's chin.
  {
    area: 'lanternquay',
    ...emberjaw(-3.4, 39.4),
    reach: 2.4,
    name: 'Emberjaw Caldera',
    sells: false,
    ferry: true,
    moorings: [
      { ...emberjaw(-10.05, 47.6), turn: 45, length: 6.3, beam: 2.4 },
      { ...emberjaw(-6, 54.4), turn: -45, length: 15, beam: 4.7 },
    ],
  },
  CANDLE_DOCK,
  ...[
    ...SMALL_PLACES,
    ...LARGE_PLACES,
    ...LARGE_PLACES.flatMap(({ sea, more = [] }) => more.map((dock) => ({ sea, dock }))),
  ].map(
    ({ sea, dock }): BoatDock => ({
      ...dock,
      area: 'lanternquay',
      x: sea.x + dock.x,
      z: sea.z + dock.z,
      moorings: dock.moorings.map((spot) => ({ ...spot, x: sea.x + spot.x, z: sea.z + spot.z })),
    }),
  ),
];
