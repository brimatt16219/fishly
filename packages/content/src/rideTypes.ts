/**
 * Somebody taken along by boat (a step `ride` of a quest), and where people are
 * while a quest is under way. The room decides who is aboard; the figure sits on
 * the deck of whatever boat its player calls, and takes none of its places.
 * How to write one is in `packages/content/README.md`, "Somebody to take along".
 */

/** Something a passenger says on the way. */
export interface RideWord {
  /** How much of the way is behind them, from 0 to 1. */
  at: number;
  line: string;
}

export interface RideTask {
  by: 'ride';
  /** The townsperson who wants to go, by id. */
  person: string;
  /** Where they wait beside a landing for as long as the step lasts, instead of where they live. */
  from: { x: number; y: number; z: number; turn: number };
  /** The water where they get out: the boat only has to lie still there. */
  to: { x: number; z: number; reach: number };
  /** The goal line once they are aboard. */
  aboard: string;
  /** What they say on the way, the first first. */
  says: readonly RideWord[];
  /** What they say when they are sailed too fast. It is only said: nothing hangs on it. */
  fast?: string;
  /** Set where they can get out only while the spirit bell rings, so many seconds in. */
  bell?: number;
  /** What is read there as it ends. */
  reads?: readonly string[];
}

/** Where somebody is for a player who is on a step, whatever else is true of them. */
export interface Standing {
  person: string;
  x: number;
  y: number;
  z: number;
  turn: number;
}
