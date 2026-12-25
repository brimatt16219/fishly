import type { Weather } from './types.ts';

/** A spot on a place in the sea, in metres from its middle. */
export interface ComfortSpot {
  /** The place's id on the chart. */
  place: string;
  x: number;
  z: number;
}

/** A star that comes down on a night of falling stars, for everybody who gets there (task 5.60). */
export interface StarRules {
  weather: Weather;
  /** Where one may lie. */
  spots: readonly ComfortSpot[];
  reach: number;
  /** Game hours after dusk at which it comes down. It is gone at dawn. */
  after: number;
  /** What a player breaks off, by its id among the parts. */
  part: string;
  /** Pieces that one player may have in one day of the real calendar. */
  daily: number;
  /** Real minutes between two pieces of one player: one to a night, whatever sea they are in. */
  restMinutes: number;
  /** With this piece, counted over all time, comes an ornament for the aquarium. */
  gift: { at: number; decor: string };
}

/** Something washed up on a beach. Which one it is changes the picture and the words, never the worth. */
export interface ShoreFindKind {
  id: string;
  /** Which version of the model `washed-find`. */
  variant: number;
  /** Said as it is picked up. */
  says: string;
}

/** Three things a day on shores one knows. They wait until they are taken. */
export interface ShoreRules {
  /** How many lie there at most. Those left over from another day count. */
  each: number;
  reach: number;
  spots: readonly ComfortSpot[];
  kinds: readonly ShoreFindKind[];
}

/** Three small fish of one kind, thrown in, call a shoal of theirs for everybody. */
export interface BucketRules {
  fish: number;
  /** The heaviest that counts as small, in grams. */
  mostGrams: number;
  rarities: readonly string[];
  /** Seconds that a shoal stays, and that a player waits before calling the next. */
  lasts: number;
  rests: number;
  /** How far it reaches, and how far from the player it may be called, in metres. */
  radius: number;
  far: number;
  /** What the wait for a bite is multiplied by in it. */
  wait: number;
  /** How much of its kind there is in it, as about a sea mark. */
  times: number;
  lift: number;
}

/** What counts towards the goal that all seas share, a week each in turn. */
export type SeaGoalKind = 'any' | 'clean' | 'night' | 'rain' | 'rare';

export interface SeaGoal {
  kind: SeaGoalKind;
  name: string;
  /** What to do, in words. */
  goal: string;
  /** How many of them for each player who helped the week before. */
  each: number;
}

/** One goal for every sea there is: whoever helped is thanked, and then it is a good day everywhere. */
export interface EverySeaRules {
  goals: readonly SeaGoal[];
  /** The least that is ever asked, as this many times `each`. */
  leastHelpers: number;
  /** Hours for which stars fall every night, once it is reached. */
  goodHours: number;
  thanks: { bait: { id: string; count: number }; parts: Readonly<Record<string, number>> };
}

export interface ComfortRules {
  star: StarRules;
  shore: ShoreRules;
  bucket: BucketRules;
  everySea: EverySeaRules;
  /** Where the day's heaviest is chalked up. */
  heaviest: { x: number; z: number; reach: number };
}
