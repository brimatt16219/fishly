import type { CrewId } from './crewTypes.ts';
import type { AreaId, RarityId, Season, TimeOfDay, Weather } from './types.ts';

/**
 * How people notice things: lines with a condition, and what a player may
 * answer. How to write them is in `packages/content/README.md`, "Writing for
 * people". The page picks among them by what it knows already, and nothing is
 * decided by it (`packages/shared/src/says.ts`).
 */

/** A fish, by as much of it as matters. Everything named must fit one and the same fish. */
export interface SomeFish {
  /** A species, by its id. */
  fish?: string;
  /** This rarity, or a rarer one. */
  rarity?: RarityId;
  /** From the page of this area. */
  area?: AreaId;
  /** Shiny, Blessed, in a coat (one of them by its id, or any), or any of the three. */
  special?: 'shiny' | 'blessed' | 'coat' | 'any';
  coat?: string;
}

/** What of a player's own is counted, for a line with a number in it. */
export const NUMBERS = ['landed', 'lost', 'kinds', 'places', 'quests', 'level', 'rods'] as const;
export type NumberOf = (typeof NUMBERS)[number];

/** What comes with a letter, as a postman could tell from outside. */
export type Sent = 'coins' | 'bait' | 'fish' | 'thing' | 'words';

/** When a line is said. Everything named must hold at once. */
export interface When {
  time?: readonly TimeOfDay[];
  weather?: readonly Weather[];
  season?: readonly Season[];
  /** The rod in hand, and the bobber on the line, by id. */
  rod?: string;
  bobber?: string;
  /** What they hold up at this moment, for everybody to see. */
  holding?: SomeFish;
  /** What is in their bag. */
  carrying?: SomeFish;
  /** Something they own: a boat, a rod, a bobber or a charm, by id. */
  owns?: string;
  /** So much of an area's page is in their book: 0.5 is half of it. */
  page?: { area: AreaId; share: number };
  /** Quests finished, anybody's. With `days`, so many of the game's days ago at least. */
  done?: string | readonly string[];
  days?: number;
  /** A quest of anybody's that is under way. */
  doing?: string;
  /** Somewhere they have been: an island, or a hidden place they have found. */
  been?: string;
  /** A number of theirs, from `least` to `most`. The line may have `{n}` for it. */
  number?: { of: NumberOf; least: number; most?: number };
  /** A hunt near here, under way or only just over; a certain one, or any. */
  hunt?: 'here' | 'over';
  which?: string;
  /** Whether something waits for them in the mailbox. */
  post?: 'waits' | 'none';
  /** What came with the last letter they opened: `words` if nothing did. */
  sent?: Sent;
  /** The first time they talk, or the first after a week or more. */
  met?: 'first' | 'long';
  /** A rank they have with one of the crews of Lashings, or a higher one. */
  rank?: { crew: CrewId; least: number };
  /** A fish that travels, by its species: the line may have `{where}` it is today, and `{next}` for tomorrow. */
  traveller?: string;
  /** A friend of theirs stands by. */
  friend?: true;
}

/** Something a player may answer, and what is said to that. Never more than words. */
export interface Reply {
  /** On the button. */
  say: string;
  answer: string;
}

/** Something a person says when the time is right for it. */
export interface Say {
  when: When;
  /** In the bubble over their head, in place of their greeting. */
  greet?: string;
  /** First in their talk. */
  line?: string;
  /** Two or three answers, under the line. */
  replies?: readonly Reply[];
  /** Called after whoever walks off without one. */
  off?: string;
}

/**
 * How somebody holds themselves. Without one they stand and look at whoever comes.
 *
 * - `sits`, `leans`: their model does, and they look up as anybody does.
 * - `works`: their eyes are on what they have in hand, and go back to it when nobody is near.
 * - `away`: their back is to whoever comes, who gets a look over the shoulder.
 */
export const POSES = ['sits', 'leans', 'works', 'away'] as const;
export type Pose = (typeof POSES)[number];
