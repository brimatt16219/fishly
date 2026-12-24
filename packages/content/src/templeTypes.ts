import type { AreaId } from './types.ts';

/** The five kinds of rain, in the order of their doors, from the left. */
export const RAIN_IDS = ['drizzle', 'downpour', 'steam', 'dew', 'dry'] as const;
export type RainId = (typeof RAIN_IDS)[number];

/** A spot of the temple, on the sea's map. */
export interface TempleSpot {
  x: number;
  z: number;
}

/** One kind of rain, and what comes of letting it back in. */
export interface Rain {
  /** Saved with the player. Never change one. */
  id: RainId;
  /** What the wheel calls it. */
  name: string;
  /** The room it is shut up in. */
  room: string;
  /** What is read as it opens: what happens, and the sign over its door, which is a word and not a weather. */
  reads: readonly [what: string, sign: string];
  /** The water under the temple while the wheel stands at it. */
  habitat: string;
  /** Once, for each player. */
  prize: { coins: number; xp: number };
}

/**
 * The Asking, the temple of Swelter from inside (task 5.66.3): five rooms with a
 * trick each. The room draws every answer for each player by who they are, so
 * that it is no use to anybody else. The rules are in `packages/shared/src/temple.ts`.
 */
export interface TempleRules {
  /** The place in the sea it is on, and whose page its fish are. */
  place: string;
  area: AreaId;
  rains: readonly Rain[];
  /** How near one has to stand to use a thing. */
  reach: number;
  /**
   * Some floor stones ring as drops hit them. Whoever walks on those that do not, from
   * the first row to the last, is over. One that rings has one start again.
   */
  drizzle: {
    columns: number;
    rows: number;
    /** From the middle of one stone to the next, and how far from its middle a foot is surely on it. */
    size: number;
    heart: number;
    /** The middle of the first stone on the left, in the row nearest the door. */
    first: TempleSpot;
    /** Where whoever rang is set down. */
    back: TempleSpot & { facing: number };
    /** Past this, towards the back of the room, one is over. */
    over: number;
  };
  /** The room fills, step by step, and what is carved on its walls comes by. */
  downpour: { chain: TempleSpot; stones: readonly TempleSpot[]; marks: number };
  /** Each vent steams the plate on either side of it. Steam from two is too thick to read. */
  steam: {
    vents: readonly TempleSpot[];
    plates: readonly TempleSpot[];
    dials: readonly TempleSpot[];
  };
  /** Threads that hang one from another: tilting one takes the one below it along. */
  dew: { pegs: readonly TempleSpot[]; hook: TempleSpot };
  /** Nothing happens. */
  dry: TempleSpot & { reach: number; seconds: number };
  /** The pictures that the downpour and the steam speak in. */
  figures: readonly string[];
  /** Turned by whoever has let all five back in: which of them falls into the cave below, for them alone. */
  wheel: TempleSpot & { reach: number };
  /** The room with its water in it. */
  cave: string;
  /** The green shoot of the Dry Yard, which grows a leaf for each rain and for each of these quests. */
  shoot: TempleSpot & { y: number; quests: readonly string[] };
}
