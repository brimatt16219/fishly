import type { MarketWare } from './marketTypes.ts';
import type { AreaId, Corner, Placement, Season } from './types.ts';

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
  /** What a landed fish brings up for it, the button that gives it, and what is said to empty hands. */
  load: string;
  give: string;
  empty: string;
  /** Said to all who had no hand in one, as it is done. */
  done: string;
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

/** Doors in one piece of furniture: one for each day so far, in any order, until the next year. */
export interface DoorsDeed {
  kind: 'doors';
  name: string;
  goal: string;
  /** Where it stands, looking to +z, and the model of a door that is open. */
  x: number;
  y: number;
  z: number;
  reach: number;
  model: string;
  /** Each with its middle on the front of it, and what is behind it. */
  doors: readonly {
    id: string;
    at: { x: number; y: number; z: number };
    says: string;
    bait: { id: string; count: number };
  }[];
}

/** Doors that knock back: whoever answers with as many knocks has one opened to them, once a day each. */
export interface KnocksDeed {
  kind: 'knocks';
  name: string;
  goal: string;
  reach: number;
  /** How often one knocks back, at least and at most. */
  least: number;
  most: number;
  doors: readonly { id: string; where: string; x: number; z: number; says: string }[];
  bait: { id: string; count: number };
}

/** One thing that goes from seat to seat, in their order, once a day: the last of them brings the thanks. */
export interface PassDeed {
  kind: 'pass';
  name: string;
  goal: string;
  reach: number;
  /** The button at the first of them and at the others, and the model of what is passed. */
  take: string;
  give: string;
  model: string;
  seats: readonly { id: string; who: string; x: number; z: number; says: string }[];
  bait: { id: string; count: number };
}

/** What there is to do at one festival and at no other. */
export type FestivalDeed = DoorsDeed | KnocksDeed | PassDeed;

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
  /** Said as it ends. */
  over: string;
  /** Where the middle of it is, as in "Day 3 of 16, on the south beach", and how one comes there. */
  where: string;
  go: string;
  /** The season whose leaves or snow are in the air at home while it lasts: a look alone. Without it, the game's own. */
  air?: Season;
  /** The file its models are in, fetched only while it is on. */
  pack: string;
  /** What stands in the town only while it lasts. */
  dress: readonly Placement[];
  /** What of it is in the way of somebody walking, as lines from corner to corner. */
  walls: readonly (readonly Corner[])[];
  area: AreaId;
  fish: readonly FestivalFish[];
  stall: {
    name: string;
    /** Where it stands, for whoever is not there. */
    at: string;
    /** Its keeper, and what they say. */
    keeper: string;
    says: readonly string[];
    x: number;
    z: number;
    reach: number;
    wares: readonly MarketWare[];
  };
  together: TogetherRules;
  deed?: FestivalDeed;
}
