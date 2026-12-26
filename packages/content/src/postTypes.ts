import type { SomeFish } from './talkTypes.ts';
import type { AreaId, Place, RarityId, TimeOfDay } from './types.ts';

/** The forms of what every large town has: a mailbox, and a board of jobs (tasks 5.107 and 5.118.1). */

/** A thing one uses, where it stands and which way it faces, in metres in the sea and degrees. */
export interface PostSpot extends Place {
  y: number;
  turn: number;
}

export const TOWN_IDS = [
  'lanternquay',
  'coral-steps',
  'mistmere-fen',
  'emberjaw-caldera',
  'frostspire-reach',
  'lashings',
  'swelter',
  'stormcrown-isles',
  'sunken-choir',
  'godsdeep',
  'old-daylight',
  'the-dangles',
] as const;
/** A large town, by the id of its place in the sea. Saved with players' jobs: never change one. */
export type TownId = (typeof TOWN_IDS)[number];

export interface Town {
  id: TownId;
  /** Its page of the book, whose fish it asks for. */
  area: AreaId;
  mailbox: PostSpot;
  board: PostSpot;
  /** What a line on its board says over the jobs. */
  says: string;
  /**
   * What an hour of fishing brings there to somebody whom the place was made
   * for, before any mastery (`pnpm places`). Its jobs are paid by it.
   */
  hour: { coins: number; xp: number };
}

/**
 * What the room sees a player do that is no fish on the line and no word to
 * anybody: as the Tide Table counts it, and a few things of the towns.
 */
export const JOB_DEEDS = [
  'trapped',
  'hauled',
  'crate',
  'chest',
  'part',
  'made',
  'netted',
  'lulled',
  'lampsLit',
  'home',
  'cup',
  'wave',
  'fork',
  'song',
] as const;
export type JobDeed = (typeof JOB_DEEDS)[number];

/** What a job asks for. A list is what the day draws one of. */
export type JobAsk =
  /** Fish landed: in one of these waters, or of one of these kinds, or anywhere in the area. */
  | {
      by: 'catch';
      area: AreaId;
      count: number;
      waters?: readonly string[];
      fish?: readonly string[];
      rarity?: RarityId;
      time?: readonly TimeOfDay[];
      clean?: true;
    }
  /** Fish out of the bag, handed over at any board. */
  | { by: 'bring'; fish: readonly string[]; count: number }
  /** A fish of one's own in the bag, looked at at any board and kept. */
  | { by: 'show'; wants: SomeFish }
  /** A parcel for the board of another town. */
  | { by: 'carry' }
  /** Something for somebody in the same town: it is theirs as soon as one talks to them. */
  | { by: 'meet'; people: readonly string[] }
  | { by: 'deed'; deed: JobDeed; count: number }
  /** An emote beside somebody, or a while of standing still by them. */
  | { by: 'emote'; emote: string; person: string }
  | { by: 'still'; seconds: number; person: string };

/** What a job wants of whoever takes it, besides what its fish and its places say by themselves. */
export type JobNeed =
  | 'boat'
  | 'trap'
  | 'net'
  | 'moth-net'
  | 'warm'
  | 'heatproof'
  | 'oilskins'
  /** To go below in: any suit, one of brass, or the one for the Godsdeep. */
  | 'suit'
  | 'brass'
  | 'pressure';

export interface JobTag {
  /** Saved with players. Never change one. */
  id: string;
  /** What is to be done. `{x}` is what the day drew, and `{n}` how many. */
  words: string;
  /** What is scribbled under it, and by whom. */
  note: string;
  who: string;
  ask: JobAsk;
  /**
   * About how long it takes, in minutes, for what it pays. `pnpm jobs` says how
   * long it takes a stand-in player. Left out for a parcel, which goes by the way.
   */
  minutes: number;
  needs?: readonly JobNeed[];
  /** From this level on. */
  level?: number;
}

/** A small thing somebody asks of a player they know. `person` is who asks, by id. */
export interface Favour extends JobTag {
  person: string;
  /** What they say once it is done. */
  thanks: string;
}

export interface JobRules {
  /** From this level on there are jobs, and favours. */
  level: number;
  /** How many hang on a board, how many of them anybody can do who stands before it, and how many one may have in hand. */
  hang: number;
  plain: number;
  hands: number;
  /**
   * What a job pays, as a share of what fishing would have brought in its
   * minutes: `beside` for one that is fishing too, whose fish one sells besides,
   * and `instead` for one that keeps one from it.
   */
  pays: { beside: number; instead: number };
  /** What there is to a parcel besides the way, in minutes, and how fast a boat of the middling sort goes, in metres a second. */
  parcel: { minutes: number; speed: number };
  /** Favours: so many a day, so many that wait, and so many people one has to know first. */
  favours: { aDay: number; wait: number; known: number };
  tags: Readonly<Record<TownId, readonly JobTag[]>>;
  asked: readonly Favour[];
}

// ---------------------------------------------------------------- letters

/** Something that comes with a letter. */
export type Present =
  | { give: 'coins'; coins: number }
  | { give: 'bait'; id: string; count: number }
  | { give: 'part'; id: string; count: number }
  /** A thing that is owned once. Whoever has it already keeps the one they have. */
  | { give: 'bobber' | 'look'; id: string }
  | { give: 'decor'; id: string }
  | {
      give: 'fish';
      id: string;
      grams: number;
      size: 'tiny' | 'normal' | 'giant';
      shiny?: true;
      blessed?: true;
      coat?: string;
    };

export interface LetterText {
  title: string;
  /** Its paragraphs. */
  lines: readonly string[];
  presents: readonly Present[];
}

/** What is in a parcel of the round, and what the post keeper has written on the slip. */
export interface RoundThing {
  id: string;
  what: string;
  note: string;
}

/** The parcel round: every week some parcels lie in the mailboxes of the large towns. */
export interface RoundRules {
  level: number;
  /** How many lie ready in a week, and how many of them one player takes: as many as they carry. */
  lie: number;
  hands: number;
  /** Paid for its way: how many times what the two towns bring in the time that the way takes. */
  pays: number;
  things: readonly RoundThing[];
}

export interface PostRules {
  /** The longest title and paragraph, how many paragraphs, and how many presents. */
  most: { title: number; line: number; lines: number; presents: number };
  /** The one every new player finds. */
  welcome: LetterText;
}
