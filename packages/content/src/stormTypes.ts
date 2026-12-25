import type { AreaId, Corner } from './types.ts';

/** What somebody can do about the storm of the Stormcrown Isles, as quests count it. */
export const STORM_DEEDS = ['toll', 'wave', 'glass', 'struck', 'fork'] as const;
export type StormDeed = (typeof STORM_DEEDS)[number];

/** One of the basins that the seventh wave fills. */
export interface Basin {
  id: string;
  x: number;
  z: number;
  /** The height of its water. */
  y: number;
  outline: readonly Corner[];
  /** On a step that the wave gets to only on a day when it storms over the whole sea. */
  high: boolean;
}

/**
 * The seventh wave and the lightning of the Stormcrown Isles (`storm.ts`). All
 * of it follows from the hour of the day and the weather of the sea, which the
 * room and every page know, so nothing is sent (`packages/shared/src/storm.ts`).
 * Times are hours of the game's day, which are real minutes.
 */
export interface StormRules {
  place: string;
  area: AreaId;
  clock: {
    /** From one seventh wave to the next. A whole number of them make a day. */
    every: number;
    /** Waves in a set: the last of them is the great one. */
    count: number;
    /** How long what it has brought stays in the basins. */
    holds: number;
    /** How far through a set the lightning strikes, from 0 to 1, and how long the pool on the Kiln Isle is awake after it. */
    strikes: number;
    wakes: number;
  };
  basins: readonly Basin[];
  /** How many basins of each seventh wave hold something better. */
  brights: number;
  /** Ground that the great wave comes over: on any day, and on one of storm besides. Whoever stands there without `gear` is washed `to` the stairs of the harbour. */
  reaches: readonly {
    outline: readonly Corner[];
    high: boolean /** How high it stands. */;
    y: number;
  }[];
  gear: string;
  to: readonly { x: number; z: number }[];
  /** The bell on the wall, and how many seconds before or after the seventh a ring still counts. */
  bell: { x: number; y: number; z: number; reach: number; within: number };
  /** Seconds after each seventh for which the door under the breakwater stands dry. */
  dry: number;
  /** The glass trees that lightning goes to, one after another, and how near is near. */
  trees: readonly { x: number; y: number; z: number }[];
  near: number;
  /** Where a splinter of new glass comes down, one for each strike, and how near one has to be. */
  splinters: readonly { x: number; y: number; z: number }[];
  reach: number;
  /** The still water in the middle, where the storm never comes. */
  eye: { x: number; z: number; radius: number };
  /** The great points of the crown. */
  points: readonly { x: number; z: number; turn: number; variant: number }[];
}
