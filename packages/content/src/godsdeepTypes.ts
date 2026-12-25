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

/** What the later rooms below do: the Draught, and the Dormitory (`godsdeepRooms.ts`). */
export interface LedgeRules {
  draught: {
    room: string;
    habitat: string;
    /** The quest that tucks it in, and the step from which it lies still. */
    calm: { quest: string; step: number };
    /** The loose corner on the sea's map, that lets the draught in again. */
    corner: { x: number; z: number; reach: number };
    /** While it blows: what is left of the wait, the luck, and how much of the catch is gone at the start. */
    wait: number;
    luck: number;
    longer: number;
  };
  row: {
    room: string;
    /** The middle of the room on the sea's map. */
    x: number;
    /** How long they snore, and how long they do not, in seconds. */
    snores: number;
    hushes: number;
    /** For so long into the hush nobody is heard, and after it only whoever goes farther than this, in metres. */
    grace: number;
    slack: number;
    /** So far from the middle, toward either door, nobody listens any more. */
    ends: number;
    back: { x: number; z: number; facing: number };
  };
}
