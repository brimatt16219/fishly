/**
 * Quarterholm (task 4.7): four gardens, a season to each whatever the season is elsewhere, round a
 * basin under a lid (`../quarterholm.ts`). It was a round island of its own, cut like a cake. Now it
 * is the middle of Longwhile (`longwhile`, task 5.141): the basin lies under the tower, its two lines
 * of kerb stones have become four roads, and each garden has moved out into its own quarter, which
 * is what `spread` does with every spot that is written here.
 */

import { LAWN, type Row, SAND } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { isOnCourt, LEVEL, OLD_AT, spread } from './longwhile/at.ts';
import { POND_AT } from './longwhile/shape.ts';
import shape from './quarterholm.json' with { type: 'json' };

/** Its middle in the sea. */
export const QUARTERHOLM_AT = OLD_AT.quarterholm;
const { court: COURT } = LEVEL;
/** The basin in the middle: how high its water and its lid lie, and how far out its rim is. */
export const BASIN = { water: COURT + 0.42, lid: COURT + 0.52, rim: 2.42 } as const;
/** Where the vane stands that points to the season of the world. */
export const VANE = { x: -3.3, z: -3.3, top: COURT + 2.24 } as const;
export const BASIN_WATER = shape.basin as unknown as readonly Corner[];

/** What lay on its shore between winter and spring lies where that line ends now. */
export const MUD = { x: 1, z: -91.4 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Quarterholm in the sea, from its old middle. */
export const onQuarterholm = (x: number, z: number): { x: number; z: number } => {
  const at = spread(x, z);
  return { x: round(QUARTERHOLM_AT.x + at.x), z: round(QUARTERHOLM_AT.z + at.z) };
};
/** How high the ground lies at a spot of it, from its old middle. */
export const groundOf = (x: number, z: number): number => {
  const at = spread(x, z);
  return isOnCourt(at.x, at.z) ? COURT : LAWN;
};
const out = (rows: readonly Row[]): Row[] =>
  rows.map(([model, x, y, z, ...rest]): Row => {
    const at = spread(x, z);
    return [model, at.x, y === LAWN ? groundOf(x, z) : y, at.z, ...rest];
  });

export const QUARTERHOLM_LAMPS: readonly Row[] = out([
  ['ice-tent', -14.6, LAWN, -12.8, 38],
  ['quarter-lantern', -15.6, LAWN, -2.2, 45, 0],
  ['quarter-lantern', 15.2, LAWN, -5.6, 45, 1],
  ['quarter-lantern', -15.0, LAWN, 9.0, 45, 2],
]);

export const QUARTERHOLM_THINGS: readonly Row[] = [
  ['odd-basin', 0, COURT, 0],
  ['season-vane', VANE.x, COURT, VANE.z],
  // What the island keeps to itself, where winter ends (`quarterholmGives.ts`).
  ['mud-boot', MUD.x, SAND, MUD.z, 20, 0],
  ...out([
    // Summer: low things, for it lies nearest to the camera.
    ['straw-hive', 16.0, LAWN, 6.4, 30, 0],
    ['straw-hive', 17.2, LAWN, 4.6, 48, 1],
    ['hay-cock', 5.0, LAWN, 15.8, 200],
    ['hay-cock', 16.4, LAWN, 9.4, 80, 0, 0.8],
    ['summer-tree', 14.6, LAWN, 2.6, 30, 0, 0.92],
    ['deck-chair', 11.8, LAWN, 14.4, 20],
    ['sunflowers', 4.0, LAWN, 13.0, 0, 0],
    ['sunflowers', 5.2, LAWN, 12.2, 0, 1],
    ['sunflowers', 4.4, LAWN, 11.2, 20, 2],
    ['summer-wheat', 7.4, LAWN, 16.0, 10, 0],
    ['summer-wheat', 9.0, LAWN, 16.4, 100, 1],
    ['summer-wheat', 7.8, LAWN, 17.4, 40, 2],
    ['summer-wheat', 5.4, LAWN, 3.4, 60, 1],
    ['summer-wheat', 6.6, LAWN, 2.4, 10, 0],
    ['pond-petals', 8.0, POND_AT, 8.0, 0, 1],
    ['pond-petals', 11.2, POND_AT, 10.4, 80, 1],

    // Autumn.
    ['maple-tree', -13.6, LAWN, 13.0, 20, 0],
    ['maple-tree', -16.4, LAWN, 8.2, 60, 1],
    ['maple-tree', -9.4, LAWN, 16.6, 0, 2],
    ['maple-tree', -14.8, LAWN, 2.8, 100, 3],
    ['maple-tree', -4.6, LAWN, 3.6, 40, 2, 0.8],
    ['toadstools', -12.4, LAWN, 2.4, 30, 0],
    ['toadstools', -5.4, LAWN, 13.2, 0, 1],
    ['toadstools', -17.4, LAWN, 5.2, 80, 1],
    ['leaf-heap', -3.0, LAWN, 13.0, 0, 0],
    ['leaf-heap', -5.2, LAWN, 16.0, 40, 1],
    ['leaf-barrow', -4.8, LAWN, 11.0, 200],
    ['pumpkins', -7.2, LAWN, 14.2, 20, 0],
    ['pumpkins', -8.0, LAWN, 3.8, 60, 1],
    ['pond-petals', -8.4, POND_AT, 10.6, 0, 2],
    ['pond-petals', -10.6, POND_AT, 8.4, 70, 2],
    ['pond-petals', -9.6, POND_AT, 11.4, 200, 2],

    // Winter.
    ['snow-pine', -16.6, LAWN, -8.4, 20, 1],
    ['snow-pine', -17.6, LAWN, -5.0, 60, 0],
    ['snow-pine', -18.2, LAWN, -2.4, 0, 2],
    ['snow-pine', -3.0, LAWN, -14.0, 50, 2],
    ['snowman', -5.6, LAWN, -12.8, 40],
    // The gap to the rest of it (`insides/restOfWinter.ts`).
    ['snow-gap', -8.9, LAWN, -14.2, 0],
    ['ice-stool', -12.6, LAWN, -5.4, 20],
    ['fish-crate', -11.8, LAWN, -5.2, 25],
    ['fish-crate', -10.8, LAWN, -5.0, -10],
    ['sledge', -6.2, LAWN, -4.0, 120],

    // Spring.
    ['spring-cherry', 5.0, LAWN, -16.4, 0, 1],
    ['spring-cherry', 9.4, LAWN, -15.8, 60, 0],
    ['spring-cherry', 14.0, LAWN, -12.8, 20, 1],
    ['spring-cherry', 16.2, LAWN, -8.4, 80, 2],
    ['spring-cherry', 4.4, LAWN, -9.6, 10, 2, 0.86],
    ['spring-nest', 17.2, LAWN, -3.0, 40],
    ['spring-lamb', 5.8, LAWN, -3.8, 200, 0],
    ['spring-lamb', 7.2, LAWN, -3.2, 60, 1],
    ['spring-lamb', 16.8, LAWN, -5.2, 300, 1, 0.9],
    ['tulips', 6.2, LAWN, -6.0, 0, 0],
    ['tulips', 7.4, LAWN, -5.4, 20, 1],
    ['tulips', 8.7, LAWN, -5.0, 0, 2],
    ['tulips', 5.4, LAWN, -7.2, 60, 3],
    ['tulips', 10.0, LAWN, -4.8, 0, 3],
    ['tulips', 14.6, LAWN, -8.0, 50, 0],
    ['pond-petals', 8.4, POND_AT, -9.6, 0, 0],
    ['pond-petals', 10.8, POND_AT, -8.6, 60, 0],
    ['pond-petals', 9.6, POND_AT, -11.0, 170, 0],
  ]),
];

export const QUARTERHOLM_BLOCKING: Readonly<Record<string, number>> = {
  'quarter-lantern': 0.5,
  'season-vane': 0.9,
  'spring-cherry': 0.14,
  'maple-tree': 0.14,
  'summer-tree': 0.2,
  'snow-pine': 0.3,
  'spring-nest': 0.4,
  'straw-hive': 0.95,
  'hay-cock': 0.6,
  'deck-chair': 0.8,
  toadstools: 0.5,
  'leaf-barrow': 0.75,
  pumpkins: 0.7,
  snowman: 0.5,
  'ice-tent': 0.85,
  'snow-gap': 0.9,
  'ice-stool': 0.8,
  sledge: 0.9,
  'ice-rock': 0.7,
};
