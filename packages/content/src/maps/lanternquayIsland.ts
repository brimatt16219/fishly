import { COMFORTS } from '../comforts.ts';
import { GUILDS } from '../guilds.ts';
import { OLD_BOAT } from '../insides/undersoldInsides.ts';
import type { Corner } from '../types.ts';
import type { Dye } from './dyes.ts';
import { at, laidOn, type QUAY_PLACES, turnedOn } from './quayPlaces.ts';
import { QUAY_AFLOAT, QUAY_THINGS } from './quayThings.ts';
import { CLIFF, DECK, LAWN, type Row, SAND, TERRACE } from './rows.ts';

/**
 * Lanternquay, laid out as a whole (task 5.131), in eight districts, each with a
 * paving, a lamp and plants of its own:
 *
 * - the arrival quay, behind the pier in the middle of the north coast: the
 *   tackle shop on its terrace, the notice board and the fish stall side by
 *   side, all three facing whoever steps off the pier. Granite;
 * - the market street, straight south from it: the clothes shop, the stalls and
 *   the boat over Undersold. Red setts, red lamps, flowers in tubs;
 * - the guild square and the aquarium hall, which closes the street. Granite;
 * - the harbour in the north-east: two docks with berths, the harbourmaster, the
 *   warehouse, the shipwright's yard. Planks, blue lamps, goods;
 * - the lighthouse cliff in the east, with stairs up;
 * - the quiet quarter in the south-east: homes round a green, the post office,
 *   the inn. Pale slabs, white lamps with flowers, hedges, vegetable beds;
 * - the wild side in the west: the woodcutter, the footbridge, the pond, the
 *   caves' door and the wood. Stepping stones, lamps on boughs;
 * - the south beach, all along.
 *
 * Two rings of paths meet in the street: by the harbour, the cliff's foot and the
 * quiet quarter, and by the footbridge, the pond and the wood. Where a place is
 * stands in `quayPlaces.ts`; here everything is written round its place. Turns are
 * in degrees: 0 faces north (+z), 90 east (+x), 180 south and -90 west.
 *
 * It is kept close-packed: something to look at every few steps, and nothing in
 * the way of a door, a counter or a board, before each of which ten can stand.
 */

const spotOf = (place: keyof typeof QUAY_PLACES): { x: number; z: number } => at[place]();

/** Where the stairs up the cliff stand: at their foot, below the gap in its wall. They climb east. */
export const STAIRS = spotOf('stairs');

/** Where the boat dock meets the shore, before the harbourmaster's hut. */
export const BOAT_DOCK = spotOf('boatDock');

/** The aquarium hall, at the south end of the market street, its doors to the north. */
export const AQUARIUM = spotOf('aquarium');

/** Something on a place itself, facing as the place does. */
const placed = (
  model: string,
  place: keyof typeof QUAY_PLACES,
  y: number,
  variant = 0,
  dye?: Dye,
): Row => [model, spotOf(place).x, y, spotOf(place).z, turnedOn(place), variant, 1, 0, dye];

/** A dock from its root out to sea, with two berths off one side of it. */
const dock = (place: 'boatDock' | 'eastDock', berths: number): Row[] =>
  laidOn<Row>(place, [
    ['dock-straight', 0, 0, 0],
    ['dock-straight', 0, 0, 3],
    ['dock-straight', 0, 0, 6],
    ['dock-end', 0, 0, 9.3],
    ['dock-berth', berths, 0, 3.2, 90],
    ['dock-berth', berths, 0, 7.8, 90],
  ]);

/** What is built to be walked on. */
export const ISLAND_WALKWAYS: readonly Row[] = [
  // The quay and the pier.
  ...laidOn<Row>('pier', [
    ['quay', 0, 0, 0],
    ['dock-straight', 0, 0, 3],
    ['dock-straight', 0, 0, 6],
    ['dock-straight', 0, 0, 9],
    ['dock-straight', 0, 0, 12],
    ['dock-straight', 0, 0, 15],
    ['dock-end', 0, 0, 18.3],
  ]),
  ...laidOn<Row>('tackle', [['stone-steps', 0.5, LAWN, 4.45]]),
  ...dock('boatDock', -4.2),
  ...dock('eastDock', 4.2),
  ['footbridge', spotOf('bridge').x, 0, spotOf('bridge').z, 90],
  ['cliff-stairs', STAIRS.x, LAWN, STAIRS.z, -90],
];

/** The buildings, and the versions of those that have some. */
export const ISLAND_BUILDINGS: readonly Row[] = [
  // The arrival quay.
  placed('tackle-shop', 'tackle', TERRACE),
  placed('fish-stall', 'fishStall', LAWN),
  placed('well', 'well', LAWN),
  ...laidOn<Row>('netYard', [
    ['hut', 0, LAWN, 0.6],
    ['shack', -0.4, LAWN, -4.6, 0, 1],
  ]),
  // The street.
  placed('boutique', 'boutique', LAWN),
  placed('aquarium-hall', 'aquarium', LAWN),
  // The harbour: the harbourmaster's counter and the warehouse's doors face the water.
  placed('harbourmaster', 'harbourmaster', LAWN, 0, 'slates'),
  placed('warehouse', 'warehouse', LAWN, 0, 'slates'),
  // The quiet quarter.
  placed('spare-blanket', 'inn', LAWN),
  placed('house-narrow', 'postOffice', LAWN, 1, 'mossed'),
  placed('house-narrow', 'bakery', LAWN, 3, 'mossed'),
  placed('cottage', 'cottage', LAWN, 1, 'mossed'),
  placed('house-tall', 'tallHouse', LAWN, 0, 'mossed'),
  placed('house-narrow', 'narrowHouse', LAWN, 2),
  placed('house-tall', 'eastHouse', LAWN, 2, 'mossed'),
  // The woodcutter's.
  placed('cottage', 'woodcutter', LAWN, 0, 'thatched'),
];

