import type { ShadowOdds, ShadowRules } from './farTypes.ts';
import type { AreaId, Corner, Span } from './types.ts';

/** What happens at Frostspire Reach and nowhere else (`frost.ts`). Metres are the sea's, hours those of the day. */

/** A stretch of the day. */
export interface Hours {
  from: number;
  to: number;
}

export interface FrostRules {
  /** The place, and the area its waters are in. */
  place: string;
  area: AreaId;

  /** The frozen lake: one rubs the snow off it, sees what is under it, and saws where one likes. */
  lake: {
    habitat: string;
    outline: readonly Corner[];
    /** Its middle, which its shadows keep to. */
    x: number;
    z: number;
    radius: number;
    /** How high the ice lies. */
    y: number;
    /** What lies snowed over is kept in squares of this many metres. */
    cell: number;
    /** A sleeve clears this far round whoever rubs. */
    rubs: number;
    /** Seconds until snow lies on a cleared square again, and in a whiteout. */
    clear: number;
    whiteClear: number;
    /** Nobody rubs or saws within these: a boat, a goal, and what lies in the middle. */
    avoid: readonly { x: number; z: number; radius: number }[];
  };

  /** A hole in it. */
  hole: {
    /** Metres before the player that it is sawn at, seconds that takes, and how near another may be. */
    ahead: number;
    seconds: number;
    apart: number;
    /** How wide it is. */
    radius: number;
    /** How many fish come out of it before it skins over, and seconds it stays open with no line in it. */
    fish: number;
    idle: number;
    /** From how far a line goes into it, and how far aside of the way its caster looks, in degrees. */
    reach: number;
    half: number;
    /** What is said to whoever casts where there is none. */
    none: string;
  };
  /** What swims under the ice. */
  shadows: ShadowRules;

  /** The lantern in the titan's hand. */
  lantern: {
    /** Where one stands to light it, and where it hangs. */
    x: number;
    z: number;
    reach: number;
    hangs: { x: number; y: number; z: number };
    /** Drops of oil that fill it for one player, for each one more, and at most. A fish is a drop. */
    fills: { least: number; each: number; most: number };
    /** Seconds it burns. */
    burns: number;
    /** What the wait for a bite is multiplied by all over the Reach meanwhile. */
    wait: number;
    /** The pool that turns into another water while it burns. */
    pool: string;
    becomes: string;
  };

  /** The pool that the sky has run into, for the page to draw. */
  sky: { outline: readonly Corner[]; y: number };

  /** Snow that comes down the Arm, always at the same hours. */
  slide: {
    hours: readonly number[];
    /** Hours of warning before it, and that it goes on for. */
    warns: number;
    lasts: number;
    /** Where it comes down, and the foot of it. */
    chute: readonly Corner[];
    foot: { x: number; z: number; reach: number };
    /** Hours after it in which one may look through what it brought. */
    lies: number;
  };

  /** A blizzard, always at the same hours. */
  whiteouts: readonly Hours[];
  /** A hatch that opens only in one, and the one thing sold out of it. */
  hatch: { x: number; z: number; reach: number; bobber: string; price: number };
}

/** The half of it that a page is not told. */
export interface FrostOdds {
  shadows: ShadowOdds;
  /** Seconds between one time that a hole draws a shadow to it and the next, and from how far. */
  draws: { every: number; within: number };
  /** What lies at the foot of the slide: how often each, against the others. */
  finds: readonly {
    share: number;
    words: string;
    coins: Span;
    bait?: { id: string; count: number };
    part?: string;
  }[];
}
