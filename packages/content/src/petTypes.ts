import type { GearGives } from './gearTypes.ts';
import type { AreaId, Earn, TimeOfDay } from './types.ts';

/** Where an animal waits before it is anybody's, in metres on the sea's map. `turn` is in degrees. */
export interface PetSpot {
  x: number;
  z: number;
  turn: number;
}

/**
 * What an animal wants of somebody before it lets them near, once:
 * - `still`: that they stand still beside it for so many seconds.
 * - `back`: the same with their back to it.
 * - `sits`: that they sit down with it.
 * - `emote`: that they do this one before it.
 * - `boat`: that they lie beside it in a boat that is not under way.
 * - `leads`: that they come after it, from one spot to the next.
 * - `tale`: nothing. It is met in a quest, and moves aboard once that is done (`posthaste.ts`).
 */
export type PetAsks =
  | { by: 'still' | 'back'; seconds: number }
  | { by: 'sits' }
  | { by: 'emote'; emote: string }
  | { by: 'boat' }
  | { by: 'leads' }
  | { by: 'tale'; quest: string };

/** What a kind of animal eats: a fish out of the bag, or one piece of bait. */
export interface PetFood {
  /** Such as "a small fish from Lanternquay". */
  words: string;
  /** Any fish of this area of at most so many grams. */
  fish?: { area: AreaId; most: number };
  bait?: readonly string[];
}

/** An animal that is won by kindness, and lives aboard its player's boat. */
export interface PetKind {
  /** Saved with players. Never change one. Its models are `pet-<id>` and `pet-<id>-head`. */
  id: string;
  /** What it is, such as "Quay Cat". */
  name: string;
  /** A line about it, for the window. */
  tells: string;
  /** Where to look for one, for whoever has not met it. */
  clue: string;
  meets: {
    /** With `leads` the way it goes. Else one spot, or one for each time of day in their order. */
    spots: readonly PetSpot[];
    /** The hours it is there. Always, without. */
    time?: readonly TimeOfDay[];
    /** How near a player has to come, in metres. */
    reach: number;
    asks: PetAsks;
    /** What is said as a player comes near one that has not taken to them, and once it has. */
    shy: string;
    met: string;
  };
  eats: PetFood;
  /** Visits with something to eat until it comes along. */
  visits: number;
  /** What is said the day it does. */
  won: string;
  /** Its one small power, at the first level and at the last. What lies between grows evenly. */
  gives: { first: GearGives; last: GearGives };
}

/** Something for an animal's head. Looks only. */
export interface PetHat {
  /** Saved with players. Never change one. Its model is `pet-hat-<id>`. */
  id: string;
  name: string;
  earn?: Earn;
}

export interface PetRules {
  kinds: readonly PetKind[];
  hats: readonly PetHat[];
  /** Real hours after a meal until the next one counts, before it is anybody's and after. */
  restHours: number;
  /** What it has to have grown by for each level, the first of them 0. */
  levels: readonly number[];
  /** What it grows by for a fish landed beside it, and for a meal. */
  grows: { fish: number; meal: number };
  /** The longest name one may be given, in letters. */
  longestName: number;
  /** How near one has to be to stroke one, by where the two players stand, in metres. */
  strokeReach: number;
}

/** Where the head of an animal sits on its body, however that holds itself, and its hat on the head, in metres. */
export interface PetJoints {
  sits: readonly [number, number, number];
  steps: readonly [number, number, number];
  lies: readonly [number, number, number];
  hat: readonly [number, number, number];
  /** How large a hat it takes. */
  size: number;
}
