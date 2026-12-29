/*
 * What a rod does in a fight that one can see and hear (task 5.136). Each is one thing on the
 * track, told as data; `packages/shared/src/moments.ts` plays them, in the page and in the room.
 *
 * - `seconds` is always how far it brings a fish in: as far as so many seconds on it would.
 * - `stops` is for how many seconds the fish stands still after it.
 * - All of them ask for a hand on the reel, and all but `falls` and the shove of a wave for the
 *   bar on the fish.
 *
 * A new kind (meteors, traps, whirlpools, strikes) is one more type here, one more part of
 * `moments.ts`, one more picture in the page's `momentMarks.ts` and one in `effects/moments`.
 */

/** A front runs over the track every so many seconds, from the left and from the right in turn. */
export interface WaveMoment {
  kind: 'wave';
  every: number;
  /** Seconds from one end to the other. */
  crosses: number;
  seconds: number;
  /** How far it carries a fish that is off the bar towards it, as a share of the track. */
  carries: number;
}

/** It fills while the fish is held. Full, a press of the second button fires it. */
export interface ChargeMoment {
  kind: 'charge';
  /** Seconds on the fish until it is full. */
  holds: number;
  seconds: number;
  /** Seconds that the fish smoulders, and goes at half its speed. */
  burns: number;
}

/** Things drop on the track near the fish. The bar over one that has landed catches it. */
export interface FallMoment {
  kind: 'falls';
  every: number;
  /** Seconds that it can be seen coming, and that it then lies there. */
  drops: number;
  stays: number;
  seconds: number;
  /** How far from the fish they come down, at the least and at the most. */
  near: number;
  far: number;
}

/** Lamps along the track that light one after another while the fish is held. All of them are a burst. */
export interface LampMoment {
  kind: 'lamps';
  count: number;
  /** Seconds on the fish for each. A slip puts none of them out. */
  each: number;
  seconds: number;
  stops: number;
}

/** So many seconds on the fish without a slip, and something heavy comes down on it. */
export interface SlamMoment {
  kind: 'slam';
  holds: number;
  /** Seconds after one until it begins to rise for the next. */
  rests: number;
  seconds: number;
  stops: number;
}

/** A hand that goes round the fish and, after so many seconds on it, snatches. */
export interface HandMoment {
  kind: 'hand';
  holds: number;
  seconds: number;
  stops: number;
}

export type RodMoment =
  WaveMoment | ChargeMoment | FallMoment | LampMoment | SlamMoment | HandMoment;
export type RodMomentKind = RodMoment['kind'];

/**
 * It fishes for itself, with the `hand` that goes round the bobber. After a fight in which that
 * hand has snatched, it has a fish of the same water in it so often, `most` of them at a time,
 * and gives one with each catch that comes after.
 */
export interface FishingHand {
  chance: number;
  most: number;
  who: string;
  /** So many clean catches in a row call its ship up under the next cast: the rarest of `looks` fish bites. */
  ship: { clean: number; looks: number };
}
