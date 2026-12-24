import type { AreaId } from './types.ts';

/** A plumage. Looks only, and earned: by fish brought up, or by species of the bird's own page. */
export interface BirdLook {
  /** Saved with the player. Never change one. */
  id: string;
  name: string;
  /** Which version of the bird's models it is (`tools/models/plummet.py`). */
  variant: number;
  earn?: { fish: number } | { page: number };
}

/**
 * The plummet, a diving bird: the seventh way to catch fish, and the one that is
 * aimed. Hold, and it flies out; let go over a fish one sees, and it drops; press
 * once as the water shines, and it comes up with it. A page may know all of this.
 */
export interface BirdRules {
  /** The key thing that makes a player its keeper. */
  id: string;
  /** What it may be called. Nobody types a name. */
  names: readonly string[];
  looks: readonly BirdLook[];
  /** How far from its keeper it drops, in metres, and how many metres a second it flies while the button is held: out, and back again. */
  reach: { least: number; most: number; speed: number };
  /** Seconds from letting go to the splash. */
  fall: number;
  /** How near a fish it has to come down, in metres. */
  strike: number;
  /** How long the water shines, in seconds. A press then calls it up with its fish. */
  shines: number;
  /** How often it dives before it has had enough, and seconds until it feels like one more. */
  dives: number;
  rests: number;
  /** The heaviest kind of fish it can carry, in kilograms, going by the most its species weighs. */
  carries: number;
  /** The share of a catch's XP, as of a trap's. */
  xp: number;
  /** The page of what no hook takes, and which of its waters each area's is. */
  only: { area: AreaId; waters: Readonly<Partial<Record<AreaId, string>>> };
  /** Where it sits before it is anybody's, and the errand that ends that, from the step it comes along on. */
  tale: { quest: string; from: number; perch: { x: number; y: number; z: number; turn: number } };
}

/** How it does under water, and how often its own fish come by. Server only. */
export interface BirdOdds {
  /** Seconds it is under before the water shines. */
  under: { least: number; most: number };
  /** Seconds longer that the room waits for a press, for the way it has to come. */
  late: number;
  /** A school lets itself be dived into so often, and then has seen enough. */
  bears: number;
  /** What is within so many metres of a splash that hit nothing goes, in fright. */
  frightens: number;
  /** Skimmers: seconds until the next comes by a player, and by one with a bird that is ready; how long it stays, and how many come at once. */
  skims: {
    every: { least: number; most: number };
    ready: { least: number; most: number };
    lasts: { least: number; most: number };
    alone: number;
    several: number;
    off: { least: number; most: number };
  };
}
