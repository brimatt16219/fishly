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
  /** What it is, if not a dumpling. The rule is the same. */
  of?: 'crumb';
}

/** Things that come down on the bar itself: whoever has it under one as it lands loses some of the catch. */
export interface DodgeMoment {
  kind: 'dodge';
  every: number;
  /** Seconds that it can be seen coming, over the spot where it will land. */
  drops: number;
  /** What a hit costs: so many seconds on the fish. */
  seconds: number;
  /** How far from the fish they land, at the least and at the most. */
  near: number;
  far: number;
  of: 'conker';
}

/** Once so much of the catch is done the fish hears nothing any more: it stands still for as long as it is held. */
export interface TiptoeMoment {
  kind: 'tiptoe';
  from: number;
}

/**
 * A second fish on the same track, with a meter of its own that fills while the bar is over it.
 * Full, it is in the pocket, and comes up with the first if that is landed. Where it swims says
 * nothing about what it is: it is the same dance on every cast, round the first fish.
 */
export interface PairMoment {
  kind: 'pair';
  /** How much of the time that the first fish takes the second one does. */
  share: number;
  /** How far it strays from the first, as a share of the track. */
  strays: number;
}

/** So many seconds on the fish, and a grapnel flies out over the water and hauls it in. */
export interface GrapnelMoment {
  kind: 'grapnel';
  holds: number;
  seconds: number;
  stops: number;
}

/**
 * A tune: notes run towards the fish, and a press of the second button as one is there, with the
 * bar on the fish, pulls it in and makes it sleepier. After `sleeps` of them it is asleep, and
 * stands still for as long as it is held. A note that is missed costs nothing.
 */
export interface TuneMoment {
  kind: 'tune';
  /** Seconds from one beat to the next, the beats of one round, and those among them that have a note, from 0. */
  beat: number;
  round: number;
  notes: readonly number[];
  /** Seconds to each side of a note that still count. */
  window: number;
  seconds: number;
  sleeps: number;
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

/**
 * Each press and each release of the reel itself, with the bar on the fish, brings it a little
 * nearer. No more than one in `apart` seconds counts, so that a quick finger or a machine gets
 * no further with it than whoever steers with an even hand.
 */
export interface TapMoment {
  kind: 'taps';
  apart: number;
  seconds: number;
  /** With so many of them the fish is wrung out, and stands still for a moment. */
  round: number;
  stops: number;
}

/** Curtains that are drawn over the fish the longer it is held. Closed, it is night in there, and it stands still. */
export interface DrapeMoment {
  kind: 'drapes';
  holds: number;
  seconds: number;
  stops: number;
}

/**
 * A whirlpool. After so many seconds on the fish it opens where the bar is, and for as long as it
 * `turns` the fish is drawn to the eye of it, however it means to swim, up to `pulls` of the track
 * from its way. With the bar on the fish as it closes it has gone down with it: `seconds`.
 */
export interface WhirlMoment {
  kind: 'whirl';
  holds: number;
  turns: number;
  seconds: number;
  pulls: number;
}

/**
 * Small fish out of the bag, shot at the big one. The room loads up to `most` before each fight.
 * After `aims` seconds on the fish a press of the second button fires the next of them. It is gone.
 */
export interface ShotMoment {
  kind: 'shots';
  aims: number;
  most: number;
  seconds: number;
  stops: number;
}

export type RodMoment =
  | WaveMoment
  | ChargeMoment
  | FallMoment
  | LampMoment
  | SlamMoment
  | HandMoment
  | DodgeMoment
  | TiptoeMoment
  | PairMoment
  | GrapnelMoment
  | TuneMoment
  | TapMoment
  | DrapeMoment
  | WhirlMoment
  | ShotMoment;
export type RodMomentKind = RodMoment['kind'];
/**
 * What others are shown of a rod besides: what comes up under a cast, what it dreams of, the drink
 * that came with a catch, a copy of a neighbour's fish, and two halves of a pair side by side.
 */
export type RodSight =
  RodMomentKind | 'ship' | 'dream' | 'drink' | 'copy' | 'half' | 'gift' | 'find';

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
