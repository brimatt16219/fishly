import { at } from './maps/quayPlaces.ts';

/**
 * Things to do with somebody else (task 5.59): the late bench, two errands for two friends,
 * a raft for whoever has sat about in company, and two games on the south beach. What needs
 * two says so. What it brings is only to be looked at or slow, comes once to each player,
 * and cannot be traded or sold, so a second window earns nobody anything of value.
 */

export interface Spot {
  x: number;
  z: number;
}

export interface CompanyRules {
  /** The board on the south beach that tells of all of it. */
  board: Spot & { reach: number };
  /** A bench that stands already, at whose middle it is: both seats taken, by night, for so long. */
  bench: Spot & { from: number; to: number; seconds: number; title: string };
  /** So many people sitting or lying within `near` metres of one another for `seconds`, in all. */
  raft: { people: number; near: number; seconds: number; boat: string };
  errands: {
    /** Two friends, one at each post, and nobody moves. */
    rope: {
      name: string;
      words: string;
      ends: readonly [Spot, Spot];
      reach: number;
      seconds: number;
    };
    /** One waves, and a friend at the other end waves back before so many seconds are over. */
    wave: {
      name: string;
      words: string;
      ends: readonly [Spot, Spot];
      reach: number;
      seconds: number;
    };
  };
  /** The ball: kept up between two or more, on the sand round this spot. */
  ball: Spot & {
    radius: number;
    /** How near where it comes down one has to be, and how early or late one may be, in seconds. */
    reach: number;
    early: number;
    late: number;
    /** Seconds in the air: at first, less by `quicker` with each touch, and never less than `least`. */
    flight: number;
    quicker: number;
    least: number;
    /** It is said to the whole beach from so many touches on. */
    told: number;
  };
  /** The castle of sand: so many towers in a row, each up to so high, seen for so long. */
  castle: Spot & {
    reach: number;
    towers: number;
    highest: number;
    seconds: number;
    /** How long one stands before the sea has it, in seconds. */
    stands: number;
  };
}

export const TOGETHER: CompanyRules = {
  board: { ...at.beach(-9.6, -41.4), reach: 2 },
  // On the headland, under the lamp, looking out to sea.
  bench: { ...at.lighthouse(-3.4, 8.6), from: 20, to: 5, seconds: 40, title: 'room-for-two' },
  raft: { people: 4, near: 4, seconds: 60, boat: 'bench-raft' },
  errands: {
    rope: {
      name: 'Both Ends',
      words: 'A rope wants stretching. One friend to a post, and stand still.',
      ends: [at.beach(3.4, -41), at.beach(10.6, -41)],
      reach: 1.8,
      seconds: 10,
    },
    wave: {
      name: 'Wave Back',
      words: 'Wave from the end of the old quay to the end of the boat dock.',
      ends: [at.pier(0, 18.3), at.boatDock(0, 9.3)],
      reach: 3,
      seconds: 8,
    },
  },
  ball: {
    ...at.beach(-14, -45),
    radius: 4,
    reach: 2.2,
    early: 0.5,
    late: 0.4,
    flight: 2.8,
    quicker: 0.04,
    least: 1.7,
    told: 10,
  },
  castle: { ...at.beach(-22.5, -46), reach: 2, towers: 6, highest: 4, seconds: 10, stands: 900 },
};
