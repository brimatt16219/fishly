/**
 * The numbers of two rough tests of milestone 5: three boats on one great
 * thing, and the pull of a whirlpool. They run only on a development server
 * and no player ever sees them. `docs/playtests/tow-and-pull.md` says how to
 * start them; the real things take over the numbers that the owner chooses.
 */

/** What the great thing is about. */
export type BeastMood = 'looks' | 'swims' | 'runs' | 'dives' | 'rests';
/**
 * How the tow is played. In `swing` it tows the boats and they lean out of the
 * way of its bolts. In `haul` they sail against it and keep the line taut.
 */
export type TowWay = 'swing' | 'haul';

export interface TowRules {
  /** Metres from which a line can be thrown at it, and to its line's hook at once. */
  reach: number;
  /** Where lines take hold, in metres from its middle, its nose at +z: tail, left and right wing. */
  hooks: readonly { x: number; z: number }[];
  /** Metres a second in each mood, seconds that lasts, and how sharply it may bend, in radians a metre. */
  moods: Record<BeastMood, { speed: number; seconds: number; bend: number }>;
  /** The moods in the order it goes through them, once somebody has a line on it. */
  round: readonly BeastMood[];
  /** Seconds ahead that the pages are told where it goes. */
  notice: number;
  /** Seconds that the room waits before it judges a moment, for word of it to come in from every page. */
  late: number;
  /** It keeps within so many metres of where it came up. */
  roams: number;
  /** Seconds of work it takes for the first boat, and for each other one. */
  strength: { first: number; more: number };
  /** Seconds after which it has had enough and goes. */
  stays: number;
  /** A line from a hand: how much of it is strained a second, held while it pulls, held otherwise and let run; and the work undone as one parts. */
  hand: { strains: number; eases: number; rests: number; lost: number };
  /** Work a second by a hand that holds, by mood, and what each other hand on the same boat is worth. */
  work: Record<BeastMood, number>;
  more: number;
  /** Seconds from a mood's beginning in which a wrong hand does no harm yet. */
  grace: number;
  swing: {
    /** Metres of line. */
    line: number;
    /** How far off the line the wheel turns the bow, in radians, and how fast it goes there. */
    lean: number;
    leans: number;
    /** What backing adds to the work while it rests. */
    backs: number;
    /** The marks it strikes: radius, seconds of warning, and seconds between two. */
    marks: { radius: number; warning: number; every: number };
    /** What a strike strains the lines of a boat, and seconds its crew needs to get up. */
    struck: number;
    wet: number;
  };
  haul: {
    line: { start: number; least: number; most: number; reeled: number; runs: number };
    /** Metres past its length at which a line is as taut as is good for it, and how hard it pulls then. */
    give: number;
    pull: number;
    /** From here to 1 it is taut enough to tire the thing. */
    taut: number;
    /** How much of a line strained past 1 goes a second, and how much comes back. */
    parts: number;
    mends: number;
    /** Metres a second that one taut line moves the thing. */
    moves: number;
  };
}

/** How hard a whirlpool pulls: three to choose from. */
export type PoolStrength = 'gentle' | 'fair' | 'wild';

export interface PoolRules {
  /** How far each ring reaches, in metres: the water turns; it draws in; there is no way back. */
  curl: number;
  pull: number;
  black: number;
  /** The fastest the water goes round, and in, as shares of the boat's own speed. */
  round: number;
  inward: number;
}

export interface WhirlRules {
  strengths: Record<PoolStrength, PoolRules>;
  /** The fastest any boat goes at the outer ring, and where the water draws in, in metres a second. */
  heavy: number;
  heaviest: number;
  /** There every boat turns at least so quickly, in degrees a second, and gathers way in so many seconds. */
  wheel: number;
  gathers: number;
  /** Metres a second that the whirlpool wanders, and how far from where it first came up. */
  wanders: number;
  roams: number;
  /** Seconds that each stretch of its way lasts, and ahead that the pages are told. */
  stretch: number;
  notice: number;
  /** Metres of water it leaves between its outer ring and a boat that lies still, and a landing. */
  berth: number;
  landing: number;
  /** Metres from its middle from which it is heard, and from which its name blinks. */
  heard: number;
  blinks: number;
  /** After so many seconds with no hand on anything, or no word from its page, it lets a boat go. */
  idle: number;
  silent: number;
  /** Seconds a boat goes round on its way down, how often, and until one is out again. */
  sinks: number;
  turns: number;
  after: number;
  /** How much quicker in it goes for whoever holds on. */
  holdOn: number;
}

export interface PlaytestRules {
  /** Open water with nothing within 500 m. */
  at: { x: number; z: number };
  /** The boats of those who steer themselves, and the one lent to a player who has none out. */
  standIns: readonly string[];
  lends: string;
  tow: TowRules;
  whirl: WhirlRules;
}

export const PLAYTEST: PlaytestRules = {
  at: { x: 0, z: 960 },
  standIns: ['catamaran', 'ketch'],
  lends: 'fishing-boat',
  tow: {
    reach: 34,
    hooks: [
      { x: 0, z: -7 },
      { x: 9, z: -3 },
      { x: -9, z: -3 },
    ],
    moods: {
      looks: { speed: 3, seconds: 3, bend: 0.07 },
      swims: { speed: 7, seconds: 7, bend: 0.022 },
      runs: { speed: 10.5, seconds: 4.5, bend: 0.01 },
      dives: { speed: 5, seconds: 4, bend: 0.03 },
      rests: { speed: 2.4, seconds: 6, bend: 0.02 },
    },
    round: ['swims', 'runs', 'swims', 'dives', 'rests'],
    notice: 3.6,
    late: 0.4,
    roams: 90,
    strength: { first: 100, more: 85 },
    stays: 300,
    hand: { strains: 0.6, eases: 0.1, rests: 0.6, lost: 6 },
    work: { looks: 0.5, swims: 1, runs: 0.4, dives: 0, rests: 1.6 },
    more: 0.5,
    grace: 0.5,
    swing: {
      line: 14,
      lean: 1.05,
      leans: 2.4,
      backs: 0.8,
      marks: { radius: 4.2, warning: 3.2, every: 6 },
      struck: 0.55,
      wet: 2.5,
    },
    haul: {
      line: { start: 20, least: 10, most: 38, reeled: 1.6, runs: 9 },
      give: 5,
      pull: 3,
      taut: 0.35,
      parts: 0.9,
      mends: 0.5,
      moves: 1.3,
    },
  },
  whirl: {
    strengths: {
      gentle: { curl: 58, pull: 38, black: 8, round: 0.4, inward: 0.5 },
      fair: { curl: 60, pull: 39, black: 11, round: 0.5, inward: 0.8 },
      wild: { curl: 64, pull: 42, black: 15, round: 0.65, inward: 0.93 },
    },
    heavy: 7,
    heaviest: 4.5,
    wheel: 80,
    gathers: 1.6,
    wanders: 1.2,
    roams: 45,
    stretch: 5,
    notice: 5,
    berth: 12,
    landing: 60,
    heard: 150,
    blinks: 90,
    idle: 12,
    silent: 2,
    sinks: 4,
    turns: 2.5,
    after: 9,
    holdOn: 0.5,
  },
};
