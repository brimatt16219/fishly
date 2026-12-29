import type { ReportReason } from './chat.ts';
import type { WhyReason, WordKind } from './word.ts';

/**
 * What the owner's page and the game server say to each other (task 4.14).
 * Only types, and on a path of its own (`@fishly/shared/owner`): the game's
 * page must not hold a word of it, since nobody else may learn that there is
 * such a page.
 */

/** Something the owner has given a player, as their page shows it. */
export interface Given {
  id: string;
  kind: WordKind;
  why: WhyReason;
  said: string;
  at: number;
  until?: number;
  readAt?: number;
  liftedAt?: number;
  coins?: number;
  fish?: number;
  /** For a changed name: the one before. */
  was?: string;
  /** It holds now. */
  holds: boolean;
}

/** A line of chat kept with a report. `them`: the reported player said it. */
export interface ReportLine {
  name: string;
  text: string;
  at: number;
  them: boolean;
}

export interface ReportView {
  id: string;
  kind: 'chat' | 'name' | 'guild' | 'trade' | 'play';
  why: ReportReason;
  at: number;
  /** What was typed, and what others saw after the filter if that was something else. */
  said: string;
  shown?: string;
  lines: ReportLine[];
  /** Who reported it, and how many of their reports before were put away as nothing. */
  by: string;
  /** Nothing for somebody who has deleted their account since. */
  byId?: string;
  byNothing: number;
  /** For a guild, its id; for a trade, its id. */
  about?: string;
  status: 'open' | 'acted' | 'dismissed';
}

/** What the ladder in the design bible comes to next. */
export interface NextStep {
  kind: WordKind;
  hours?: number;
}

/** Everything open about one player, together. */
export interface Case {
  playerId: string;
  name: string;
  /** Different players who reported them. */
  reporters: number;
  reports: ReportView[];
  /** What they were given before that was not undone. */
  before: Given[];
  next: NextStep;
  playing: boolean;
}

/** Somebody the server thinks may be fishing by script. */
export interface Flagged {
  playerId: string;
  name: string;
  state: 'watched' | 'limited';
  since: number;
  until?: number;
  /** The signs, in words. */
  signs: string[];
}

export interface Inbox {
  cases: Case[];
  flagged: Flagged[];
  /** Notes not put away yet. */
  notes: number;
  /** Those who cannot play or write now. */
  held: { playerId: string; name: string; kind: WordKind; until?: number }[];
  /** The address appeals go to, if one is set: it is in what players read. */
  appeals?: string;
}

export interface PlayerFile {
  playerId: string;
  name: string;
  level: number;
  coins: number;
  madeAt: number;
  seenAt: number;
  /** When their account is deleted, if they have asked for it: with it go the reports about them. */
  leavesAt?: number;
  playing: boolean;
  /** The other characters of the same account. What is said of one of them holds for all. */
  others: { playerId: string; name: string; level: number }[];
  guild?: { id: string; name: string; tag: string };
  given: Given[];
  reports: ReportView[];
  /** Reports they made: all, and those put away as nothing. */
  made: { all: number; nothing: number };
  trades: {
    id: string;
    at: number;
    withId: string;
    withName: string;
    gave: string[];
    got: string[];
    gaveWorth: number;
    gotWorth: number;
  }[];
  /** Coins they got for fish, by day, newest first. */
  days: { day: string; coins: number; fish: number }[];
  watch?: { state: string; since: number; until?: number; signs: string[]; fights: string[] };
  next: { rules: NextStep; cheating: NextStep };
  /** An owner's own player: nothing can be done to them here. */
  owner: boolean;
  appeals?: string;
}

/** What taking gains back would take. */
export interface GainsView {
  since: number;
  /** Coins got for fish since then, and how many of them can still be taken. */
  got: number;
  coins: number;
  /** Fish they caught since then and still have. */
  fish: number;
}

export interface NoteView {
  id: string;
  text: string;
  place: string;
  x: number;
  z: number;
  level: number;
  device: string;
  at: number;
  read: boolean;
}

export interface LogView {
  id: number;
  at: number;
  did: string;
  playerId?: string;
  name?: string;
  words: string;
}

/** A name, a number, and where it helps a second one. */
export interface Bar {
  name: string;
  count: number;
  /** Such as a share in words: "4 of 11 lost". */
  words?: string;
}

