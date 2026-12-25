/**
 * Trials at the reel (task 5.118.2): a step `trial` of a quest. Somebody pulls a fish of
 * paper along the reel, always the same way, and it is brought in under one rule. The room
 * judges it by playing the presses again, as it does with any fish (`stepReel`).
 */

/**
 * The one rule of a trial.
 *
 * - handsOff: no press at all in the first so many `seconds`. One, and it is over.
 * - half: with the middle of the bar farther right than `most` the fish counts as off it.
 * - blind: the bar shows for so many `seconds` and is gone for as many. Only the page keeps
 *   to this: whoever writes a page of their own to see it has fooled nobody but themselves.
 * - hammer: one falls `every` so many seconds. A line held then loses `costs` of the catch.
 * - gentle: the catch fills only while the bar is slower than `speed` track lengths a second.
 * - ends: the bar may touch neither end. Shown as plates on a tray. Once, and it is over.
 * - still: every other `seconds` it drums, and a bar that strays by more than `within` from
 *   where it was as that began counts as off the fish.
 * - gusts: every so many seconds one blows for `lasts` seconds. It carries a bar that is let
 *   go off to the left at `speed` track lengths a second, and, once a
 *   gust, `costs` of the catch. One that is held leans on it, and stands.
 */
export type TrialRule =
  | { by: 'handsOff'; seconds: number }
  | { by: 'half'; most: number }
  | { by: 'blind'; seconds: number }
  | { by: 'hammer'; every: number; window: number; costs: number }
  | { by: 'gentle'; speed: number }
  | { by: 'ends'; plates: number }
  | { by: 'still'; seconds: number; within: number }
  | { by: 'gusts'; every: number; lasts: number; speed: number; costs: number };

/** Where the paper fish goes next, from 0 to 1 along the track, how long it takes, and how long it stays there. */
export type PaperMove = readonly [to: number, seconds: number, stays?: number];

export interface Trial {
  rule: TrialRule;
  /** Seconds on the fish, all together, that bring it in. */
  lands: number;
  /** Its way from the middle of the track. At its end it begins again. */
  path: readonly PaperMove[];
  /**
   * The rod it is held with, by its id, which must be in the player's hand: an exam. What the
   * altar, charms and bait do for it does not count. Left out, whoever holds it lends the same to all.
   */
  rod?: string;
}

/** The task of a step: beside somebody, who tells the rule, and has a word for each way it may end. */
export interface TrialTask extends Trial {
  by: 'trial';
  person: string;
  /** The rule, in their words. */
  says: readonly string[];
  /** Said as it is brought in. */
  lines: readonly string[];
  /** Said when the rule was broken, or the fish lost. */
  lost: string;
}
