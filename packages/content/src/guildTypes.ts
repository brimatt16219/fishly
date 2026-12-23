import type { Place, RarityId, TimeOfDay } from './types.ts';

/** The shapes of guilds. The lists are in `guilds.ts`. */

export const GUILD_RANKS = ['founder', 'officer', 'member'] as const;
export type GuildRank = (typeof GUILD_RANKS)[number];
export const GUILD_JOINING = ['open', 'request', 'closed'] as const;
export type GuildJoining = (typeof GUILD_JOINING)[number];

/** One size of guild. The first is what it starts with. */
export interface GuildSize {
  /** Members it has room for. */
  places: number;
  /** The best month the guild must have had, in rating, and the coins its members pay between them. */
  rating: number;
  coins: number;
  /** The tanks of the guild's hall that come with it, by their ids in `AQUARIUM`. */
  tanks: readonly string[];
}

/** What the guild clerk sells to members of a guild whose best month reached the mark. */
export interface GuildGear {
  /** The id of the bobber, the rod, the back style or the flag. */
  id: string;
  kind: 'bobber' | 'rod' | 'look' | 'flag';
  name: string;
  description: string;
  rating: number;
  price: number;
}

/** What each member may take once, in a month in which the guild reached the mark. */
export interface GuildGift {
  id: string;
  rating: number;
  bait?: { id: string; count: number };
  /** Of the common relic (task 3.9), which can be neither sold nor traded. */
  relics?: number;
  /** A back style, once ever. After that, the bait. */
  look?: string;
}

/** What a weekly goal counts. */
export type GuildCount =
  | { of: 'fish' }
  | { of: 'rarity'; from: RarityId }
  | { of: 'clean' }
  | { of: 'time'; time: TimeOfDay }
  /** Shiny, Blessed or in a coat. */
  | { of: 'special' }
  /** Giant or Tiny. */
  | { of: 'size' }
  /** Tasks of the weekly pool (task 3.12) finished. */
  | { of: 'tasks' };

export interface GuildGoal {
  id: string;
  name: string;
  /** With {n} for how many. */
  words: string;
  counts: GuildCount;
  /** How many for each member who has played lately. */
  each: number;
}

export const GUILD_BOARDS = ['rating', 'catches', 'rarest', 'heaviest'] as const;
export type GuildBoardId = (typeof GUILD_BOARDS)[number];

/** One of the four statues, and the monthly board it keeps. */
export interface GuildBoard {
  id: GuildBoardId;
  /** The statue's name, and the trophy's. */
  name: string;
  /** What it counts, on the button beside it. */
  words: string;
  place: Place & { y: number; turn: number };
}

export interface GuildRules {
  /** Making one. */
  found: { level: number; coins: number };
  /** The level to join one, and the hours after leaving one by choice before joining the next. */
  joinLevel: number;
  restHours: number;
  name: { shortest: number; longest: number };
  tag: { shortest: number; longest: number };
  /** Days between changes of the name or tag, and before those of a guild that ended are free. */
  renameDays: number;
  keepNameDays: number;
  officers: number;
  /** Members one officer may put out in a day. The founder has no limit. */
  removals: number;
  sizes: readonly GuildSize[];
  /** Fish each member may keep in the guild's hall, while there is room. */
  fishEach: number;
  /** A player's requests and a guild's invitations: waiting at once, and sent in a day. */
  requests: { waiting: number; aDay: number };
  invites: { waiting: number; aDay: number };
  lapseDays: number;
  /** Days the founder's choice of the next one waits, and days away before it passes by itself. */
  handOverDays: number;
  absentDays: number;
  /** Rating, in points. */
  points: {
    task: number;
    fish: Readonly<Partial<Record<RarityId, number>>>;
    boss: number;
    goal: number;
    /** The most one member adds in a week, from everything together. */
    aWeek: number;
  };
  /**
   * The bounty fish: open for `minutes`, once in every `everyHours`. The first
   * opens at midnight UTC on one day and an hour later on the next, so that
   * each hour of the day has its turn.
   */
  bounty: {
    everyHours: number;
    minutes: number;
    /** Days before the same fish comes again. */
    restDays: number;
    fish: readonly { id: string; points: number }[];
  };
  goals: readonly GuildGoal[];
  goal: {
    /** Days back a member counts as playing, and the fewest and the share of them that a goal is sized for. */
    activeDays: number;
    fewest: number;
    share: number;
    /** The share of `each` that a member must have done to take the prize, and the bait in it. */
    part: number;
    bait: { id: string; count: number };
  };
  gear: readonly GuildGear[];
  gifts: readonly GuildGift[];
  /** For gear, gifts and trophies: days in the guild. For gifts and trophies: points of one's own that month. */
  taking: { days: number; points: number };
  /** Titles for the points a player has earned over all months. */
  titles: readonly { id: string; words: string; points: number }[];
  boards: readonly GuildBoard[];
  /** Guilds given a trophy, and the first places of each finish. */
  trophies: readonly { finish: 'gold' | 'silver' | 'bronze' | 'painted'; to: number }[];
  /** How many of its best members the rating board counts. */
  counted: number;
  /** The clerk, among the townsfolk. */
  clerk: string;
  crest: {
    shapes: readonly { id: string; name: string }[];
    symbols: readonly { id: string; name: string }[];
    /** Two different ones make a crest. Add at the end only: a crest is kept by their places. */
    colors: readonly number[];
  };
  /** What a guild says of itself: words to choose from, never typed. */
  words: readonly { id: string; words: string }[];
  mostWords: number;
}
