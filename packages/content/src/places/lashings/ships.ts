import type { Dye } from '../../maps/dyes.ts';
import { HULL_AFT, HULL_DECK, kitShip, type Ship, type Third } from '../../maps/kits.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { polar, RING } from './at.ts';

/**
 * The eleven wrecks of the ring and what people have made of their decks. Each
 * has one thing it is for, so that nobody mixes two of them up: soup, pumps,
 * maps, washing, the fish buyer, rope, the damp one, cranes, the square, the
 * garden and the sleepers.
 *
 * A ship's own rows are written with her stern at v = -12 and her bow, at the
 * lagoon, at 12. The way across her waist, between the gates, is kept clear.
 */
const D = HULL_DECK;
const A = HULL_AFT;
/** On the board of a stall, and on a table. */
const S = D + 0.92;
const T = D + 0.81;

interface Wreck {
  angle: number;
  thirds: readonly Third[];
  dye?: Dye;
  /** How her hull and deck are painted, where it is not the brown of all wrecks (`HULL_PAINTS`). */
  hull?: Dye;
  /** The head at her bow and which way it is painted; and whether her bowsprit is whole. */
  head: readonly [version: 0 | 1 | 2 | 3, dye?: Dye];
  sprit: 0 | 1;
  lamps: readonly Row[];
  things: readonly Row[];
}

const CUT = (version: 0 | 1, bow: 0 | 1 = 0): readonly Third[] => [
  ['hull-cutaway', version],
  ['hull-mid', 1],
  ['hull-bow', bow],
];
const WHOLE = (stern: 0 | 1, bow: 0 | 1 = 0): readonly Third[] => [
  ['hull-stern', stern],
  ['hull-mid', 1],
  ['hull-bow', bow],
];

/** Things in a row along a rail: buckets, pots, whatever there are many of. */
const along = (
  model: string,
  u: number,
  from: number,
  every: number,
  count: number,
  dyes: readonly (Dye | undefined)[] = [undefined],
  y = D,
): Row[] =>
  Array.from(
    { length: count },
    (_, i): Row => [
      model,
      u,
      y,
      from + every * i,
      i * 47,
      i % 3 === 2 ? 1 : 0,
      1,
      0,
      dyes[i % dyes.length],
    ],
  );

