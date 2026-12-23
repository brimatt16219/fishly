import type { AreaId, Corner } from './types.ts';

/** One water that a cup goes through on its way down, and how it leaves it. */
export interface CupLeg {
  /** What the water is called in what players read. */
  name: string;
  /** How high its water lies. */
  y: number;
  /** The way the cup drifts, in the sea's metres. */
  path: readonly Corner[];
  /** Seconds from the end of it to the start of the next: over an edge, or under the stone. */
  leaves: number;
  /** It is out of sight meanwhile. */
  hidden?: true;
}

export interface CupCourse {
  id: string;
  /** What the button at the spring says. */
  label: string;
  /** The quest that opens it. */
  quest?: string;
  legs: readonly CupLeg[];
}

/**
 * The cups that the people of Coral Steps float down their stream (`cups.ts`).
 * A cup is its player's own, though everybody sees it: whoever casts beside it
 * fishes in its wake, which has fish that are nowhere else and quick to bite.
 */
export interface CupRules {
  /** Where one is set on the water. */
  start: { x: number; z: number; reach: number };
  courses: readonly CupCourse[];
  /** Metres a second it drifts. */
  speed: number;
  /** How near to it a cast must land, in metres, and what water that is. */
  within: number;
  area: AreaId;
  habitat: string;
  /** What the wait for a bite is multiplied by there. */
  wait: number;
  /** The title for landing a fish on every water of one course. */
  title: string;
}
