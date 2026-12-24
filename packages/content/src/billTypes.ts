import type { AreaId } from './types.ts';

/**
 * The round of drinks in the Unpaid Bill, the tavern of the dead over Lashings: those
 * who sit there call in turn, and are served in the order they called.
 */

/** One who sits there and calls. */
export interface BillGuest {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  /** Which way they face, in degrees. */
  turn: number;
  /** How they sit, by the version of their model. */
  version: number;
  /** What they call out, at most 32 letters. */
  call: string;
}

export interface BillRules {
  room: string;
  /** Where the tray stands. */
  bar: { x: number; z: number; reach: number };
  guests: readonly BillGuest[];
  /** How near one has to stand to serve somebody. */
  reach: number;
  /** How many call in each serving of a round. */
  servings: readonly number[];
  /** Seconds from one call to the next, and how long one has to serve them all once the last has called. */
  callEvery: number;
  patience: number;
  /** So many wrong glasses, and the landlord takes the tray back. */
  slips: number;
  /** Once served they are quiet, and fish bite sooner at the window: for everybody, for so many seconds. */
  quiet: { area: AreaId; wait: number; seconds: number };
  pay: { coins: number; xp: number };
  /** Minutes between two rounds that are paid. */
  every: number;
  /** What the landlord says as it begins, at a wrong glass, as he takes the tray back, and at the end. */
  says: {
    begins: string;
    slips: readonly string[];
    ends: string;
    late: string;
    done: readonly string[];
  };
}