const WRECKS = {
  /** Nettie's: the pot, and a table to every taste. One is laid at the bow, and nobody sits there. */
  soup: {
    angle: 75,
    thirds: CUT(0),
    dye: 'brine',
    head: [3, 'brine'],
    sprit: 0,
    lamps: [
      ['bit-lamp-post', 2.7, D, -7.4, 200, 0],
      ['bit-lamp-post', -2.6, D, 2.6, 10, 1],
      ['bit-lamp-candles', 2.1, T, 4.5, 0],
      ['bit-lamp-bottle', -1.9, T, 5.5, 0],
      ['bit-lamp-candles', 0.32, T, 8.8, 0],
      ['rig-lights', 0, 5.7, 3.4, 0, 1, 1, 0, 'brine'],
      ['bit-lamp-hung', 1.7, 5.0, -8.2, 0, 0, 1.3],
    ],
    things: [
      // Underfoot.
      ['lash-mat', 0.2, D, 0.3, 0, 0, 1.1, 0, 'brine'],
      ['lash-hatch', 0, D, 6.4, 90],
      ['lash-patch', 1.6, D, -2.3, 90, 0],
      ['bit-cauldron', -1.7, D, -4.4, 0, 0, 1.25],
      ['stall-barrels', 1.7, D, -4.3, 180, 0, 1, 0, 'brine'],
      ['bit-bowls', 1.1, S, -4.3, 0],
      ['bit-fish-plate', 1.8, S, -4.2, 20, 0, 1, 0, 'navy'],
      ['bit-kettle', 2.4, S, -4.3, 160],
      ['bit-sack', -2.6, D, -6.4, 0, 0],
      ['bit-sack', -2.4, D, -7.2, 40, 1],
      ['bit-basket', -1.5, D, -7.4, 0, 1, 1, 0, 'mustard'],
      ['bit-keg', 0.6, D, -7.7, 0, 1],
      ['bit-crate', -2.7, D, -2.6, 0, 1, 0.9, 0, 'mustard'],
      ['bit-cheese', 2.6, D + 0.02, -6.2, 20],
      ['rig-mast', 0, D, 3.4, 0, 2],
      ['bit-table', 1.9, D, 4.7, 90, 1, 1, 0, 'brine'],
      ['bit-stool', 1.1, D, 4.3, 0, 0, 1, 0, 'brine'],
      ['bit-stool', 1.1, D, 5.3, 0, 0, 1, 0, 'mustard'],
      ['bit-stool', 2.7, D, 4.9, 0, 0, 1, 0, 'brine'],
      ['bit-mugs', 1.9, T, 5.1, 40, 0, 1, 0, 'mustard'],
      ['bit-table', -1.9, D, 5.4, 90, 2],
      ['bit-stool', -1.1, D, 5.2, 0, 0, 1, 0, 'plum'],
      ['bit-bucket', -2.6, D, 6.6, 0, 1, 1, 0, 'brine'],
      ['bit-cake', -1.9, T, 5.0, 30],
      ['bit-table', 0, D, 8.8, 0, 1, 0.9, 0, 'chalk'],
      ['bit-bowls', -0.2, T, 8.8, 0, 0, 0.8, 0, 'chalk'],
      ['bit-chair', 0, D, 8.0, 0, 0, 1, 0, 'chalk'],
      // Behind all of it, the way down to the hold (`insides/lashInsides.ts`).
      ['lash-hold-way', -0.6, D, -9.04, 0],
      ['bit-board', -1.6, D, 1.8, 40, 0, 1, 0, 'brine'],
      ['bit-pot-plant', 2.8, D, 2.0, 0, 0, 1, 0, 'mustard'],
      ['bit-pot-plant', 2.0, D, 7.6, 0, 2, 1, 0, 'brine'],
      ['bit-coil', -2.0, D, 7.9, 0],
      ['bit-fish-line', 2.0, D, -7.9, 0],
      ['rig-flags', 0, 5.9, -0.2, 90, 1, 1, 0, 'mustard'],
    ],
  },
  /** The Bailers': a pump, buckets handed along a rail, and a door with every day on it. */
  pumps: {
    angle: 15,
    thirds: CUT(1),
    dye: 'mustard',
    head: [2, 'mustard'],
    sprit: 0,
    lamps: [
      ['bit-lamp-post', -2.7, D, -7.2, -20, 0],
      ['bit-lamp-brazier', 1.7, D, -5.4, 0],
      ['rig-lights', 0, 5.6, -2.2, 0, 1, 1, 0, 'mustard'],
      ['bit-lamp-hand', 2.5, D, 2.3, 0],
      ['bit-lamp-stern', 2.1, D + 0.1, -9.02, 0, 0, 0.8],
    ],
    things: [
      // Underfoot.
      ['lash-hatch', 0.2, D, -3.2, 0, 1, 1, 0, 'mustard'],
      ['lash-patch', 1.2, D, 0.2, 90, 1],
      ['lash-puddle', -1.3, D, 3.3, 20, 0],
      ['lash-puddle', 0.2, D, 7.6, 80, 1],
      ['lash-pump', -1.4, D, 5.4, 180],
      ['lash-tally', -1.4, D, -9.04, 0],
      ['rig-mast', 0.4, D, 3.0, 0, 2],
      ...along('bit-bucket', 2.85, -4.2, 0.72, 4, ['mustard', 'brine', undefined, 'navy']),
      ...along('bit-bucket', 2.75, 3.1, 0.78, 5, ['mustard', undefined, 'brine', 'navy', 'plum']),
      ['bit-tub', -2.2, D, -4.6, 90, 0, 1, 0, 'brine'],
      ['bit-chair', 0.8, D, -6.0, 200, 1, 1, 0, 'mustard'],
      ['bit-chair', 2.4, D, -6.6, 250, 0, 1, 0, 'navy'],
      ['bit-crate', -2.6, D, -2.8, 12, 0, 1, 0, 'mustard'],
      ['bit-boot', -2.6, D + 0.8, -2.8, 40],
      ['bit-boot', 1.2, D, -5.0, 100],
      ['bit-keg', -2.7, D, -6.2, 0, 0],
      ['bit-net-heap', 1.4, D, 7.8, 0],
      ['bit-oars', -2.9, D, 2.2, 90],
      ['bit-lifebelt', 2.6, D, 7.4, -30, 1],
      ['bit-coil', 0.6, D, 6.8, 0],
      ['bit-legs', 1.0, D, -8.6, 0, 0, 1, 0, 'mustard'],
      ['bit-washing', 0, 5.0, -7.6, 0, 1, 1, 0, 'mustard'],
      ['bit-pot-plant', -2.8, D, 1.9, 0, 1, 1, 0, 'brine'],
      ['bit-flag', -0.4, D, 9.0, 0, 1, 1, 0, 'mustard'],
      ['rig-flags', 0.4, 5.4, 0.1, 90, 1, 1, 0, 'mustard'],
    ],
  },
  /** The Searchers': every chest open but one, and a map on whatever is flat. */
  maps: {
    angle: 105,
    thirds: CUT(0, 1),
    dye: 'plum',
    hull: 'cherry',
    head: [0, 'plum'],
    sprit: 1,
    lamps: [
      ['bit-lamp-tall', -2.5, D, -6.8, 0, 0, 1, 0, 'plum'],
      ['bit-lamp-post', 2.7, D, 2.7, 170, 1],
      ['bit-lamp-hand', 1.9, T, 5.0, 0],
      ['bit-lamp-candles', -1.7, S, -4.5, 0],
      ['rig-lights', 0, 5.7, -2.4, 0, 1, 1, 0, 'plum'],
      ['rig-lights', 0, 5.4, 4.8, 0, 1, 1, 0, 'plum'],
    ],
    things: [
      // Underfoot.
      ['lash-hatch', -0.7, D, 5.0, 90],
      ['lash-patch', -1.9, D, 0.2, 0, 2],
      ['lash-freight', -2.0, D, -6.6, 90, 1, 1, 0, 'plum'],
      ['lash-mat', 1.4, D, 0.2, 90, 1, 1, 0, 'plum'],
      ['stall-rug', 1.4, D, -6.4, 0, 0, 1, 0, 'plum'],
      ['stall-shelves', -1.7, D, -4.4, 180, 0, 1, 0, 'plum'],
      ['bit-books', -2.1, S, -4.4, 200, 0, 1, 0, 'navy'],
      ['bit-globe', -1.2, S, -4.4, 180],
      ['bit-chest', -2.4, D, 4.2, 100, 1],
      ['bit-chest', -2.3, D, 5.8, 80, 1, 0.9],
      ['bit-chest', -1.2, D, 7.2, 30, 1, 0.85],
      ['bit-chest', 2.6, D, -4.0, -90, 1, 0.9],
      ['bit-chest', 2.4, D, -2.6, -110, 1, 0.8],
      ['bit-table', 1.9, D, 4.8, 90, 0, 1, 0, 'plum'],
      ['bit-map', 1.9, T, 4.4, 90],
      ['bit-map', -0.6, D + 0.01, -2.7, 30],
      ['bit-map', 0.6, D + 0.01, 6.8, 160],
      ['bit-map', 1.2, D + 0.01, -7.8, 220],
      ['bit-stool', 1.0, D, 4.4, 0, 0, 1, 0, 'navy'],
      ['bit-spyglass', 1.4, D, 7.6, 200],
      ['bit-signpost', -0.6, D, 8.8, 10, 0, 0.9, 0, 'plum'],
      ['bit-signpost', 2.8, D, -8.0, 200, 1, 1, 0, 'plum'],
      ['rig-mast', 0, D, 2.9, 0, 2],
      ['bit-books', -2.8, D, -8.4, 180, 1, 1, 0, 'mustard'],
      ['bit-clock', -1.9, D, -8.6, 180, 0, 1, 0, 'plum'],
      ['bit-case', 0.4, D, -8.4, 20, 0, 1, 0, 'navy'],
      ['bit-hatbox', 1.0, D, -8.7, 0, 0, 1, 0, 'brine'],
      ['bit-crate', -2.7, D, 2.4, 12, 2, 0.8, 0, 'plum'],
      ['bit-bottles', -2.7, D, 7.4, 60, 1],
      ['rig-flags', 0, 5.9, 0.2, 90, 1, 1, 0, 'plum'],
    ],
  },
  /** Everybody's washing, and everybody under twelve. */
  washing: {
    angle: 345,
    thirds: CUT(1),
    dye: 'navy',
    hull: 'scrubbed',
    head: [1, 'navy'],
    sprit: 0,
    lamps: [
      ['bit-lamp-post', 2.7, D, 2.8, 190, 0],
      ['bit-lamp-hung', -1.8, 5.2, -4.9, 0, 0, 1.2],
      ['bit-lamp-hung', 1.8, 5.2, 6.1, 0, 0, 1.2],
      ['bit-lamp-jar', -2.6, D, 7.2, 0, 0, 1.3],
      ['bit-lamp-fish', 0, 5.6, 8.6, 60],
    ],
    things: [
      // Underfoot.
      ['lash-chalk', 0, D, -0.1, 90, 0],
      ['lash-chalk', -0.4, D, -3.0, 200, 1],
      ['lash-patch', 0.9, D, -6.6, 90, 0],
      ['lash-puddle', 2.0, D, -2.2, 0, 1],
      ['bit-washing', -1.5, 5.0, -7.2, 0, 0, 1, 0, 'navy'],
      ['bit-washing', 1.5, 5.0, -7.2, 0, 1, 1, 0, 'mustard'],
      ['bit-washing', -1.5, 5.2, -4.9, 0, 1, 1, 0, 'brine'],
      ['bit-washing', 1.5, 5.2, -4.9, 0, 0, 1, 0, 'plum'],
      ['bit-washing', -1.5, 5.0, 4.2, 0, 0, 1, 0, 'mustard'],
      ['bit-washing', 1.5, 5.0, 4.2, 0, 0, 1, 0, 'navy'],
      ['bit-washing', -1.3, 5.1, 6.1, 0, 1, 0.9, 0, 'navy'],
      ['rig-pile', -3.2, D - 0.8, -4.9, 0, 0, 1],
      ['bit-tub', 1.9, D, -3.4, 90, 0, 1, 0, 'navy'],
      ['bit-tub', -2.2, D, 3.0, 90, 0, 1, 0, 'mustard'],
      ['bit-basket', 0.8, D, -4.4, 0, 1, 1.1, 0, 'navy'],
      ['bit-basket', -0.7, D, -6.4, 40, 0, 1.1, 0, 'mustard'],
      ['bit-basket', 1.4, D, 5.6, 80, 1, 1.1, 0, 'plum'],
      ['bit-duck', -0.4, D, 2.4, -40, 0, 1.2, 0, 'mustard'],
      ['bit-duck', 0.5, D, 3.3, -20, 0, 0.8, 0, 'mustard'],
      ['rig-mast', 0.2, D, 5.2, 0, 2],
      ['bit-stool', 1.1, D, -2.5, 0, 0, 1, 0, 'navy'],
      ['bit-cushions', -1.8, D, 7.7, 0, 0, 1.1, 0, 'plum'],
      ['bit-rug', 0.6, D, 7.4, 0, 1, 1, 0, 'mustard'],
      ['bit-chess', 0.6, D + 0.04, 7.4, 20],
      ['bit-crate', 2.6, D, 4.6, 0, 0, 0.9, 0, 'brine'],
      ['bit-broom', -2.9, D, -2.4, 90],
      ['bit-pot-plant', 2.8, D, -5.8, 0, 0, 1, 0, 'navy'],
      ['bit-pot-plant', -2.8, D, -8.4, 0, 1, 1, 0, 'mustard'],
      ['bit-boot', 0.7, D, -8.7, 0],
      ['bit-boot', 1.0, D, -8.7, 30],
      ['bit-kettle', 2.6, D + 0.72, 4.6, 0],
    ],
  },
  /** The Purser's: scales, crates, and a cabin door that is kept shut. */
  buyer: {
    angle: 135,
    thirds: WHOLE(0),
    hull: 'oxblood',
    head: [2],
    sprit: 1,
    lamps: [
      ['bit-lamp-post', -2.7, D, -3.0, 0, 0],
      ['bit-lamp-post', 2.7, D, 4.2, 180, 0],
      ['bit-lamp-hand', -0.6, S, -4.6, 0],
      ['rig-lights', 0, 5.9, -3.0, 0, 1],
      ['bit-lamp-tall', 1.7, A, -10.6, 0, 0],
    ],
    things: [
      // Underfoot.
      ['lash-hatch', 0.2, D, -2.0, 0, 1],
      ['lash-freight', 0.1, D, 7.0, 8, 0],
      ['lash-mat', -1.5, D, -3.3, 90, 1],
      ['lash-patch', 1.7, D, 0.1, 90, 1],
      ['stall-awning', -1.3, D, -4.6, 0, 0],
      ['bit-scales', -1.8, S, -4.6, 0],
      ['bit-fish-plate', -1.1, S, -4.5, 10],
      ['bit-crate', 0.6, D, -6.7, 8, 0],
      ['bit-crate', -2.7, D, -6.9, 0, 2, 0.8],
      ['bit-basket', 0.8, D, -5.4, 0, 0, 1.1, 0, 'brine'],
      ['bit-fish-line', 1.9, D, -2.9, 0],
      ['rig-mast', 0, D, 3.4, 0, 0],
      ['rig-yard', 0, D + 2.7, 3.9, 0, 0],
      ['bit-keg', 2.8, D, 1.9, 0, 0],
      ['bit-lobster-pot', 2.5, D, 5.6, 80, 0],
      ['bit-lobster-pot', 2.5, D, 6.5, 70, 1],
      ['bit-lobster-pot', 2.1, D, 7.5, 60, 0, 0.9, 0, 'mustard'],
      ['rig-net', -2.4, D, 5.4, 90, 1],
      ['bit-net-heap', -1.8, D, 7.8, 0],
      ['bit-float', -2.6, D, 3.0, 0, 0],
      ['bit-float', -2.5, D, 2.2, 0, 1, 1, 0, 'mustard'],
      ['bit-board', 1.4, D, 1.9, 200, 0],
      ['bit-coil', 1.2, D, 6.0, 0],
      ['bit-cannonballs', -1.0, D, 8.6, 0],
      // Up at the stern: his captain's things, dusted every morning.
      ['rig-wheel', 0, A, -9.6, 180],
      ['bit-chair', -1.6, A, -10.2, 40, 0],
      ['bit-hatbox', -2.3, A, -9.0, 0],
      ['bit-boot', -1.0, A, -10.9, 180],
      ['bit-rug', -1.4, A, -9.6, 0, 1],
      ['bit-spyglass', 1.6, A, -8.8, 0],
      ['bit-pot-plant', 2.6, A, -9.6, 0, 1],
    ],
  },
  /** Tully's: rope, and what rope is good for. */
  rope: {
    angle: 315,
    thirds: WHOLE(0),
    dye: 'chalk',
    hull: 'pine',
    head: [0, 'chalk'],
    sprit: 1,
    lamps: [
      ['bit-lamp-post', 2.7, D, -3.0, 180, 0],
      ['bit-lamp-post', -2.7, D, 4.0, 0, 1],
      ['bit-lamp-hand', -1.9, D + 0.78, -4.8, 0],
      ['rig-lights', 0, 5.8, 4.4, 0, 1, 1, 0, 'chalk'],
      ['bit-lamp-stern', 0.7, D, -7.5, 0, 0, 0.8],
    ],
    things: [
      // Underfoot.
      ['lash-mat', 1.4, D, 0.3, 0, 0, 1, 0, 'chalk'],
      ['lash-mat', -1.0, D, 0.9, 0, 0, 0.8, 0, 'mustard'],
      ['lash-hatch', 1.7, D, -4.6, 90],
      ['lash-patch', -1.6, D, -1.4, 90, 0],
      ['hull-upturned', 1.5, D, 6.0, 8, 1, 0.8, 0, 'mustard'],
      ['bit-table', -1.9, D, -4.8, 90, 2, 1, 0, 'chalk'],
      ['bit-coil', -1.9, T, -4.4, 0, 0, 0.8],
      ['bit-coil', -2.4, D, -3.0, 0, 0, 1.3],
      ['bit-coil', 0.6, D, -5.4, 90, 0, 1.4],
      ['bit-coil', -0.7, D, -6.8, 20, 0, 1.2],
      ['bit-coil', -0.4, D, 7.4, 60, 0, 1.4],
      ['bit-coil', -2.4, D, 6.3, 0, 0, 1.2],
      ['rig-capstan', -1.4, D, 7.8, 20],
      ['rig-mast', -0.6, D, 3.2, 0, 1],
      ['rig-shrouds', -2.0, D + 0.7, 3.2, 180, 0, 0.6],
      ['bit-oars', 2.9, D, -4.0, -90],
      ['bit-crate', 0.7, D, -6.9, 30, 1, 1, 0, 'chalk'],
      ['bit-keg', 2.7, D, 2.4, 0, 0],
      ['bit-keg', 2.7, D, 3.1, 0, 0],
      ['rig-net', -2.5, D, 5.0, 90, 0],
      ['bit-net-heap', 2.6, D, -2.4, 40],
      ['bit-chair', -1.0, D, -3.6, 120, 1, 1, 0, 'chalk'],
      ['bit-pot-plant', 0.4, D, 9.4, 0, 2, 1, 0, 'chalk'],
      ['rig-capstan', -1.2, A, -9.8, 0],
      ['bit-coil', 0.8, A, -10.4, 0, 0, 1.4],
      ['bit-coil', 0.4, A, -9.0, 40, 0, 1.1],
      ['bit-flag', 2.4, A, -11.0, 180, 1, 1, 0, 'chalk'],
      ['bit-case', -2.4, A, -8.6, 60, 0, 1, 0, 'brine'],
    ],
  },
  /** The damp one: nobody has pumped here for a while. Somebody lives in a cannon. */
  damp: {
    angle: 165,
    thirds: WHOLE(1, 1),
    dye: 'drowned',
    head: [1, 'drowned'],
    sprit: 1,
    lamps: [
      ['bit-lamp-jar', -2.5, D, -4.6, 0, 0, 1.4],
      ['bit-lamp-jar', 2.4, D, 4.4, 0, 0, 1.4],
      ['bit-lamp-jar', -2.2, D, 7.4, 0, 0, 1.2],
      ['bit-lamp-hand', 0.4, D, 7.6, 0],
    ],
    things: [
      // Underfoot.
      // The doormat first of all.
      ['lash-mat', 0.6, D, 5.1, 0, 0, 0.55, 0, 'drowned'],
      ['lash-puddle', 0.8, D, -2.6, 10, 0],
      ['lash-puddle', -1.5, D, 0.4, 70, 1],
      ['lash-puddle', 1.7, D, 1.3, 130, 0, 0.9],
      ['lash-puddle', -0.6, D, -6.6, 200, 1, 1.2],
      ['lash-patch', -1.9, D, -3.6, 90, 2],
      // The front door, with all that belongs to one.
      ['rig-cannon', 1.4, D, 6.0, 215, 1, 0.9],
      ['bit-pot-plant', 0.1, D, 6.2, 0, 0],
      ['bit-pot-plant', 1.6, D, 4.2, 0, 2],
      ['bit-boot', 0.0, D, 5.4, 60],
      ['rig-mast', -0.9, D, -3.9, 62, 3, 0.5],
      ['rig-weed', -3.2, D - 1.2, 5.6, 90, 1],
      ['rig-weed', 3.2, D - 1.2, -3.6, -90, 1],
      ['rig-weed', -1.6, D - 0.2, -7.55, 0, 1],
      ['bit-net-heap', -2.3, D, 3.2, 0],
      ['bit-net-heap', 2.4, D, -5.4, 70],
      ['bit-bucket', -1.2, D, -5.2, 0, 1],
      ['bit-keg', -2.6, D, -6.4, 0, 1],
      ['bit-crate', -2.5, D, -2.4, 30, 2, 0.9],
      ['bit-coil', 0.6, D, -5.8, 0],
      ['bit-lifebelt', 2.8, D, 2.6, -90, 0],
      ['bit-chair', -1.2, A, -9.8, 180, 1],
      ['bit-bottles', -0.5, A, -9.6, 0, 1],
      ['rig-weed', 0, A - 1.4, -8.4, 0, 0],
    ],
  },
  /** Mercy's: two of the four cranes, and a table for two. */
  cranes: {
    angle: 195,
    thirds: WHOLE(0),
    dye: 'mustard',
    hull: 'tarred',
    head: [0, 'mustard'],
    sprit: 1,
    lamps: [
      ['bit-lamp-post', -2.7, D, -3.2, 0, 0],
      ['bit-lamp-post', 2.7, D, 3.0, 180, 0],
      ['bit-lamp-bottle', -0.9, T, -4.8, 0],
      ['rig-lights', 0, 5.8, -3.6, 0, 1, 1, 0, 'mustard'],
      ['bit-lamp-stern', 0.7, D, -7.5, 0, 0, 0.8],
    ],
    things: [
      // Underfoot.
      ['lash-hatch', -1.4, D, -2.2, 0, 1, 1, 0, 'mustard'],
      ['lash-patch', 0.8, D, 0.4, 90, 2],
      ['lash-mat', 1.0, D, 3.6, 0, 1, 1, 0, 'mustard'],
      ['rig-crane', -1.5, D, 7.7, -14, 0, 1, 0, 'mustard'],
      ['rig-crane', 1.7, D, 5.4, 46, 1, 1, 0, 'mustard'],
      ['bit-table', -0.9, D, -4.9, 90, 1, 1, 0, 'mustard'],
      ['bit-chair', -0.9, D, -5.9, 0, 0, 1, 0, 'mustard'],
      ['bit-chair', -0.9, D, -3.9, 180, 0, 1, 0, 'mustard'],
      ['bit-mugs', -0.9, T, -5.3, 0, 0, 1, 0, 'mustard'],
      ['bit-crate', -2.4, D, 3.4, 10, 0, 1, 0, 'mustard'],
      ['bit-crate', -2.5, D, 4.5, 30, 1, 0.9, 0, 'brine'],
      ['bit-crate', -2.4, D, -4.6, 0, 2, 0.9, 0, 'plum'],
      ['rig-mast', 0, D, 2.4, 0, 1],
      ['bit-coil', 0.2, D, 6.6, 0, 0, 1.2],
      ['bit-coil', 2.4, D, 7.4, 90],
      ['bit-chest', -1.0, D, -6.8, 10, 0],
      ['bit-keg', -2.7, D, -6.4, 0, 0],
      ['bit-scales', -2.4, D + 0.72, 4.5, 90],
      ['bit-pot-plant', 2.8, D, -2.5, 0, 0, 1, 0, 'mustard'],
      ['bit-bucket', 0.6, D, -5.6, 0, 0, 1, 0, 'mustard'],
      ['bit-legs', 2.8, D, 2.0, 0, 0, 1, 0, 'navy'],
      ['bit-bunk', -1.6, A, -10.0, 90, 0, 1, 0, 'mustard'],
      ['bit-pot-plant', 1.4, A, -9.4, 0, 1, 1, 0, 'mustard'],
      ['bit-lifebelt', 0.4, A, -10.8, 0, 1],
      ['bit-hatbox', -0.4, A, -9.2, 20, 0, 1, 0, 'navy'],
    ],
  },
  /** The longest of them: a square with a bell, benches and whatever is for sale today. */
  square: {
    angle: 225,
    thirds: [
      ['hull-stern', 0],
      ['hull-mid', 2],
      ['hull-mid', 1],
      ['hull-bow', 0],
    ],
    dye: 'brine',
    head: [3, 'plum'],
    sprit: 1,
    lamps: [
      ['bit-lamp-post', -2.8, D, 2.0, 0, 0],
      ['bit-lamp-post', 2.8, D, 2.0, 180, 0],
      ['bit-lamp-post', -2.8, D, -6.6, 0, 0],
      ['bit-lamp-post', 2.8, D, 6.8, 180, 1],
      ['rig-lights', 0, 5.9, -3.2, 0, 1, 1, 0, 'brine'],
      ['rig-lights', 0, 5.9, -10.2, 0, 1, 1, 0, 'mustard'],
      ['bit-lamp-candles', -2.0, S, -4.0, 0],
    ],
    things: [
      // Underfoot.
      ['lash-hatch', 0.3, D, -7.4, 0, 1, 1, 0, 'brine'],
      ['lash-freight', -1.9, D, -12.8, 90, 0, 1, 0, 'plum'],
      ['lash-patch', 1.6, D, -11.4, 90, 0],
      ['lash-chalk', 1.4, D, -0.2, 90, 0],
      ['lash-mat', -1.4, D, 0.2, 0, 0, 1.1, 0, 'plum'],
      ['lash-mat', 0.4, A, -18.4, 90, 1, 1, 0, 'brine'],
      // At 0 and 11 is the third gangway, in or let down, which each page draws (`show.ts`).
      ['rig-bell', 1.9, D, 9.0, -30, 0, 1, 0, 'brine'],
      ['stall-kiosk', -1.9, D, -4.2, 90, 0, 1, 0, 'brine'],
      ['stall-umbrella', 1.9, D, -4.4, 0, 0, 1, 0, 'mustard'],
      ['bit-teapot', 2.1, D + 0.91, -4.2, 30, 0, 1, 0, 'mustard'],
      ['bit-mugs', 1.6, D + 0.91, -4.6, 0, 0, 1, 0, 'brine'],
      ['bit-chair', 0.9, D, -5.2, 40, 1, 1, 0, 'mustard'],
      ['bit-chair', 2.5, D, -3.3, 210, 0, 1, 0, 'brine'],
      ['stall-cart', -2.0, D, -9.6, 90, 0, 1, 0, 'plum'],
      ['bit-books', -2.0, S, -9.2, 90, 0, 1, 0, 'plum'],
      ['bit-globe', -2.0, S, -10.0, 90],
      ['bit-board', 1.6, D, 2.0, 200, 1, 1, 0, 'brine'],
      ['bit-rug', 0.3, D, 7.6, 90, 0, 1, 0, 'plum'],
      ['bit-horn', -1.9, D + 0.8, 8.0, 40, 0, 1.2],
      ['bit-crate', -1.9, D, 8.0, 20, 0, 1, 0, 'plum'],
      ['bit-cushions', -2.1, D, 6.6, 0, 0, 1, 0, 'mustard'],
      ['rig-mast', 0, D, 4.6, 0, 0],
      ['rig-yard', 0, D + 2.7, 5.1, 0, 1, 1, 0, 'brine'],
      ['bit-keg', 2.8, D, -8.6, 0, 1, 1, 0, 'mustard'],
      ['bit-keg', 2.8, D, -9.4, 0, 0, 1, 0, 'mustard'],
      ['bit-pot-plant', 2.8, D, 3.0, 0, 1, 1.1, 0, 'brine'],
      ['bit-pot-plant', -2.8, D, 3.0, 0, 1, 1.1, 0, 'plum'],
      ['bit-pot-plant', -0.4, D, -10.9, 0, 0, 1, 0, 'mustard'],
      ['rig-flags', 0, 7.4, 1.4, 90, 2, 1, 0, 'mustard'],
      ['rig-wheel', -1.6, A, -17.2, 180, 0, 1, 0, 'brine'],
      ['bit-legs', 2.2, A, -18.6, 0, 0, 1, 0, 'plum'],
      ['bit-spyglass', -2.2, A, -18.8, 180],
    ],
  },
  /** The garden, in whatever holds earth: tubs, cannons, one boot. */
  garden: {
    angle: 255,
    thirds: WHOLE(0),
    dye: 'chalk',
    hull: 'limed',
    head: [1, 'chalk'],
    sprit: 0,
    lamps: [
      ['bit-lamp-hung', -1.6, 5.0, 4.8, 0, 0, 1.2],
      ['bit-lamp-hung', 1.6, 5.2, -4.4, 0, 0, 1.2],
      ['bit-lamp-post', -2.7, D, -3.0, 0, 0],
      ['bit-lamp-jar', 2.4, D, 7.4, 0, 0, 1.3],
      ['rig-lights', 0, 5.7, 2.2, 0, 1, 1, 0, 'chalk'],
    ],
    things: [
      // Underfoot.
      ['lash-patch', 0.3, D, -3.0, 90, 2],
      ['lash-hatch', 0.2, D, 6.6, 90],
      ['lash-mat', 0.4, D, 0, 90, 1, 1, 0, 'mustard'],
      ['rig-cannon', -2.3, D, 3.4, -90, 0, 1, 0, 'chalk'],
      ['rig-cannon', -2.3, D, 5.2, -90, 0, 1, 0, 'chalk'],
      ['rig-cannon', 2.3, D, 3.4, 90, 0, 1, 0, 'mustard'],
      ['rig-cannon', 2.3, D, 5.2, 90, 0, 1, 0, 'chalk'],
      ['bit-tub', -2.3, D, -4.6, 90, 0, 1, 0, 'chalk'],
      ['bit-tub', 2.5, D, -2.3, 90, 0, 1, 0, 'mustard'],
      ['bit-pot-plant', -2.3, D + 0.45, -4.9, 0, 1, 1.5, 0, 'chalk'],
      ['bit-pot-plant', 2.5, D + 0.45, -2.5, 0, 1, 1.6, 0, 'mustard'],
      ...along('bit-pot-plant', -2.85, -6.8, 0.62, 3, ['chalk', 'mustard', 'brine']),
      ...along('bit-pot-plant', 0.2, -7.0, 0.7, 2, ['mustard', 'chalk']),
      ['bit-pot-plant', -1.4, D, 7.4, 0, 1, 1.7, 0, 'chalk'],
      ['bit-pot-plant', 1.5, D, 8.2, 0, 1, 1.4, 0, 'plum'],
      ['bit-pot-plant', -0.6, D, 8.4, 0, 0, 1.2, 0, 'mustard'],
      ['bit-pot-plant', 0.5, D, 9.4, 0, 2, 1.2, 0, 'chalk'],
      ['bit-boot', 1.6, D, 2.0, 0],
      ['bit-boot', -1.7, D, 2.0, 40],
      ['bit-chair', 0.6, D, -4.8, 160, 0, 1, 0, 'chalk'],
      ['bit-bucket', -0.8, D, -5.8, 0, 0, 1, 0, 'brine'],
      ['bit-basket', 1.1, D, -5.6, 0, 1, 1, 0, 'chalk'],
      ['rig-mast', 0, D, 3.6, 0, 1],
      ['bit-pot-plant', -1.6, A, -9.4, 0, 1, 1.8, 0, 'mustard'],
      ['bit-pot-plant', 1.2, A, -10.6, 0, 1, 1.5, 0, 'chalk'],
      ['bit-pot-plant', 0.2, A, -9.0, 0, 0, 1.2, 0, 'plum'],
      ['bit-pot-plant', -0.6, A, -10.8, 0, 2, 1.2, 0, 'brine'],
      ['bit-chair', 1.4, A, -9.2, 200, 1, 1, 0, 'chalk'],
    ],
  },
  /** The sleepers: bunks in the open air, boats turned over for roofs, and five names on one door. */
  sleepers: {
    angle: 285,
    thirds: WHOLE(1),
    dye: 'navy',
    hull: 'midnight',
    head: [2, 'navy'],
    sprit: 1,
    lamps: [
      ['bit-lamp-hand', 0.6, D, -5.4, 0],
      ['bit-lamp-post', 2.7, D, 2.8, 180, 1],
      ['bit-lamp-candles', -2.6, D + 0.72, 3.0, 0],
      ['bit-lamp-hung', -1.6, 5.2, 7.2, 0, 1, 1.2],
      ['bit-lamp-hung', 0.8, 5.0, -5.6, 0, 1, 1.2],
    ],
    things: [
      // Underfoot.
      ['lash-mat', 1.2, D, 0.3, 0, 0, 1.1, 0, 'navy'],
      ['lash-patch', -1.4, D, 1.2, 90, 0],
      ['lash-chalk', -0.5, D, -6.0, 180, 1],
      ['lash-names', -2.0, D + 0.35, -7.5, 0],
      ['bit-bunk', -2.2, D, -4.4, 90, 0, 1, 0, 'navy'],
      ['bit-bunk', 2.2, D, 5.0, 90, 0, 1, 0, 'plum'],
      ['hull-upturned', -1.6, D, 6.2, 6, 0, 0.8, 0, 'navy'],
      ['bit-bunk', -1.6, D, 6.0, 96, 0, 0.9, 0, 'mustard'],
      ['bit-rug', 0.4, D, 4.4, 90, 1, 1, 0, 'navy'],
      ['bit-rug', 0.6, D, -4.6, 90, 0, 1, 0, 'plum'],
      ['bit-crate', -2.6, D, 3.0, 0, 0, 0.9, 0, 'navy'],
      ['bit-clock', 2.7, D, -3.0, -90, 0, 1, 0, 'navy'],
      ['bit-mirror', 2.7, D, 7.0, -110, 0, 1, 0, 'navy'],
      ['bit-kettle', 1.0, D, 7.8, 0],
      ['bit-boot', -1.2, D, -4.2, 90],
      ['bit-boot', -1.2, D, -3.8, 90],
      ['bit-case', 0.9, D, -6.8, 0, 0, 1, 0, 'mustard'],
      ['bit-books', -2.8, D, -2.6, 90, 0, 1, 0, 'brine'],
      ['rig-mast', 0, D, 8.6, 0, 2],
      ['bit-coil', 1.4, D, 3.0, 0],
      ['bit-cushions', 0.4, D, 6.4, 40, 0, 1, 0, 'brine'],
      ['bit-bunk', -1.8, A, -9.8, 90, 0, 1, 0, 'brine'],
      ['bit-cushions', 0.8, A, -9.8, 0, 0, 1, 0, 'mustard'],
      ['bit-pot-plant', 2.0, A, -9.0, 0, 2, 1, 0, 'navy'],
    ],
  },
} as const satisfies Record<string, Wreck>;