/** The four versions of a district's lamp, its arch and its paving. */
const [STREET, HARBOUR, QUIET, WILD] = [0, 1, 2, 3] as const;
const lamp = (x: number, z: number, district: number, y = LAWN): Row => [
  'district-lamp',
  x,
  y,
  z,
  0,
  district,
];

/** Everything with a lamp, most important first: only the first few get a light that shines on the ground. */
export const ISLAND_LAMPS: readonly Row[] = [
  // The pier and the arrival quay, where everybody begins.
  ...laidOn<Row>('pier', [
    ['lantern-post', -2.4, DECK, 19.7],
    ['lantern-post', -1, DECK, 9],
    ['lantern-post', -2.9, DECK, 0.9],
    ['lantern-post', 1, DECK, 14],
    ['lantern-post', 2.9, DECK, 0.9],
    ['fishing-boat', -2.5, 0, 13.1],
    ['lantern-post', 2.4, DECK, 16.9],
    ['lantern-post', 1, DECK, 4],
  ]),
  ['lantern-line', 0, LAWN, 27.4, 0, 0, 1.3],
  ...laidOn<Row>('tackle', [['lantern-line', 0.3, TERRACE, 2.75]]),
  lamp(3.9, 18.7, STREET),
  lamp(-2.7, 17.4, STREET),
  lamp(12.6, 21, HARBOUR),
  // Over the street, from the arrival quay to the hall.
  ['lantern-line', 0, LAWN, 14.2, 0, 0, 1.4],
  ['lantern-line', 0, LAWN, 7, 0, 0, 1.4],
  ['lantern-line', 0, LAWN, -1.6, 0, 0, 1.4],
  ...laidOn<Row>('lighthouse', [['lighthouse', 0, CLIFF, 0, 20]]),
  lamp(-3.4, 0.2, STREET),
  lamp(3.4, 3.4, STREET),
  lamp(-6.6, -7.4, STREET),
  lamp(6.6, -7.4, STREET),
  lamp(6.6, -15, STREET),
  lamp(-7, -17.4, STREET),
  // The harbour and its docks.
  ...laidOn<Row>('boatDock', [
    ['lantern-post', -1.1, DECK, 4.5],
    ['lantern-post', 1.1, DECK, 9],
  ]),
  ...laidOn<Row>('eastDock', [
    ['lantern-post', 1.1, DECK, 4.5],
    ['lantern-post', -1.1, DECK, 9],
  ]),
  lamp(17, 25.6, HARBOUR),
  lamp(26.4, 27.9, HARBOUR),
  lamp(34.6, 25.8, HARBOUR),
  lamp(42.8, 17.4, HARBOUR),
  lamp(24.2, 16, HARBOUR),
  lamp(20, 8.6, HARBOUR),
  // The road from the crossing to the harbour lane, and the cliff.
  lamp(10.8, 3.6, STREET),
  lamp(17.6, 0.4, STREET),
  lamp(32.6, -8.2, HARBOUR),
  ...laidOn<Row>('lighthouse', [
    ['lantern-post', -5.4, CLIFF, -11.8],
    ['lantern-post', -2.4, CLIFF, 8.8],
  ]),
  // The quiet quarter.
  lamp(18.6, -11.6, QUIET),
  lamp(22.6, -19.2, QUIET),
  lamp(23.4, -31.8, QUIET),
  lamp(34.4, -31, QUIET),
  lamp(37, -22.6, QUIET),
  lamp(29.2, -15.2, QUIET),
  lamp(16.6, -36, QUIET),
  // The way down to the beach.
  lamp(6.2, -23, STREET),
  lamp(3.4, -33.4, WILD),
  lamp(-2.6, -35.4, WILD),
  // The wild side, all round.
  ['lantern-line', -10.4, LAWN, 24.2, 90],
  lamp(-15, 21, WILD),
  lamp(-22.4, 17.4, WILD),
  lamp(-34.4, 21.6, WILD),
  lamp(-43, 9, WILD),
  lamp(-40.2, -4.6, WILD),
  lamp(-38.6, -13, WILD),
  lamp(-32.6, -19.2, WILD),
  lamp(-26.4, -26, WILD),
  lamp(-16.4, -35, WILD),
  lamp(-22.4, -11, WILD),
  lamp(-12, 2.6, WILD),
];

/** An arch over the way into a district, and the way it faces. */
const arch = (x: number, z: number, turn: number, district: number): Row => [
  'district-arch',
  x,
  LAWN,
  z,
  turn,
  district,
];

/** The arches, whose posts nobody walks through (`lanternquay.ts`). */
export const ARCHES: readonly Row[] = [
  arch(0, 17.2, 0, STREET),
  arch(18.6, 22.7, 90, HARBOUR),
  arch(21.2, -9.6, 0, QUIET),
  arch(-12.8, 22.4, 90, WILD),
];

