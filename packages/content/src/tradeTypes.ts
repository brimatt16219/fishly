import type { AreaId, Place } from './types.ts';

/** The forms of the places of task 4.6: Stopclock, the Weighhouse and Raftmarket. */

/** Stopclock (`stopclock.ts`): a water whose hour each player sets for themselves. */
export interface StopclockRules {
  /** The place in the sea, and the water within its face. */
  place: string;
  area: AreaId;
  water: string;
  /** Where somebody stands to set the hands. */
  crank: Place;
  /** The quest that brings back what is lost of it. Until it is done there are no hands to set. */
  quest: string;
  /** Within this of its middle, in metres, the sky is that of the hour a player has set. */
  sky: number;
}

/** The Weighhouse (`weighhouse.ts`): fish against a stone, and a pool for whoever balances them. */
export interface WeighhouseRules {
  place: string;
  area: AreaId;
  /** The water in its basin while it is open. */
  water: string;
  /** Where fish are laid in the bowl, and where one is weighed against the boards. */
  bowl: Place;
  counter: Place;
  /** Its keeper, by id. */
  keeper: string;
  /**
   * The stone, in kilograms: `base`, and `per` times the square root of the
   * heaviest fish the player ever caught. So it grows with them,
   * though never so fast that a bag cannot balance it.
   */
  stone: { base: number; per: number };
  /** The bowls hang level when what lies in them differs by no more than this share of the stone. */
  within: number;
  /** The most fish laid in at once. */
  most: number;
  /** Seconds the basin holds water. */
  lasts: number;
}
