import { DECK, LAWN, placements, type Row, SAND } from './maps/rows.ts';
import type { Corner } from './types.ts';

/**
 * What the festivals lay over Lanternquay (task 5.124.1), on the map of the sea. It is
 * looked at and walked past: whatever somebody new needs (Bascombe, the stalls, the
 * docks, the boards) stays where it is with nothing before it.
 */

/** Where the stall of June and its castle are, on the south beach. */
export const JUNE_SPOTS = {
  cart: { x: 1.4, z: -46.2 },
  castle: { x: -10.6, z: -49 },
} as const;

const { cart, castle } = JUNE_SPOTS;
const HUTS: readonly (readonly [x: number, variant: number])[] = [
  [8.4, 0],
  [10.5, 1],
  [12.6, 2],
];
const HUT_Z = -45.4;
const SLIDE = { x: 16.6, z: -48.6 } as const;

export const JUNE_DRESS = placements([
  // The notice, crossed out, where the path comes down to the beach.
  ['june-notice', -2.4, LAWN, -45.4, 0],
  ['june-cart', cart.x, LAWN, cart.z, 0],
  ['june-attendant', cart.x - 1.5, LAWN, cart.z + 0.3, 12],
  ...HUTS.map(([x, variant]): Row => ['beach-hut', x, LAWN, HUT_Z, 0, variant]),
  ['beach-slide', SLIDE.x, SAND, SLIDE.z, 180],
  ['great-ball', 4.6, SAND, -47.8],
  // Chairs, parasols and towels, by people who have never done this before.
  ['parasol', -5.0, SAND, -47.4, 0, 0],
  ['deckchair', -3.9, SAND, -47.2, 20, 0],
  ['beach-towel', -5.6, SAND, -48.4, 70, 1],
  ['parasol', 7.4, SAND, -48.2, 40, 1],
  ['deckchair', 8.5, SAND, -47.9, -30, 1],
  ['deckchair', 6.5, SAND, -48.9, 160, 2],
  ['parasol', -17.0, SAND, -48.2, 10, 2],
  ['deckchair', -16.0, SAND, -47.8, -15, 0],
  ['beach-towel', -17.4, SAND, -49.4, 15, 0],
  ['parasol', 25.2, SAND, -45.2, 0, 0],
  ['beach-towel', 24.0, SAND, -46.0, 40, 2],
  ['sand-bucket', castle.x + 2.6, SAND, castle.z + 1.2, 0, 0],
  ['sand-bucket', castle.x - 2.7, SAND, castle.z + 0.8, 50, 1],
  ['sand-bucket', 1.0, SAND, -48.6, 0, 0],
  // What the tide brought, along its edge.
  ['washed-find', -13.4, SAND, -51.0, 20, 0],
  ['washed-find', 0.6, SAND, -51.6, -20, 0],
  ['washed-find', 12.6, SAND, -50.8, 40, 1],
  ['washed-find', 20.4, SAND, -48.9, 0, 4],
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
  ['parasol', -9.4, SAND, 6.9, 0, 1],
  ['deckchair', -8.4, SAND, 7.0, 15, 0],
  ['beach-towel', -10.6, SAND, 7.0, 80, 2],
  ['sand-bucket', -6.2, SAND, 7.7, 0, 1],
]);

const box = (x: number, z: number, wide: number, deep: number): readonly Corner[] => [
  [x - wide / 2, z - deep / 2],
  [x + wide / 2, z - deep / 2],
  [x + wide / 2, z + deep / 2],
  [x - wide / 2, z + deep / 2],
];

export const JUNE_WALLS: readonly (readonly Corner[])[] = [
  box(cart.x - 0.4, cart.z, 3, 1),
  box(HUTS[1]?.[0] ?? 0, HUT_Z, 6, 1.7),
  box(SLIDE.x, SLIDE.z, 1.5, 3.6),
  box(castle.x, castle.z, 3.4, 2.6),
];