/** Things about the island, district by district. */
export const ISLAND_PROPS: readonly Row[] = [
  // ----- The pier.
  ...laidOn<Row>('pier', [
    ['crate', 1.9, DECK, 17.6, 17, 0],
    ['crate', 1.7, DECK, 18.7, -11, 1],
    ['barrel', -1.8, DECK, 19.2],
    ['fish-crate', 1.6, DECK, 19.7, 80],
    ['bucket', -1.1, DECK, 19.5, 29],
    ['rope-coil', -2.1, DECK, 18],
    ['crab-trap', -2.2, DECK, 17.1, 15, 1],
    ['gull', 2.6, 1.5, 19.8, 140],
    ['gull', 1.1, 1.3, 7.8, -60],
    ['gull', -1.1, 1.3, 1.8, 100],
    ['dock-post', -1.02, DECK, 5.2],
    ['dock-post', 1.02, DECK, 10.4],
    ['dock-post', -1.02, DECK, 15.4],
    ['rope-coil', 0.9, DECK, 5.6, 40],
    ['bucket', -0.9, DECK, 11.8, -50],
    // The quay it leaves from, clear in the middle.
    ['crate', -3.4, DECK, -0.6, 8, 0],
    ['crate', -3.3, DECK, 0.3, 24, 1],
    ['barrel', 3.1, DECK, -0.8],
    ['barrel', 3.2, DECK, 0],
    ['anchor', -2.4, DECK, -1, 30],
    ['crab-trap', 2.2, DECK, 1, -8, 0],
  ]),
  // ----- The arrival quay.
  ['notice-board', spotOf('notices').x, LAWN, spotOf('notices').z],
  ...ARCHES,
  ...laidOn<Row>('fishStall', [
    ['barrel', 1.8, LAWN, -0.2],
    ['fish-crate', 1.9, LAWN, 0.7, 80],
    ['fish-crate', -1.7, LAWN, 0.9, 10],
    ['crate', -1.8, LAWN, -0.8, 40, 1],
    ['bucket', 1.5, LAWN, 1.4, 10],
  ]),
  ['signpost', 4.6, LAWN, 27.2, -20],
  ['bench', -8, LAWN, 24.6, 0],
  ['flower-tub', -5.9, LAWN, 20.7, 0, 0],
  ['flower-tub', -2.8, LAWN, 20.6, 0, 1],
  ['flower-tub', 3.7, LAWN, 21, 0, 0],
  ['flower-tub', -4.4, LAWN, 28, 0, 2],
  ['flower-tub', 4, LAWN, 28.8, 0, 1],
  // The rise where the tackle shop stands.
  ...laidOn<Row>('tackle', [
    ['fence', -2.85, TERRACE, 2.7, -27],
    ['fence', 3.35, TERRACE, 2.4, 44],
    ['barrel', 2.4, TERRACE, 1.5],
    ['crate', -2.3, TERRACE, 2.1, -15, 0],
    ['net-rack', 3.4, TERRACE, -0.6, 75],
    ['flower-tub', -1.2, TERRACE, 2.4, 0, 0],
  ]),
  // The small beach west of the pier, where boats are pulled up.
  ['net-rack', -9.2, SAND, 28.1, 12],
  ['rowboat', -13.2, SAND + 0.16, 28.2, 125, 1, 1, 9],
  ['anchor', -7.2, SAND, 29.2, -40],
  ['crab-trap', -11.2, SAND, 28.6, 30, 1],
  ['crab-trap', -7.6, SAND, 28, -20, 0],
  ['barrel', -16.4, LAWN, 26.4],
  // The yard behind the fish stall: nets, traps and a wall of logs.
  ...laidOn<Row>('netYard', [
    ['net-rack', 3.6, LAWN, 1.6, 90],
    ['net-rack', 3.4, LAWN, -3.2, 80],
    ['crab-trap', 2.4, LAWN, 3.2, 20, 1],
    ['crab-trap', 1.4, LAWN, 3.4, -30, 0],
    ['barrel', -2.8, LAWN, 1.6],
    ['log-pile', -3, LAWN, -4.6, 0],
    ['crate', 1.8, LAWN, -4, 20, 1],
    ['bucket', 1.6, LAWN, -2.4, 10],
    ['goods-heap', 3.4, LAWN, -5.6, 90, 0],
  ]),

  // ----- The market street, stalls on both sides and the shop with its hats.
  ['market-stall', -4.2, LAWN, 4.4, 90, 0],
  ['market-stall', -4.2, LAWN, -3.2, 90, 1],
  ['market-stall', 4.4, LAWN, 13.2, -90, 1],
  ['market-stall', 4.4, LAWN, 9.2, -90, 0],
  // Where the ways cross: the heaviest that anybody landed today.
  ['heaviest-board', COMFORTS.heaviest.x, LAWN, COMFORTS.heaviest.z],
  // Keel up, and shut by day: the way down to Undersold (`undersold.ts`).
  ['old-boat', OLD_BOAT.x, OLD_BOAT.y, OLD_BOAT.z, OLD_BOAT.turn],
  ['shop-hats', -3.4, LAWN, 13.8],
  ['flower-tub', -3.5, LAWN, 6.9, 0, 0],
  ['flower-tub', -3.9, LAWN, 15.4, 0, 2],
  ['flower-tub', 4.1, LAWN, 15.6, 0, 0],
  ['flower-tub', 4.4, LAWN, 7.1, 0, 1],
  ['flower-tub', -3.6, LAWN, -5.6, 0, 1],
  ['flower-tub', 3.6, LAWN, -3.4, 0, 0],
  ['barrel', -5.4, LAWN, 6.4],
  ['crate', -5.6, LAWN, 2.6, 20, 1],
  ['goods-heap', -5.7, LAWN, -1.4, 80, 0],
  ['fish-crate', 5.8, LAWN, 11.2, 80],
  ['bucket', 5.7, LAWN, 7.7, 30],
  ['barrel', 5.8, LAWN, 14.8],
  ['crate', 6, LAWN, 9.6, -15, 0],
  ['crate', 5.8, LAWN, 12.4, 12, 1],
  ['signpost', 3.3, LAWN, -1.2, 30],
  ['goods-heap', 5.6, LAWN, -4.6, 0, 2],
  ['bench', -6.4, LAWN, -5.4, 0],
  // Behind the west side of it: back yards, with what a street puts there.
  ['stone-wall', -8.6, LAWN, 6.6, 90],
  ['stone-wall', -8.6, LAWN, 3.4, 90],
  ['stone-wall', -8.6, LAWN, -4.6, 90],
  ['washing-line', -7, LAWN, 6.6, 0],
  ['log-pile', -7.4, LAWN, 4.2, 0],
  ['garden-bed', -7.2, LAWN, -2.8, 90, 0],

  // ----- The road from the crossing to the harbour lane: the low door and the gardens round it.
  ['signpost', 8, LAWN, 3.8, -30],
  ['hedge', 10.4, LAWN, -4.4, 90, 0],
  ['hedge', 16.6, LAWN, -4.4, 90, 0],
  ['stone-wall', 11, LAWN, 4.8],
  ['stone-wall', 14.2, LAWN, 4.8],
  ['garden-bed', 10.6, LAWN, 6.4, 0, 0],
  ['garden-bed', 13.6, LAWN, 6.4, 0, 2],
  ['garden-bed', 16.4, LAWN, 6.6, 0, 1],
  ['bench', 15.6, LAWN, 10.4, 0],
  ['flower-tub', 17.6, LAWN, 9.4, 0, 2],
  ['barrel', 18.4, LAWN, 6.8],
  ['garden-bed', 13.4, LAWN, -7.6, 0, 1],
  ['garden-bed', 16.4, LAWN, -7.6, 0, 0],
  ['fence', 12.4, LAWN, -9.2, 0],
  ['fence', 14.6, LAWN, -9.2, 0],
  ['fence', 16.8, LAWN, -9.2, 0],

  // ----- The guild square: the clerk's desk to one side, a statue at each corner.
  ...laidOn<Row>('guilds', [
    ['guild-square', 0, LAWN, 2.3, 90],
    ['guild-square', 0, LAWN, -2.3, -90],
    ['guild-desk', -6.2, LAWN, 0, 90],
  ]),
  ...GUILDS.boards.map(
    ({ id, place }): Row => [`guild-statue-${id}`, place.x, place.y, place.z, place.turn],
  ),
  ['bench', 6.8, LAWN, -8.9, -90],
  ['bench', 6.8, LAWN, -13.1, -90],
  ['hedge', -8.8, LAWN, -8.2, 90, 1],
  ['hedge', -8.8, LAWN, -10.6, 90, 1],
  ['hedge', -8.8, LAWN, -13, 90, 1],
  ['flower-tub', -4, LAWN, -16.6, 0, 0],
  ['flower-tub', 2.2, LAWN, -17, 0, 0],
  // Before the aquarium's doors, and to both sides of the hall.
  ...laidOn<Row>('aquarium', [
    ['bench', 9.6, LAWN, 3.6, -90],
    ['flower-tub', -2.6, LAWN, 4.2, 0, 2],
    ['flower-tub', 2.6, LAWN, 4.2, 0, 2],
    ['crate', -6.4, LAWN, 4, 10, 1],
    ['barrel', -6.4, LAWN, 3],
    ['goods-heap', -6.6, LAWN, -0.6, 90, 1],
    ['hedge', -3, LAWN, -5, 0, 0],
    ['hedge', -0.8, LAWN, -5, 0, 0],
    ['hedge', 1.4, LAWN, -5, 0, 0],
  ]),

  // ----- The harbour. The harbourmaster's: traps, nets and an anchor.
  ...laidOn<Row>('harbourmaster', [
    ['barrel', 2.6, LAWN, 0.2],
    ['bucket', 2.4, LAWN, 1.4, 10],
    ['anchor', -2.6, LAWN, -2.4, 40],
    ['crab-trap', 1.7, LAWN, -2.6, 20, 1],
    ['flowers', -1.2, LAWN, -2.4, 0, 2],
  ]),
  ['signpost', 23.8, LAWN, 27.2, -30],
  // The boat dock: rope, crates and buckets, and a gull on the end.
  ...laidOn<Row>('boatDock', [
    ['rope-coil', -0.6, DECK, 1.6, 30],
    ['bucket', 0.8, DECK, 6, 60],
    ['crate', -0.9, DECK, 10.1, 12, 0],
    ['crate', -0.7, DECK, 11.2, -20, 1],
    ['barrel', 1.1, DECK, 10.8],
    ['fish-crate', 1, DECK, 7.8, 90],
    ['crab-trap', 1, DECK, 3.8, 10, 0],
    ['rope-coil', -6.4, DECK, 7.8],
    ['dock-post', -1.02, DECK, 5.2],
    ['dock-post', 1.02, DECK, 2.2],
    ['gull', 2.4, 1.5, 11.5, -120],
  ]),
  // The east dock: what the large ships take.
  ...laidOn<Row>('eastDock', [
    ['goods-heap', -1.2, DECK, 10.2, 0, 1],
    ['barrel', 1.4, DECK, 10.4],
    ['rope-coil', 0.7, DECK, 2, 70],
    ['rope-coil', 6.4, DECK, 3.2],
    ['bucket', -0.8, DECK, 6.4],
    ['dock-post', 1.02, DECK, 5.6],
    ['dock-post', -1.02, DECK, 1.8],
    ['dock-post', -1.02, DECK, 6.9],
    ['fish-crate', -0.9, DECK, 3.6, 90],
    ['gull', -2.4, 1.5, 11, 60],
  ]),
  // Goods waiting outside the warehouse's doors, to go aboard.
  ...laidOn<Row>('warehouse', [
    ['crate', -2.4, LAWN, 5.8, 12, 0],
    ['crate', -3.4, LAWN, 6.1, -20, 1],
    ['crate', -2.8, LAWN, 6.8, 40, 0],
    ['fish-crate', 2.4, LAWN, 5.8, 80],
    ['barrel', 3.4, LAWN, 6],
    ['rope-coil', 2.8, LAWN, 6.8],
    ['gull', 0, LAWN + 5.95, 0, 200],
    ['goods-heap', 4.4, LAWN, 3, 90, 1],
    ['goods-heap', 4.5, LAWN, 0, 80, 0],
    ['goods-heap', 4.4, LAWN, -2.6, 90, 2],
    ['barrel', -4.2, LAWN, 1.6],
    ['crate', -4.2, LAWN, 0.4, 30, 1],
  ]),
  // The shipwright's yard: a boat on the stocks, one keel up, and what she needs for them.
  ...laidOn<Row>('shipyard', [
    ['boat-frame', 0, LAWN, -1, 0],
    ['rowboat', 4.6, LAWN + 0.16, -4.8, 100, 2, 1, 8],
    ['log-pile', -3, LAWN, -2.6, 0],
    ['log-pile', -3, LAWN, -4.6, 10],
    ['barrel', 3.6, LAWN, 1],
    ['bucket', 2.9, LAWN, 1.8],
    ['net-rack', 5, LAWN, -1.6, 100],
    ['anchor', -2.4, LAWN, 3.4, 60],
    ['rope-coil', 2.4, LAWN, 3.6],
    ['crab-trap', -1.4, LAWN, 5.2, 20, 1],
    ['stump', 1.2, LAWN, -5.2],
    ['fence', -1.6, LAWN, -6.6, 0],
    ['fence', 0.6, LAWN, -6.6, 0],
    ['fence', 2.8, LAWN, -6.6, 0],
  ]),
  // From the harbour down to the cliff and the lane.
  ['stone-wall', 24, LAWN, 9.6, 90],
  ['stone-wall', 24, LAWN, 6.2, 90],
  ['bench', 18.4, LAWN, 12.6, 90],
  ['goods-heap', 18.4, LAWN, 16.4, 90, 0],
  ['crate', 19.2, LAWN, 18.4, 30, 1],
  ['barrel', 19.5, LAWN, 17.6],
  ['signpost', 24, LAWN, -5.2, -60],
  ['bench', 27.6, LAWN, -5.4, 0],
  // A kitchen garden at the foot of the cliff, for whoever comes with a spade.
  ['garden-bed', 28.8, LAWN, 3.2, 0, 2],
  ['garden-bed', 28.8, LAWN, 1.4, 0, 1],
  ['garden-bed', 28.8, LAWN, -0.4, 0, 0],
  ['hedge', 27.8, LAWN, 5, 0, 0],
  ['hedge', 30, LAWN, 5, 0, 1],
  ['barrel', 30.8, LAWN, 2.8],
  ['bucket', 30.7, LAWN, 1.8, 40],
  ['fence', 28.2, LAWN, -2, 0],
  ['bench', 27.6, LAWN, 9.8, 180],
  ['flower-tub', 25.4, LAWN, 9.6, 0, 1],

  // ----- The cliff: seats and a sign at the top of the stairs, looking out to sea.
  ...laidOn<Row>('lighthouse', [
    ['signpost', -5.4, CLIFF, -8, -60],
    ['bench', -3.4, CLIFF, 8.6, 0],
    ['bench', 3, CLIFF, -2.4, 90],
    ['fence', -5, CLIFF, 9.8, 15],
    ['fence', 2.8, CLIFF, 7.8, 50],
    ['rock', 3.2, CLIFF, -10.6, 0, 1],
    ['rock', 0.6, CLIFF, 9.8, 120, 3],
    ['flowers', -3.6, CLIFF, -5, 0, 0],
    ['flowers', 1.4, CLIFF, 4.6, 0, 2],
    ['bush', -2.8, CLIFF, -13.4, 0, 1],
    ['bush', -5.6, CLIFF, 5.4, 80, 2],
    ['crate', -1.8, CLIFF, -1.6, 20, 0],
    ['barrel', -1.4, CLIFF, -2.6],
  ]),

  // ----- The quiet quarter: gardens behind the houses and hedges before them.
  ['signpost', 23.4, LAWN, -11, -60],
  ...laidOn<Row>('postOffice', [
    ['flower-tub', 1.9, LAWN, 2.6, 0, 1],
    ['garden-bed', -0.8, LAWN, -3.2, 0, 0],
    ['hedge', 0, LAWN, -4.8, 0, 1],
  ]),
  ...laidOn<Row>('bakery', [
    ['flower-tub', -1.9, LAWN, 2.4, 0, 0],
    ['barrel', 2.6, LAWN, 0.4],
    ['log-pile', 2.9, LAWN, -1.4, 90],
    ['washing-line', 0, LAWN, -3.6, 0],
  ]),
  ...laidOn<Row>('cottage', [
    ['flowers', -1.9, LAWN, 2.2, 0, 1],
    ['flowers', 1.9, LAWN, 2.2, 0, 0],
    ['washing-line', 0, LAWN, -3.2, 0],
    ['fence', 2.8, LAWN, -1.4, 90],
    ['barrel', 2.8, LAWN, 0.6],
    ['garden-bed', 0.4, LAWN, -4.6, 0, 1],
  ]),
  ...laidOn<Row>('tallHouse', [
    ['flower-tub', 0.6, LAWN, 2.7, 0, 0],
    ['bucket', 2.2, LAWN, 2.4, 20],
    ['washing-line', 0, LAWN, -3.4, 0],
    ['garden-bed', -1.2, LAWN, -4.8, 0, 2],
    ['gull', 0, LAWN + 6.95, 0, 60],
    ['stone-wall', 3.1, LAWN, -3.6, 90],
  ]),
  ...laidOn<Row>('narrowHouse', [
    ['flower-tub', -1.6, LAWN, 2.6, 0, 1],
    ['washing-line', 0.4, LAWN, -3, 0],
    ['garden-bed', 0.6, LAWN, -4.3, 0, 0],
    ['log-pile', 2.4, LAWN, -0.6, 0],
  ]),
  ...laidOn<Row>('eastHouse', [
    ['flower-tub', 0.4, LAWN, 2.7, 0, 2],
    ['flowers', -2, LAWN, 2.6, 0, 1],
    ['gull', 0, LAWN + 6.95, 0, -40],
    ['fence', 3.2, LAWN, 0.6, 90],
  ]),
  ...laidOn<Row>('inn', [
    ['flower-tub', -4.3, LAWN, 2.8, 0, 0],
    ['flower-tub', 4.3, LAWN, 2.8, 0, 0],
    ['barrel', 4.6, LAWN, 0.4],
    ['barrel', 4.7, LAWN, -0.5],
    ['log-pile', -4.7, LAWN, -0.6, 0],
  ]),
  // The green itself, open in the middle.
  ...laidOn<Row>('green', [
    ['bench', -4.4, LAWN, 1.8, 90],
    ['bench', 4.6, LAWN, 1.4, -90],
    ['flower-tub', -4.4, LAWN, 0.2, 0, 2],
    ['flower-tub', 4.7, LAWN, -0.2, 0, 2],
  ]),

  // ----- The wild side. The woodcutter's cottage, with logs, a chopping stump and a fence.
  ...laidOn<Row>('woodcutter', [
    ['log-pile', 3.4, LAWN, 0.8, 90],
    ['log-pile', 3.2, LAWN, -1.2, 80],
    ['log-pile', 3.4, LAWN, -3.4, 80],
    ['stump', 2.1, LAWN, -3.4],
    ['fence', -3, LAWN, -2, 90],
    ['fence', -2.2, LAWN, 2.6, 20],
    ['flowers', 1.4, LAWN, 2.4, 0, 1],
    ['bucket', -1.4, LAWN, 2.3, 0],
  ]),
  // His yard, where rods are made: a great roof on six posts, open to the road, with the
  // workbench that is for anybody (`BENCH`) right inside it.
  ...laidOn<Row>('yard', [
    ['yard-floor', 0, LAWN, 0],
    ...[-2.7, 2.7].flatMap((x) =>
      [-2.45, 2.45].map((z): Row => ['yard-post', x, LAWN, z, z < 0 ? 180 : 0]),
    ),
    ['yard-roof', 0, LAWN, 0],
    ['yard-sign', 0, LAWN + 2.36, 2.62],
    ['workbench', -0.9, LAWN, 0.1, 0],
    ['yard-forge', 1.75, LAWN, -1.95, 0],
    ['yard-anvil', 0.55, LAWN, -0.85, 0],
    ['yard-tub', 2.15, LAWN, -0.75, 0],
    ['yard-timber', -1.35, LAWN, -2.35, 0],
    ['yard-rods', -2.6, LAWN, 0.2, 90],
    ['yard-tools', 2.72, LAWN, 0.75, -90],
    ['yard-trestle', 1.45, LAWN, 1.75, 0],
    ['log-pile', 3.4, LAWN, -1.9, 0],
    ['barrel', -3.3, LAWN, 2.1],
    ['bucket', -3.2, LAWN, 1.3, 30],
  ]),
  // The footbridge: a sign at each end.
  ['signpost', -22.6, LAWN, 21.8, 120],
  ['signpost', -33.6, LAWN, 18, 200],
  ['bench', -22.4, LAWN, 9.4, -90],
  ['bucket', -23.2, LAWN, 7.4, 0],
  // North of the west road: a landing for nobody's boat, by the stream's mouth.
  ['rowboat', -37.4, SAND + 0.16, 26.4, 120, 1, 1, 8],
  ['crab-trap', -34, SAND, 28, 20, 0],
  ['anchor', -41.6, SAND, 22.6, -30],
  ['net-rack', -37, LAWN, 21.8, 70],
  // The door of the First Rods, between rocks.
  ...laidOn<Row>('rodsDoor', [
    ['rock', -1.7, LAWN - 0.1, -1.8, 20, 0],
    ['rock', 2.4, LAWN - 0.1, -0.4, 70, 1],
    ['log-pile', -4.4, LAWN, -1.6, 60],
  ]),
  // The pond, where the stream rises: a seat, rocks on the bank and a boat pulled up.
  ...laidOn<Row>('pond', [
    ['bench', 7.6, LAWN, 0.2, -90],
    // The one red tree of the island, which leans over the pond.
    ['quay-red-tree', 8.6, LAWN, -2.9, 0],
    ['flowers', 6.8, LAWN, 4.2, 0, 2],
    ['flowers', 2.6, LAWN, 7.4, 0, 0],
    ['flowers', -4.2, LAWN, -7.4, 0, 1],
    ['rock', 5.8, 0.35, -1.2, 40, 2],
    ['rock', -5.9, 0.35, -3.3, 200, 0],
    ['rowboat', -0.8, SAND + 0.16, 6, 100, 1, 1, 8],
    ['crab-trap', -4, LAWN, 7.2, 20, 0],
    ['log-pile', -6.6, LAWN, 5.6, 0],
    ['stump', 3.4, LAWN, -11],
  ]),
  // The wood: woodpiles and stumps where trees were felled, and a seat by the path.
  ['log-pile', -47.6, LAWN, 3.6, 20],
  ['log-pile', -44.4, LAWN, -9.6, 100],
  ['stump', -48.8, LAWN, -9],
  ['rock', -38.6, LAWN - 0.1, 2.2, 40, 2],
  ['stump', -46.6, LAWN, 5.2],
  ['stump', -40.6, LAWN, -22.4],
  ['log-pile', -29.4, LAWN, -30.6, 60],
  ['bench', -39.2, LAWN, -9.4, 90],
  ['signpost', -29.2, LAWN, -24.4, 160],
  ['stump', -20.5, LAWN, -32.4],
  ['stump', -26, LAWN, -20.6],
  ['log-pile', -22.6, LAWN, -19, 20],
  // The meadow between the street and the pond.
  ...laidOn<Row>('meadow', [
    ['bench', -1.4, LAWN, 4.2, 180],
    ['stump', 3.6, LAWN, -6.2],
    ['signpost', -6.6, LAWN, -4.6, 60],
    ['flower-tub', 3.6, LAWN, 3.6, 0, 1],
  ]),

  // ----- The south beach: boats pulled up, nets drying, traps and anchors.
  ...laidOn<Row>('beach', [
    ['rowboat', -6.4, SAND + 0.16, -49.2, 95, 0, 1, 9],
    ['rowboat', 5.8, SAND + 0.16, -49.6, 80, 1, 1, -8],
    ['rowboat', 21.4, SAND + 0.16, -47.6, 110, 2, 1, 7],
    ['net-rack', -2.4, SAND, -48.4, 5],
    ['net-rack', 10.6, SAND, -48.8, -10],
    ['crab-trap', -4, SAND, -50.4, 30, 1],
    ['crab-trap', 8, SAND, -50.8, -20, 0],
    ['crab-trap', 18.6, SAND, -48.6, 10, 1],
    ['anchor', 2.4, SAND, -49.8, -30],
    ['anchor', -14.6, SAND, -48.2, 20],
    ['barrel', 13.2, SAND, -48.4],
    ['fish-crate', 14.2, SAND, -48.9, 70],
    ['bucket', -0.8, SAND, -50, 40],
    ['rope-coil', 24.4, SAND, -46.6],
    ['bench', 5, LAWN, -45.6, 180],
    ['bench', -9.6, LAWN, -45, 180],
    ['signpost', 13, LAWN, -42, 60],
    ['flowers', 0.6, LAWN, -45, 0, 2],
    ['flowers', 18, LAWN, -43.6, 0, 1],
    // Its two ends, where the oldest boats lie.
    ['rowboat', 36.4, SAND + 0.16, -44.4, 60, 0, 1, 10],
    ['net-rack', 32.4, SAND, -45, 15],
    ['anchor', 40.6, SAND, -41, 60],
    ['rowboat', -31, SAND + 0.16, -44.4, 60, 2, 1, -9],
    ['crab-trap', -34.4, SAND, -42.8, 30, 1],
    ['net-rack', -39.4, SAND, -40.6, -40],
  ]),
  ...QUAY_THINGS,
];

