import type { Quest, QuestStep } from './types.ts';

/**
 * The shapes of the three crews of Lashings, of the Wall Watch of Lee Harbour and of the
 * Second Row of the Sunken Choir, of the Soft Soles of Soundings, of the Kettle Round,
 * the Night Gardeners and the Quiet Survey, of the seller one haggles with in Lashings and of the parrot who comes along. The data is in `places/crews`, the rules are in
 * `packages/shared/src/crews.ts` and `haggle.ts`.
 */

export const CREW_IDS = [
  'bailers',
  'searchers',
  'overdue',
  'wall-watch',
  'second-row',
  'soft-soles',
  'kettle-round',
  'night-gardeners',
  'quiet-survey',
] as const;
export type CrewId = (typeof CREW_IDS)[number];
export type CrewRank = 1 | 2 | 3 | 4 | 5;

/** What a rank gives beside its title, which every rank has. */
export type CrewGift =
  /** Something to wear: a hat of `looks.ts` whose `earn` names the rank. */
  | { is: 'look'; style: string }
  /** The crew's flag, to be flown on any boat of one's own. */
  | { is: 'flag' }
  /** A tool of no power: an emote with something in one's hands. */
  | { is: 'tool'; emote: string }
  | { is: 'boat'; boat: string };

export interface CrewStep {
  /** The title one has from here on. Its id in `TITLES` is `<crew>-<rank>`. */
  title: string;
  /** Trust it is reached with, counted over everything. */
  trust: number;
  gift?: CrewGift;
  /** What the crew says as one gets there. */
  words: string;
}

export interface Crew {
  id: CrewId;
  name: string;
  /** Under the name: what they are for. */
  note: string;
  /** Who speaks for them, by a townsperson's id. */
  captain: string;
  ranks: readonly CrewStep[];
  /** The crews one must have the last rank with before this one asks anything of anybody. */
  after?: readonly CrewId[];
  /** What is said of work until then. */
  shut?: string;
  /** Where their work hangs, besides at whoever speaks for them. */
  board?: { x: number; z: number; reach: number; label: string };
  /** The colours of their flag, and seven rows of seven for what is on it. */
  flag: { field: number; mark: number; rows: readonly string[] };
}

/** What a job asks for before it is ever drawn for somebody. */
export interface CrewNeeds {
  level?: number;
  /** A boat of one's own, for whatever is not on the ring. */
  boat?: true;
  visited?: string;
}

/**
 * One job of one rank. It is a quest of kind `job`, so that all that moves a quest
 * on moves it on, but it ends with its last step, wherever that is, and may come again.
 */
export interface CrewJob {
  quest: Quest;
  crew: CrewId;
  rank: CrewRank;
  trust: 1 | 2 | 3;
  /** What it takes: with the line in the water, which pays by itself, and on one's feet or at the helm. */
  minutes: { fishing: number; away: number };
  needs?: CrewNeeds;
}

/** A job as it is written: once, for all the ranks it suits. */
export interface CrewJobPlan {
  /** Unique in its crew. With the crew and the rank it is the quest's id, which players have saved. */
  id: string;
  ranks: readonly [from: CrewRank, to: CrewRank];
  name: string;
  /** Who asks, by a townsperson's id, and what they say. */
  by: string;
  ask: string;
  steps: (rank: CrewRank) => readonly QuestStep[];
  /** Minutes on one's feet or at the helm. What the fishing takes is worked out. */
  away: number;
  needs?: CrewNeeds;
}

export interface CrewRules {
  crews: readonly Crew[];
  jobs: readonly CrewJob[];
  /** Jobs that lie open with each crew. */
  open: number;
  /** How many a player may have changed for others in a day, with each crew. */
  swaps: number;
  /**
   * The share of what an hour of fishing brings that a job pays: for time with the
   * line in the water, which has paid already, and for time without.
   */
  pays: { fishing: number; away: number };
}

// ---------------------------------------------------------------- haggling

/** Something on the barrow. */
export interface BarrowWare {
  id: string;
  name: string;
  /** What he says of it. Some of it is so. */
  pitch: string;
  /** Pieces of a bait, or of a crafting part (`stock`). */
  gives: { kind: 'bait' | 'stock'; id: string; count: number };
  /** What it is worth, in coins: all he does is some times this. */
  worth: number;
  level?: number;
}

/** What one may say to a price. */
export interface HaggleOffer {
  id: string;
  /** On the button, with the coins for `{n}`. */
  label: string;
  /** What is offered, of the price as it stands. */
  share: number;
  /** How far his price goes towards the offer. */
  gives: number;
  /** What it takes of his patience. */
  hurts: number;
  /** What he says, one of these. */
  answers: readonly string[];
}

export interface HaggleRules {
  /** Whose barrow it is, by a townsperson's id. */
  seller: string;
  place: { x: number; z: number; reach: number; label: string };
  /** Things that lie there at once, each player's own, and for how many hours by the calendar. */
  wares: number;
  hours: number;
  goods: readonly BarrowWare[];
  /** His first price, times the worth: `first` for an empty purse, `full` for one with `purse` times the worth in it. */
  opens: { first: number; full: number; purse: number };
  /** The least he takes, times the worth, from and to. Chance decides it once for each thing. */
  floor: readonly [number, number];
  /** What he can stand, from and to. */
  patience: readonly [number, number];
  /** An offer of this share of his price he takes. */
  near: number;
  offers: readonly HaggleOffer[];
  /** What he calls after somebody who turns to go, once for each thing, and by how much he comes down. */
  leaves: { share: number; calls: readonly string[]; lets: string };
  /** What he says of a purse, the fullest first: with `least` times the worth in it. */
  looks: readonly { least: number; words: string }[];
  offended: readonly string[];
  sold: {
    dear: readonly string[];
    fair: readonly string[];
    steal: readonly string[];
  };
  /** Sold for the least he takes, or this much over it, it is a bargain. */
  bargain: number;
}

// ---------------------------------------------------------------- the parrot

export const PARROT_SUBJECTS = [
  'idle',
  'common',
  'rare',
  'lost',
  'storm',
  'night',
  'home',
] as const;
export type ParrotSubject = (typeof PARROT_SUBJECTS)[number];

/** The Purser, who comes along on a shoulder. */
export interface ParrotRules {
  person: string;
  /** The tale he comes along for, from this step to before that one, and after which he may be asked again. */
  quest: string;
  from: number;
  to: number;
  /** Minutes he stays each time he is asked after that. */
  stays: number;
  /** What hangs at the stall while he is away. */
  sign: { model: string; x: number; y: number; z: number; turn: number };
  /** What he remarks, by what has just happened. */
  says: Readonly<Record<ParrotSubject, readonly string[]>>;
}
