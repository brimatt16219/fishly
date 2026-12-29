import type { AreaId, Place, TimeOfDay } from './types.ts';

/** What Undersold, the night market below the harbour, is made of. `undersold.ts` holds it. */

/** Something on a stall. A rod's price is its own; everything else has it here. */
export interface MarketWare {
  kind: 'rod' | 'relic' | 'look' | 'bobber' | 'decor' | 'bait';
  id: string;
  /** In coins, the same for everybody and on every night. For bait, one piece of it. */
  price: number;
  /** The level before it is sold to somebody, if it asks for one. */
  level?: number;
  /** How many pieces of bait go at once. */
  packs?: readonly number[];
  /** What its keeper says of it, for something that has no words of its own. */
  says?: string;
  /** The night of its stall's round that it is out, from 0. Every night if left out. */
  night?: number;
}

export interface MarketStall {
  id: string;
  /** The place it is on, if not in Undersold itself: a stall of the head house, or on its roofs. */
  town?: string;
  /** Who keeps it, among the townsfolk. */
  person: string;
  name: string;
  /** What its window says under its name. */
  line: string;
  /** Where one buys, on the sea's map. */
  x: number;
  z: number;
  reach: number;
  /** Where its things lie, from that spot, the first of tonight's first: they stand on its boards. */
  shelf: readonly { x: number; y: number; z: number }[];
  /** After how many nights the same things are out again: two if left out. */
  round?: number;
  wares: readonly MarketWare[];
}

/** A wall that the word may be chalked on. */
export interface ChalkWall extends Place {
  id: string;
  /** Where the chalk is, a hand's breadth clear of the wall, and which way it faces, in degrees. */
  chalk: { x: number; y: number; z: number; turn: number };
  /** Where it is, as the notice board says it: "on the west side of the warehouse". */
  words: string;
}

export interface MarketRules {
  /** The door that asks for the word, and when it can be asked. */
  door: string;
  opens: readonly TimeOfDay[];
  /** The word of a night is one of these and then one of those. */
  words: { first: readonly string[]; second: readonly string[] };
  walls: readonly ChalkWall[];
  /** After so many wrong words in a row nobody answers for so many seconds. */
  wrong: { tries: number; seconds: number };
  stalls: readonly MarketStall[];
  /** Who buys fish there, and what the fish are said to have said. */
  buyer: { person: string; x: number; z: number; reach: number; says: readonly string[] };
  /** The coins that a fish of its pool has swallowed now and then, paid out with it. */
  swallowed: { area: AreaId; chance: number; coins: { least: number; most: number } };
}
