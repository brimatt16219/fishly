import type { AreaId, Earn } from './types.ts';

/**
 * The Bellows, inside the sleeping giant's chest. He breathes by the hour of the
 * day, so page and room reckon it alike (`packages/shared/src/bellows.ts`): as
 * he breathes in, the lava sinks and uncovers ledges to walk; before he breathes
 * out a deep sound warns, and then it rises, and the great fish come with it.
 * Lengths of time are in hours of the day, which are real minutes.
 */
export interface BreathRules {
  /** Its id among the hidden places, whose button is the door behind the forge. */
  hidden: string;
  /** What opens that door, the first time, and what it says to everybody else. */
  needs: Earn;
  locked: string;
  /** Where a player comes in and is set back to, and the door they go out by, in the sea's metres. */
  entrance: { x: number; z: number; facing: number };
  door: { x: number; z: number; reach: number };
  /** Where they are put when they come out. */
  out: { x: number; z: number };
  /** What somebody reads who was on a ledge as the lava came. */
  blown: string;
  /** One breath: from the hour `first` on, every so many hours, he begins to breathe in. */
  every: number;
  first: number;
  /** How long the lava takes to sink; when it begins to rise again, counted from the same moment; and how long that takes. */
  sinks: number;
  rises: number;
  climbs: number;
  /** How long before it rises the deep sound warns. */
  warns: number;
  /** How high the lava stands, breathed in and breathed out. */
  level: { low: number; high: number };
  /** The way of the map that is there while it is low. */
  way: string;
  area: AreaId;
  /** Its waters on the map: what each is with the lava low, and high. */
  turns: readonly { habitat: string; low: string; high: string }[];
}
