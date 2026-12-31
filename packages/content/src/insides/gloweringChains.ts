/**
 * Where the stones of the two chains of light stand, by the middle of their own caves: the rooms put
 * them there (`gloweringDeep.ts`), and the rules say what comes of touching them (`../glowering.ts`).
 */
export const ICE = 15;
export const GOLD = 50;
/** What one takes hold of: where, how many seconds it shines, and which of the three it is. */
export type StoneAt = readonly [x: number, z: number, holds: number, form: 0 | 1 | 2];
interface ChainAt {
  source: readonly [x: number, z: number];
  door: readonly [x: number, z: number];
  stones: readonly StoneAt[];
}
const rose = (x: number, z: number): StoneAt => [x, z, 45, 0];
const ice = (x: number, z: number): StoneAt => [x, z, ICE, 1];
const gold = (x: number, z: number): StoneAt => [x, z, GOLD, 2];

/** Any way there will do, and there are two. */
export const GARDEN_CHAIN: ChainAt = {
  source: [1.6, 16.6],
  door: [-30, -19.5],
  stones: [
    rose(-9, 16.4),
    rose(-19.4, 16.6),
    rose(-30.4, 13),
    rose(-30.4, 0.8),
    rose(-22, -9),
    rose(3, 4.4),
    rose(1.2, -9.4),
    rose(-10.6, -16.6),
    // Nothing comes of these two.
    rose(14.4, 20.6),
    rose(24.6, 12.6),
  ],
};
/** The two nearest the source are of ice: whoever begins with them comes too late at the other end. */
export const BEAMS_CHAIN: ChainAt = {
  source: [-20.4, 20.6],
  door: [0, -35.4],
  stones: [
    ice(-33.4, 15.8),
    ice(-37.4, 3),
    gold(-38, -8),
    gold(-30, -19.4),
    gold(-18.4, -20.2),
    gold(-7.4, -27.4),
    // And these lie on the way to nowhere.
    ice(-7.6, 19.4),
    gold(7, 24),
    gold(-1.4, 1.6),
    ice(14, -20.4),
    gold(31, -20),
    ice(34.4, -7),
  ],
};
/** The bed in the Garden, where everybody sees a crystal of their own. */
export const CRYSTAL_BED = [16, 8] as const;
