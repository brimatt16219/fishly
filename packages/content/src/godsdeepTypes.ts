import type { AreaId, Corner } from './types.ts';

/** One depth on the line: what it is called on the gauge, and whose water it is. */
export interface DepthMark {
  habitat: string;
  /** What the gauge calls it, in a word or two. */
  name: string;
  /** Metres of line, as the gauge has it. */
  metres: number;
}

/** An edge over which a line is let down and not thrown. */
export interface Lip {
  id: string;
  /** The water it is let down into, on the sea's map. */
  outline: readonly Corner[];
  /** The marks that a line reaches from here, by their place in the list: the first and the last. */
  first: number;
  last: number;
}

/**
 * The Godsdeep's own rules (task 5.27, `packages/shared/src/deep.ts`): a line that is let
 * down as deep as one likes, and a light in the dark that answers.
 */
export interface DeepRules {
  area: AreaId;
  /** The town above. What lies below it is an inside of the same place. */
  place: string;
  line: {
    /** From the highest down. */
    marks: readonly DepthMark[];
    lips: readonly Lip[];
    /** How near to the edge one stands, and how far past it the line goes down, in metres. */
    reach: number;
    over: number;
    /** Seconds of holding for each mark that the line runs past. At the end it stays. */
    runs: number;
    /** For each mark below the first of its lip: so much more of a wait, and so much less of the catch at the start. */
    slower: number;
    longer: number;
  };
  /** A small light in the Ink that is not one's own. A line laid beside it is taken sooner. */
  answer: {
    room: string;
    habitat: string;
    /** On the sea's map. */
    spots: readonly { x: number; z: number }[];
    /** Hours of the game that it stays at one spot. */
    stays: number;
    /** How near to it, in metres, and what is left of the wait. */
    within: number;
    wait: number;
  };
}
