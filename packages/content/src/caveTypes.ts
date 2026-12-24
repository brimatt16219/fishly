import type { AreaId } from './types.ts';

/** The four colours that a coral of the Borrowed Light lends. */
export const LENT_COLOURS = ['rose', 'gold', 'green', 'blue'] as const;
export type LentColour = (typeof LENT_COLOURS)[number];

/** A coral that lends its light to a bobber. */
export interface LendingCoral {
  id: LentColour;
  /** What its button says, and its colour on the water. */
  label: string;
  color: number;
  /** The water it makes of the pool, for the line of whoever has borrowed it. */
  habitat: string;
  x: number;
  z: number;
  reach: number;
}

/** One piece of the great boat that lies under the islands (Turnturtle, task 5.117.3). */
export interface BoatPiece {
  /** Kept with the player for good. Never change one. */
  id: string;
  /** What it is, in words that follow "the". */
  name: string;
  /** Where one lays a hand on it, and where it is, in the sea's metres. */
  x: number;
  z: number;
  reach: number;
  /** Its model, which goes from the cave once its player has freed it. */
  model: string;
  at: { x: number; y: number; z: number; turn: number };
  /** What is said to whoever pulls too soon. */
  held: string;
  /** What is read as it comes free. */
  lines: readonly string[];
  /** What it brings, once. */
  pay: { coins: number; xp: number };
}

/** A hook in the Cuttings that a lamp may be left on, or a corner the rope is made fast in. */
export interface CuttingSpot {
  id: string;
  x: number;
  z: number;
}

/** The caves under the old islands (`caves.ts`), each with a rule of its own. */
export interface CaveRules {
  area: AreaId;
  /** What each door says as it hands the rod back, with `{rod}` for its name. */
  doors: readonly { door: string; takes: string }[];
  pieces: readonly BoatPiece[];
  /** Lanternquay: how many fish on a first rod it takes to tire the root. */
  first: { habitat: string; piece: string; tugs: number };
  /** Coral Steps: the corals, and seconds a loan lasts. Its piece comes free by a fish in each colour. */
  lent: { habitat: string; piece: string; lasts: number; corals: readonly LendingCoral[] };
  /** Mistmere Fen: the maze. Its lamps burn until dawn, and the rope is made fast in its darkest corners. */
  cuttings: {
    room: string;
    habitat: string;
    piece: string;
    hooks: readonly CuttingSpot[];
    knots: readonly CuttingSpot[];
    reach: number;
    /** What the wait is multiplied by with no lamp burning, and with all of them. */
    wait: { dark: number; lit: number };
  };
  /** Emberjaw Caldera: two pools by the hour of the day, in hours, which are real minutes. */
  springs: {
    piece: string;
    /** The first is full from hour 0 on, then the second, and so on by turns. */
    waters: readonly [string, string];
    every: number;
    /** How long he takes to shift, and how long before it the iron groans. */
    turns: number;
    warns: number;
    /** How high they stand. */
    level: { low: number; high: number };
    /** What is said of a cast into the pool that has sunk, and to whoever had a line in it. */
    sunk: string;
    drained: string;
    /** The chain on the rudder iron, and seconds of hauling for one alone. */
    chain: { x: number; z: number; reach: number; seconds: number };
  };
}