export type WreckId = keyof typeof WRECKS;
export const wreckAngle = (id: WreckId): number => WRECKS[id].angle;

interface Laid {
  ship: Ship;
  lamps: Row[];
  things: Row[];
}

/** A ship as she lies: her waist at the ring, however long she is behind it. */
function lay({ angle, thirds, dye, hull = dye, ...wreck }: Wreck): Laid {
  const { sprit, lamps, things } = wreck;
  const [version, paint] = wreck.head;
  const longer = ((thirds.length - 3) * 8) / 2;
  const [x, z] = polar(angle, RING.middle + longer);
  const ship = kitShip({ x, z, turn: angle + 180, thirds, ...(hull && { dye: hull }) });
  // Written round her waist, whose middle is `longer` nearer the lagoon than her own.
  const place = (rows: readonly Row[]): Row[] =>
    ship.aboard(rows.map(([model, u, y, v, ...rest]): Row => [model, u, y, v + longer, ...rest]));
  return {
    ship,
    lamps: place(lamps),
    things: place([
      ...things,
      ['rig-figurehead', 0, 0.5, 12.3, 0, version, 1.5, 0, paint],
      ['rig-bowsprit', 0, D + 1, 11.4, 0, sprit],
    ]),
  };
}

export const LAID: Readonly<Record<WreckId, Laid>> = Object.fromEntries(
  Object.entries(WRECKS).map(([id, wreck]) => [id, lay(wreck)]),
) as Record<WreckId, Laid>;

/** The rail across the stern of the longest, which the stair to the lookout goes over. */
export const isSternRail = (id: WreckId, index: number): boolean => id === 'square' && index === 2;
export const wallsOf = (id: WreckId): Corner[][] =>
  LAID[id].ship.walls.filter((_, index) => !isSternRail(id, index));
