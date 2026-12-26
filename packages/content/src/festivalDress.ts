import { DECK, LAWN, placements, type Row, SAND } from './maps/rows.ts';
import type { Corner } from './types.ts';

/**
 * What the festivals lay over Lanternquay (task 5.124.1), on the map of the sea. It is
 * looked at and walked past: whatever somebody new needs (Bascombe, the stalls, the
 * docks, the boards) stays where it is with nothing before it.
 */

/** Where the stall of June and its castle are, on the south beach, clear of Nell and of every spot a quest asks for. */
export const JUNE_SPOTS = {
  cart: { x: -2.4, z: -45.9 },
  castle: { x: -16.8, z: -49.5 },
} as const;

const { cart, castle } = JUNE_SPOTS;
const HUTS: readonly (readonly [x: number, variant: number])[] = [
  [7.2, 0],
  [9.2, 1],
  [13.6, 2],
];
const HUT_Z = -45.4;
const SLIDE = { x: 24, z: -47.8 } as const;

export const JUNE_DRESS = placements([
  // The notice, crossed out, where the path comes down to the beach.
  ['june-notice', 2, LAWN, -45.2, 0],
  ['june-cart', cart.x, LAWN, cart.z, 0],
  ['june-attendant', cart.x - 1.5, LAWN, cart.z + 0.1, 12],
  ...HUTS.map(([x, variant]): Row => ['beach-hut', x, LAWN, HUT_Z, 0, variant]),
  ['beach-slide', SLIDE.x, SAND, SLIDE.z, 180],
  ['great-ball', 6.9, SAND, -47.5],
  // Chairs, parasols and towels, by people who have never done this before.
  ['parasol', -6.7, SAND, -47.3, 0, 0],
  ['deckchair', -5.5, SAND, -47.1, 20, 0],
  ['beach-towel', -8.2, SAND, -47.6, 70, 1],
  ['parasol', 8.4, SAND, -48.8, 40, 1],
  ['deckchair', 7.3, SAND, -48.7, -30, 1],
  ['parasol', -11.8, SAND, -47.2, 10, 2],
  ['deckchair', -10.7, SAND, -47.1, -15, 0],
  ['beach-towel', -13.1, SAND, -48.6, 15, 0],
  ['parasol', 26.6, SAND, -45.1, 0, 0],
  ['deckchair', 25.6, SAND, -45, 25, 2],
  ['beach-towel', 19.4, SAND, -49.6, 40, 2],
  ['sand-bucket', castle.x + 2.7, SAND, castle.z - 0.8, 0, 0],
  ['sand-bucket', castle.x - 2.3, SAND, castle.z + 1.6, 50, 1],
  ['sand-bucket', -0.9, SAND, -49.9, 0, 0],
  // Flags with lamps between them: over the green, the lanes, and the way down to the beach.
  ['bunting-line', -1.6, LAWN, 3.6, 0],
  ['bunting-line', 10.1, LAWN, -9.2, 0],
  ['bunting-line', 10.4, LAWN, -17.0, 0],
  ['bunting-line', 4.4, LAWN, -17.6, 80],
  ['bunting-line', 0.4, LAWN, -24.6, 0],
  ['bunting-line', 0.6, LAWN, -31.4, 0],
  ['bunting-line', 0.2, LAWN, -38.0, 0],
  ['bunting-line', -0.6, LAWN, -44.2, 0],
  ['bunting-line', 20.9, LAWN, -17.0, 0],
  ['bunting-line', 19.8, LAWN, -27.4, 0],
  ['bunting-line', 17.8, LAWN, -35.6, 10],
  ['bunting-line', 14.0, LAWN, -42.6, 0],
  ['bunting-line', 21.0, DECK, 7.6, 0],
  // The small beach by the old quay, in sight of whoever has just come.
  ['parasol', -10.9, SAND, 6.6, 0, 1],
  ['deckchair', -11.9, SAND, 6.9, 15, 0],
  ['sand-bucket', -6.1, SAND, 7.7, 0, 1],
]);

/** Rows of a wall are no farther apart than this, so that nobody finds room to stand between them. */
const ROW = 0.24;

/** One line to and fro over a whole block, since a wall is only a line: whoever stands in it as it is laid out touches it. */
function block(x: number, z: number, wide: number, deep: number): Corner[] {
  const rows = Math.ceil(deep / ROW);
  const corners: Corner[] = [];
  for (let i = 0; i <= rows; i++) {
    const at = z - deep / 2 + (deep * i) / rows;
    const ends: Corner[] = [
      [x - wide / 2, at],
      [x + wide / 2, at],
    ];
    corners.push(...(i % 2 === 0 ? ends : ends.reverse()));
  }
  return corners;
}

export const JUNE_WALLS: readonly (readonly Corner[])[] = [
  block(cart.x - 0.4, cart.z, 3, 1),
  block(8.2, HUT_Z, 3.7, 1.6),
  block(13.6, HUT_Z, 1.7, 1.6),
  block(SLIDE.x, SLIDE.z, 1.5, 3.6),
  block(castle.x, castle.z, 3.4, 2.6),
];
