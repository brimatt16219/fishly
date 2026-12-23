import type { FruitId } from '../orchard.ts';

/**
 * What falls from the oldest tree of Windfall Orchard, whose boughs bear a bit
 * of everything: the shares of each, and the shake by which the golden fruit
 * has come down for certain. Damaris tells players the last of these.
 */
export const GRAFTED: { shares: Readonly<Record<FruitId, number>>; goldenBy: number } = {
  shares: { apple: 3, pear: 3, plum: 3, golden: 1 },
  goldenBy: 7,
};
