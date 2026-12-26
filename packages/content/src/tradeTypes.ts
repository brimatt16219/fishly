import type { AreaId, Place } from './types.ts';
import type { CarrierRules } from './wanderTypes.ts';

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

/** Somewhere in the sea that Raftmarket ties up. */
export interface Berth {
  id: string;
  /** Where that is, in words that follow "tied up": "off Coral Steps". */
  words: string;
  x: number;
  z: number;
}

/**
 * Something a stall of Raftmarket gives for fish. It never asks for coins.
 * What it wants changes with every stay, down the list and round again.
 */
export interface Swap {
  id: string;
  /** Whose stall it is on, by the id of who keeps it. */
  person: string;
  gives: { kind: 'bait' | 'bobber' | 'decor'; id: string; count?: number };
  wants: readonly { fish: string; count: number }[];
}

/** Players' own stalls on Raftmarket (`stalls.ts`). */
export interface StallRules {
  /** Things one player may have on theirs. */
  slots: number;
  /** The lowest and the highest price of a thing, in coins: only so that a slip of the finger is caught. */
  least: number;
  most: number;
  /** The share of each price that goes to nobody. */
  fee: number;
  /** Things a player may buy in a day, and sell. For their first days the trade rules allow fewer. */
  aDay: number;
  /** Days a thing hangs there. Then nobody sees it but its owner, until they put it up again. */
  hangsDays: number;
  /** What a thing usually goes for is worked out over so many days, once so many different players bought one. */
  usual: { days: number; buyers: number };
  /** From so many times what it usually goes for a buyer is asked twice. */
  dear: number;
  /** A sale the owner of the game is shown: so many times over or under what it is worth, by at least these coins, or so many between the same two in a week. */
  odd: { times: number; coins: number; pair: number };
  /** Where the stalls stand on the rafts, and which way they face, in degrees. */
  tables: readonly { x: number; y: number; z: number; turn: number }[];
  /** Metres from one, within which it can be used. */
  reach: number;
}

/**
 * Raftmarket (`raftmarket.ts`): rafts that tie up at one berth after another.
 * Where they lie follows from the time alone.
 */
export interface RaftmarketRules extends CarrierRules {
  /** The water in its shade, and how far from its middle that reaches, in metres. */
  water: string;
  shade: number;
  /** Seconds it lies at a berth: a day of the game. */
  staySeconds: number;
  /** So many seconds before it casts off, whoever is on it is told. */
  warns: number;
  /** In the order it goes to them, and round again. */
  berths: readonly Berth[];
  swaps: readonly Swap[];
}
