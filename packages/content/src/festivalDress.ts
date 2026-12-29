import { at, laidOn } from './maps/quayPlaces.ts';
import { DECK, LAWN, placements, type Row, SAND } from './maps/rows.ts';
import type { Corner } from './types.ts';

/**
 * What the summer festival lays over Lanternquay (task 5.124.1), on the map of the sea. It is
 * looked at and walked past: whatever somebody new needs (Bascombe, the stalls, the
 * docks, the boards) stays where it is with nothing before it. The dresses of the other
 * three are with their festivals (`festivalsMuffling.ts` and so on).
 */

/** Where lines of flags or lamps hang over the quay, the street, the lanes and the way down to the beach, whatever the festival. */
export const LINES: readonly (readonly [
  x: number,
  y: number,
  z: number,
  turn: number,
  variant?: number,
  scale?: number,
])[] = [
  // Over the arrival quay and the market street, which are wider than the rest.
  [0, LAWN, 24.4, 0, 0, 1.4],
  [0, LAWN, 10.6, 0, 0, 1.4],
  [0, LAWN, 3, 0, 0, 1.4],
  [4.7, LAWN, -20.4, 0],
  [4.6, LAWN, -26.4, 0],
  [2.8, LAWN, -30.4, 0],
  [0.4, LAWN, -36, 0],
  [-0.6, LAWN, -40.2, 0],
  [20.6, LAWN, -16.8, 0],
  [19.8, LAWN, -24.4, 0],
  [18, LAWN, -31.6, 10],
  [14, LAWN, -38.6, 0],
  [20, DECK, 29.6, 0],
];

/** Where the stall of June and its castle are, on the south beach, clear of Nell and of every spot a quest asks for. */
export const JUNE_SPOTS = {
  cart: at.beach(-2.4, -45.9),
  castle: at.beach(-16.8, -49.5),
} as const;

const { cart, castle } = JUNE_SPOTS;
const HUTS: readonly (readonly [x: number, variant: number])[] = [
  [7.2, 0],
  [9.2, 1],
  [13.6, 2],
];
const HUT_Z = at.beach(0, -45.4).z;
const SLIDE = at.beach(24, -47.8);

export const JUNE_DRESS = placements([
  ['june-cart', cart.x, LAWN, cart.z, 0],
  ['june-attendant', cart.x - 1.5, LAWN, cart.z + 0.1, 12],
  ...HUTS.map(([x, variant]): Row => ['june-hut', x, LAWN, HUT_Z, 0, variant]),
  ['june-slide', SLIDE.x, SAND, SLIDE.z, 180],
  ['june-bucket', castle.x + 2.7, SAND, castle.z - 0.8, 0, 0],
  ['june-bucket', castle.x - 2.3, SAND, castle.z + 1.6, 50, 1],
  ...laidOn<Row>('beach', [
    // The notice, crossed out, where the path comes down to the beach.
    ['june-notice', 2, LAWN, -45.2, 0],
    ['june-ball', 6.9, SAND, -47.5],
    // Chairs, parasols and towels, by people who have never done this before.
    ['june-parasol', -6.7, SAND, -47.3, 0, 0],
    ['june-chair', -5.5, SAND, -47.1, 20, 0],
    ['june-towel', -8.2, SAND, -47.6, 70, 1],
    ['june-parasol', 8.4, SAND, -48.8, 40, 1],
    ['june-chair', 7.3, SAND, -48.7, -30, 1],
    ['june-parasol', -11.8, SAND, -47.2, 10, 2],
    ['june-chair', -10.7, SAND, -47.1, -15, 0],
    ['june-towel', -13.1, SAND, -48.6, 15, 0],
    ['june-parasol', 26.6, SAND, -45.1, 0, 0],
    ['june-chair', 25.6, SAND, -45, 25, 2],
    ['june-towel', 19.4, SAND, -49.6, 40, 2],
    ['june-bucket', -0.9, SAND, -49.9, 0, 0],
  ]),
  // Flags with lamps between them: over the quay, the street, the lanes, and the way down to the beach.
  ...LINES.map((line): Row => ['bunting-line', ...line]),
  // The small beach by the old quay, in sight of whoever has just come.
  ['june-parasol', -15.8, SAND, 28.4, 0, 1],
  ['june-chair', -17, SAND, 28.9, 15, 0],
  ['june-bucket', -11.9, SAND, 28.2, 0, 1],
]);

/** Rows of a wall are no farther apart than this, so that nobody finds room to stand between them. */
const ROW = 0.18;

/** One line to and fro over a whole block, since a wall is only a line: whoever stands in it as it is laid out touches it. */
export function block(x: number, z: number, wide: number, deep: number): Corner[] {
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
