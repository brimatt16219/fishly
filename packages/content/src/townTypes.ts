import type { TownId } from './postTypes.ts';
import type { When } from './talkTypes.ts';
import type { CharacterLook, Place } from './types.ts';

/**
 * The forms of a living town (task 5.115.1): an inn with one's bed, somebody
 * who knows it all, and people who go about their day. The mailbox and the
 * board of jobs are in `postTypes.ts`, and whoever asks for fish in `REQUESTS`.
 */

/** The inn of a town, and the bed in it that is anybody's who sleeps there. */
export interface Inn {
  /** What is saved of a player who sleeps there: the town's own id, or that of a camp. */
  id: string;
  town: TownId;
  name: string;
  /** Who keeps it, by id. */
  person: string;
  bed: Place;
  /** Where whoever slept there begins a visit, on firm ground, and which way they look, in degrees. */
  wakes: { x: number; z: number; facing: number };
  /** What the keeper says to somebody who asks for a bed, and to somebody who has one here. */
  gives: string;
  has: string;
}

/** A line of somebody who knows it all, left out once the player has no more need of it. */
export interface Warning {
  line: string;
  until?: When;
}

/** The one of a town who knows it all: what is dangerous, what is left to do, and what a fish fetches. */
export interface Knower {
  town: TownId;
  person: string;
  /** What is dangerous here and from here, and what one needs: the first always, and the next few that hold. */
  dangers: readonly [Warning, ...Warning[]];
  /** What is said before whatever is left to do here, and when there is nothing. */
  left: { some: string; none: string };
  /** What is said of a price, with `{fish}` for its name and `{coins}` for what a stall gives. */
  price: string;
  /** What is said to somebody with nothing in their bag. */
  empty: string;
}

// ---------------------------------------------------------------- walkers

/** A spot of somebody's way: x and z round the middle of their town, and how high the ground is there if not as at the last. */
export type WalkerSpot = readonly [x: number, z: number, y?: number];

/** What somebody does where they stop. */
export const WALKER_ACTS = [
  'stand',
  'look',
  'sweep',
  'hang',
  'mend',
  'fish',
  'offer',
  'hop',
  'lift',
  'nod',
  'play',
  'sit',
  // Jumps each time the giant of Emberjaw breathes in.
  'breath',
  'ears',
  'pole',
  'light',
] as const;
export type WalkerAct = (typeof WALKER_ACTS)[number];

/** Something in their hands, by the model `walker-<id>`. */
export const WALKER_THINGS = [
  'crate',
  'broom',
  'tray',
  'basket',
  'rod',
  'net',
  'yoke',
  'lead',
  'reeds',
  'ladder',
  'stones',
  'lighter',
  'pole',
  'coil',
] as const;
export type WalkerThing = (typeof WALKER_THINGS)[number];

/** One piece of a round: a walk to somewhere, or a while of doing something there. */
export type WalkerLeg = (
  | { to: WalkerSpot }
  | { act: WalkerAct; seconds: number; turn?: number }
) & { with?: WalkerThing };

/**
 * A part of somebody's day, from an hour until their next one begins. They go
 * `there`, and then their round again and again, for as many whole ones as
 * there is time for, and wait where it begins for the rest. So everybody is
 * where they are by the hour alone, and nothing of it is sent.
 */
export interface WalkerStretch {
  /** The hour it begins. */
  from: number;
  there?: readonly WalkerSpot[];
  /** What they carry on the way there. */
  with?: WalkerThing;
  round?: readonly WalkerLeg[];
  /** What they do while they wait for the next stretch, and which way they face. */
  rests?: { act: WalkerAct; turn?: number; with?: WalkerThing };
  /** They are indoors once they are there, or down at the bottom of something: out of sight. */
  away?: true;
}

/** Somebody who goes about their day and never speaks, or what goes with them. */
export interface Walker {
  id: string;
  town: TownId;
  /** Dressed out of what players wear. */
  look?: CharacterLook;
  /** Times a grown person's size: 0.66 is a child. */
  size?: number;
  /** A model in place of a person, such as a gull, which slides along instead of walking. */
  model?:
    | 'gull'
    | 'walker-leaves'
    | 'walker-snail'
    | 'walker-raft'
    | 'walker-catshark'
    | 'walker-hat';
  /** How fast they go, in metres a second. */
  speed: number;
  /** The parts of their day, by the hour each begins. The last goes on until the first of the next day. */
  day: readonly WalkerStretch[];
  /** Left out where drawing is dear, on low quality. */
  spare?: true;
  /** On the water, where nobody can walk. */
  afloat?: true;
  /** On ice: they slide, with one foot after the other. */
  glides?: true;
}

/** Something that goes where a walker went, or is about to: so many seconds behind, or before with a minus. */
export interface Follower extends Omit<Walker, 'day' | 'speed'> {
  after: string;
  /** Seconds behind, from an hour on. */
  lags: readonly { from: number; seconds: number }[];
  /** Metres ahead of that spot and to its left, so as not to be underfoot. */
  beside: readonly [ahead: number, aside: number];
  /** Goes stiffly with whoever it follows, as on one raft or under one ladder, and so many metres higher. */
  rides?: { up: number; act?: WalkerAct; with?: WalkerThing };
}