export interface NumbersView {
  days: number;
  /** Players in all, new ones, and those who played, in these days. */
  players: { all: number; fresh: number; played: number };
  /** Minutes played, by day, oldest first; the day is such as "2026-12-23". */
  minutes: Bar[];
  /** How long visits lasted. */
  visits: Bar[];
  /** Players by level now; and those of them who have not played for three days. */
  levels: Bar[];
  gone: Bar[];
  /** Minutes played at each level, shared by the times it was passed. */
  pace: Bar[];
  /** Where new players are in the guide. */
  guide: Bar[];
  /** Players who have landed on each place, and minutes spent there in these days. */
  places: Bar[];
  /** Fish lost most often in the reel, of those hooked ten times or more. */
  lost: Bar[];
  /** Bites that nobody pressed at in time. */
  missed: { missed: number; struck: number };
  earned: Bar[];
  spent: Bar[];
}

export type OwnerAsk =
  | { ask: 'inbox' }
  | { ask: 'find'; name: string }
  | { ask: 'player'; id: string }
  | { ask: 'gains'; id: string; since: number }
  | { ask: 'notes'; read: boolean }
  | { ask: 'numbers'; days: number }
  | { ask: 'record'; before?: number }
  | { ask: 'sales' }
  | { ask: 'joke' };

export interface OwnerAnswers {
  inbox: Inbox;
  find: { players: { playerId: string; name: string; level: number; seenAt: number }[] };
  player: PlayerFile;
  gains: GainsView;
  notes: { notes: NoteView[]; more: boolean };
  numbers: NumbersView;
  record: { lines: LogView[]; more: boolean };
  sales: SalesView;
  /** The jokes there are, and the one that is on. */
  joke: {
    jokes: { id: string; name: string; line: string; luck: number }[];
    on?: { id: string; until: number };
  };
}

/** A sale at a player's stall, as the owner sees it. Without an id: that account is gone. */
export interface SaleView {
  id: string;
  at: number;
  seller: { playerId?: string; name: string };
  buyer: SaleView['seller'];
  what: string;
  price: number;
  /** What it counts as. */
  worth: number;
  /** Paid far beyond that, or far below it. */
  why: 'dear' | 'cheap';
}

export interface SalesView {
  /** How far back all of this looks, and the sums over it. */
  days: number;
  sales: number;
  coins: number;
  /** Coins gone from the game by them. */
  fee: number;
  odd: SaleView[];
  /** Two who dealt with each other often. `beyond`: coins paid beyond what the things count as. */
  pairs: (Pick<SaleView, 'seller' | 'buyer'> & { sales: number; coins: number; beyond: number })[];
}

/** Something the owner does. Each `id` is made up by the page, so that the same press twice counts once. */
export type OwnerDeed =
  | {
      do: 'give';
      id: string;
      playerId: string;
      kind: 'warning' | 'mute' | 'boards' | 'suspension' | 'ban';
      why: WhyReason;
      said: string;
      /** For a mute and a suspension. */
      hours?: number;
      /** For a ban: the player's name, typed. */
      typed?: string;
      /** The reports this deals with. */
      reports: string[];
    }
  | {
      do: 'gains';
      id: string;
      playerId: string;
      since: number;
      said: string;
      typed: string;
      reports: string[];
    }
  | { do: 'name'; id: string; playerId: string; said: string; reports: string[] }
  | { do: 'lift'; id: string }
  | { do: 'close'; reports: string[] }
  | { do: 'guild'; guildId: string; reports: string[] }
  | { do: 'watch'; playerId: string; state: 'cleared' | 'limited' }
  | { do: 'noted'; noteId: string; read: boolean }
  /** Calls an hour of a joke in every sea (`seaEvents.ts`), or ends the one that is on. */
  | { do: 'joke'; joke: string | undefined };

/**
 * Why the server did nothing.
 * - `again`: sign in again first; nobody has on this browser for a while.
 * - `typed`: the typed name is not the player's. `own`: that is an owner's player.
 * - `gone`: there is no such player, report or word any more, or it was undone already.
 * - `taken`: the old name is somebody else's now. `many`: too much in one hour.
 * - `on`: a joke is on already, and has to end first.
 * - `bad`: the request makes no sense.
 */
export type OwnerProblem = 'again' | 'typed' | 'own' | 'gone' | 'taken' | 'many' | 'on' | 'bad';
