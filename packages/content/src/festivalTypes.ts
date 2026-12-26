import type { MarketWare } from './marketTypes.ts';
import type { AreaId, Corner, Placement } from './types.ts';

/** A day of the real calendar, the same every year. */
export interface YearDay {
  month: number;
  day: number;
}

/** Something that comes with the so-and-so-many-th day on which a player helped, over all years. */
export interface FestivalStep {
  day: number;
  kind: 'decor' | 'look' | 'bobber';
  id: string;
}

/** What everybody in a sea builds together, again and again while a festival lasts. */
export interface TogetherRules {
  name: string;
  /** What to do, in a line. */
  goal: string;
  x: number;
  z: number;
  reach: number;
  /** The model that grows, a version for each stage: the first is the bare spot, the last is done. */
  model: string;
  stages: number;
  /** Loads it takes: so many, and so many more for each player beyond the first, up to a most. */
  needs: { least: number; each: number; most: number };
  /** A fish landed in the festival's waters brings one load. A player carries no more than this. */
  carries: number;
  /** Seconds that a finished one stands before the next begins. */
  stands: number;
  /** For whoever had a hand in one, once a day. */
  thanks: { bait: { id: string; count: number } };
  steps: readonly FestivalStep[];
}

/** One of its fish, and the waters of home it bites in. */
export interface FestivalFish {
  fish: string;
  habitats: readonly string[];
}

/**
 * A festival: everything about one, as data. It runs by its dates alone, every year
 * again, and while it lasts it is laid over the town (task 5.53).
 */
export interface Festival {
  id: string;
  name: string;
  /** Said as it begins, and over its page. */
  line: string;
  /** Its first and its last day. It may run over the new year. */
  from: YearDay;
  to: YearDay;
  /** What is told to whoever comes in the days before. */
  soon: { days: number; line: string };
  /** What stands in the town only while it lasts. */
  dress: readonly Placement[];
  /** What of it is in the way of somebody walking, as lines from corner to corner. */
  walls: readonly (readonly Corner[])[];
  area: AreaId;
  fish: readonly FestivalFish[];
  stall: {
    name: string;
    /** Its keeper, and what they say. */
    keeper: string;
    says: readonly string[];
    x: number;
    z: number;
    reach: number;
    wares: readonly MarketWare[];
  };
  together: TogetherRules;
}