/** Afloat off the docks and round the coast. */
export const ISLAND_AFLOAT: readonly Row[] = [
  ...laidOn<Row>('pier', [
    ['rowboat', -1.95, 0, 6.2, 0, 0],
    ['buoy', 9, 0, 21],
    ['buoy', -10.4, 0, 18.2],
    ['buoy', -6.6, 0, 7.8],
  ]),
  ...laidOn<Row>('pond', [
    ['quay-red-leaves', 3.2, 0, -1.8, 0, 0],
    ['quay-red-leaves', 0.6, 0, 2, 70, 1],
  ]),
  ['buoy', 47, 0, 40],
  ['buoy', -22, 0, 36],
  ['buoy', -40, 0, 32],
  ['buoy', 52, 0, 24],
  ['buoy', -48, 0, -42],
  ['buoy', 40, 0, -48],
  ['rowboat', 54, 0, -20, 20, 0],
  ...QUAY_AFLOAT,
];

/** Paved ground, 3 m a piece: how many pieces across and down, round its middle, and the version of its make. */
export interface Paved {
  model: 'cobbles' | 'district-paving';
  x: number;
  z: number;
  across: number;
  down: number;
  variant?: number;
}

export const PAVED: readonly Paved[] = [
  // The arrival quay, from the terrace steps to the bench by the bay.
  { model: 'cobbles', x: 0, z: 24.4, across: 5, down: 3 },
  // The street, two pieces wide, and the guild square.
  { model: 'district-paving', x: 0, z: 5.9, across: 2, down: 7, variant: STREET },
  // The harbour's front.
  { model: 'district-paving', x: 25.5, z: 26, across: 6, down: 1, variant: HARBOUR },
  // Before the post office and the bakery, and before the inn.
  { model: 'district-paving', x: 28.5, z: -30.2, across: 3, down: 1, variant: QUIET },
  { model: 'district-paving', x: 20.7, z: -16.9, across: 1, down: 3, variant: QUIET },
];

