import type { PoolRules, WhirlRules } from './playtest.ts';
import type { AreaId } from './types.ts';

/** The two songs of the Sunken Choir, by turns. Each fills some of its halls and empties others. */
export const SONGS = ['low', 'high'] as const;
export type Song = (typeof SONGS)[number];

/** The four voices, from the highest: as many strokes stand over a voice's pool. */
export const VOICES = ['treble', 'alto', 'tenor', 'bass'] as const;
export type Voice = (typeof VOICES)[number];

/** Water that is there for one song and gone for the other. */
export interface SongPool {
  /** The room it is in, and its name in the room's shape file. */
  room: string;
  pool: string;
  habitat: string;
  /** The song that fills it. */
  song: Song;
  /** Whose it is, in the Nave. */
  voice?: Voice;
  /** Its place in the sea, how high it stands when full, and the floor under it. */
  outline: readonly (readonly [number, number])[];
  y: number;
  floor: number;
  /** Firm ground beside it, on either side: whoever still stands in it is lifted to the nearest. */
  lifts: readonly { x: number; z: number }[];
}

/** A fish that settles: every so many seconds on the bar with a hand at the reel give it a piece more of bar. */
export interface CalmRules {
  every: number;
  /** How much of the whole bar is in a piece, and the most pieces there can be. */
  piece: number;
  most: number;
}

export interface ChoirRules {
  area: AreaId;
  place: string;
  whirl: {
    rules: WhirlRules;
    pool: PoolRules;
    /** Where each has its home in the sea, and what its water is told by. */
    homes: readonly { id: string; x: number; z: number }[];
    /** What they keep off. */
    landings: readonly { x: number; z: number }[];
    /** The room keeps them only while a boat is so near the Spire. */
    near: number;
    /** The gear one needs to go on below, by its grade against depth. */
    grade: number;
    /** Where whoever has it comes down, and which way they look, in radians. */
    lands: readonly { x: number; z: number }[];
    facing: number;
    words: { down: string; without: string; first: string };
  };
  song: {
    /** Hours of the game from one song to the next. */
    every: number;
    /** Hours that the water takes, and after which whoever is still in it is lifted out. */
    changes: number;
    lifts: number;
    pools: readonly SongPool[];
    /** Hours that one voice is the loudest, and the share of the usual wait in its pool. */
    loud: { every: number; wait: number };
    words: { dry: string; drained: string; lifted: string };
  };
  /**
   * The dark lamps of the Streets, in the order in which their tale comes to them: each is
   * lit by one step of it, and the reason is the step before. For whoever has told it to
   * its end, fish in the water of the Streets bite after this share of the usual wait.
   */
  quarters: {
    /**
     * In a quarter whose lamp a player has lit, and that no draught has put out, the fish
     * settle by and by while that player has them on the bar (`packages/shared/src/reel.ts`).
     */
    calms: CalmRules;
    quest: string;
    room: string;
    habitat: string;
    lamps: readonly { id: string; x: number; y: number; z: number; where: string }[];
    wait: number;
    /**
     * What puts one of them out again, once its player has lit it (`packages/shared/src/draught.ts`):
     * seconds until it first blows for whoever comes, and after a lamp was lit; how near one
     * stands to light it; the minutes of earning that it pays, once a day and after that; and
     * what the light does to the fish within so many metres, for so many seconds.
     */
    draught: {
      first: number;
      every: number;
      reach: number;
      pays: { first: number; again: number };
      warm: { within: number; lasts: number; wait: number };
      words: { out: string; lit: string };
    };
  };
  /** The cradles of the Dry Dock, for boats that have come down lately. */
  cradles: readonly { x: number; z: number; turn: number }[];
  /** Hulls that lie there as long as nobody's does. */
  wrecks: readonly string[];
  /** At the bottom of the pool under the rose, for whoever has finished the tale. */
  chain: { x: number; z: number; quest: string; steps: number };
}