/** Paths of paving stones, each a line of corners. */
export const ISLAND_PATHS: readonly (readonly Corner[])[] = [
  // The market street, from the quay to the aquarium's doors.
  [
    [0, 29],
    [0, 22],
    [0, 14],
    [0, 2],
    [0, -8],
    [-1, -14],
    [-3, -18.8],
  ],
  // The arrival quay, from the terrace steps to the harbour.
  [
    [-10, 23],
    [-5, 23],
    [0, 23],
    [7, 22.8],
    [18.6, 22.7],
  ],
  // The harbour's front, past the docks to the shipwright's yard.
  [
    [18.6, 22.7],
    [20.6, 26],
    [25, 26.6],
    [31, 26.6],
    [35, 25],
    [35, 16],
    [34.4, 13],
    [24.6, 12.4],
    [21.8, 11.8],
  ],
  // The harbour lane, from the boat dock past the crossing's road, through the quiet quarter to the beach.
  [
    [21, 26],
    [22, 20],
    [21.8, 11.8],
    [21.2, 2],
    [21.2, -11],
    [20.4, -18],
    [19.6, -26],
    [17.6, -33],
    [14, -39.4],
  ],
  // From the crossing to the harbour lane, past the low door.
  [
    [0, 2],
    [8, 1.6],
    [14, 2],
    [21.2, 2],
  ],
  // To the cliff stairs.
  [
    [21.2, -6.6],
    [27, -7.6],
    [31, -9.6],
    [STAIRS.x - 0.4, STAIRS.z],
  ],
  // From the guild square to the harbour lane.
  [
    [2, -11],
    [10, -11],
    [21.2, -11],
  ],
  // Round the green of the quiet quarter.
  [
    [21.2, -13],
    [27, -14],
    [33, -15.6],
    [37.4, -19],
    [38.2, -25],
    [35.4, -29.4],
    [28.5, -29.3],
    [22.6, -30.2],
    [19, -28.4],
  ],
  // From the guild square past the aquarium's east side to the beach.
  [
    [2, -14],
    [4.8, -18],
    [4.6, -27],
    [1.4, -33],
    [-0.6, -39.6],
  ],
  // Along the top of the south beach.
  [
    [-10, -40.2],
    [-0.6, -39.6],
    [8, -39.4],
    [14, -39.4],
    [22, -37.6],
  ],
  // The west road, from the arrival quay to the footbridge.
  [
    [-10, 23],
    [-15, 22.8],
    [-20, 20.8],
    [-23, 20],
  ],
  // Over the bridge, past the caves' door and the pond, and through the wood to the beach.
  [
    [-33.2, 20],
    [-37.4, 17],
    [-40.2, 12.4],
    [-41.6, 5],
    [-41.4, -4],
    [-40.2, -13],
    [-37.2, -18.8],
    [-31, -20.8],
    [-27.4, -26],
    [-24.4, -31.6],
    [-17.6, -37],
    [-10, -40.2],
  ],
  // From the crossing over the meadow to the pond, along it, and up past the woodcutter's.
  [
    [0, 2],
    [-9, 1],
    [-17, -0.6],
    [-21.4, -3.4],
  ],
  [
    [-21.4, -3.4],
    [-21, 4],
    [-21.6, 10.4],
    [-22, 15.4],
    [-21.8, 20.2],
  ],
  // From the west road into the yard.
  [
    [-17.4, 22],
    [-17.9, 18.8],
  ],
  // From the guild square to the pond, and south of it, by the red tree, to the wood.
  [
    [-1, -14.4],
    [-6.6, -15.6],
    [-11.4, -14.4],
    [-17, -9.6],
    [-21.4, -3.4],
  ],
  [
    [-17, -9.6],
    [-22.6, -14.4],
    [-29, -17.4],
    [-37.2, -18.8],
  ],
];
