import type { AreaId, Earn } from './types.ts';

/**
 * The shapes of what players do with each other: emotes and seats, friends
 * and trading. The lists are in `social.ts`.
 */

/** Something a character does, picked from the emote tray. How it moves is code; this is its name and length. */
export interface Emote {
  /** Sent to others and never changed. */
  id: string;
  /** Under its picture. */
  name: string;
  /** Seconds it lasts. Moving ends it sooner. 0 for one that lasts until they move. */
  seconds: number;
  /** The rod goes out of their hand, for anything done with both. */
  handsFree?: boolean;
  /** What has to be earned before it is in the tray, and what is then in their right hand: a model, `prop-<id>`. */
  earn?: Earn;
  holds?: string;
  /** Sitting or lying: it lasts until they move, and stands on a page of its own in the tray. */
  rests?: true;
  /** Not in the tray: they do it only where there is something it is for. */
  apart?: true;
}

/** A way to hold a fish up for others to see. */
export interface FishPose {
  id: string;
  name: string;
  /** Only for a fish of at least so many grams. */
  least?: number;
}

/** Where players may sit. */
export interface SeatRules {
  /** How near a seat a player must stand, in metres. On getting up they stand where they stood. */
  reach: number;
  /** Seats on a model that stands in the world, from its own middle. They face the way it does. */
  models: Readonly<Record<string, readonly { x: number; y: number; z: number }[]>>;
  /** Seats of no model: the edges of docks, legs over the water. `turn` is in degrees. */
  edges: readonly { id: string; area: AreaId; x: number; y: number; z: number; turn: number }[];
}

export interface FriendRules {
  /** The most friends a player has. */
  most: number;
  /** Asks waiting for one player, sent by one player and not answered, and sent in a day. */
  waiting: number;
  sent: number;
  aDay: number;
  /** Days before an unanswered ask is gone, and before asking the same player again after a no. */
  lapseDays: number;
  restDays: number;
  /** Seconds between two moves to a friend. */
  moveSeconds: number;
  /**
   * The link that brings friends: days it works, how many may come by one, and how often in
   * an hour a player may open links, and make or take back their own.
   */
  link: { days: number; most: number; tries: number };
  /** New players are sent elsewhere once this many are in a room: the rest is for friends. */
  strangers: number;
  /** Showing a catch: seconds it is held up, and seconds before the next. */
  show: { seconds: number; rest: number };
  /** Emotes in a stretch of seconds, before the room stops passing them on. */
  emotes: { most: number; seconds: number };
}

/** Whom one player may trade with, when and how much. */
export interface TradeRules {
  level: number;
  /** Days since the account was made. */
  accountDays: number;
  /** Metres apart two players may be to begin, and how far apart ends it. */
  reach: number;
  farthest: number;
  /** Things on each side. A pile of one bait or one part is one thing. */
  slots: number;
  /** Seconds before an ask is gone; before asking the same player again, and that after a no. */
  askSeconds: number;
  againSeconds: number;
  restSeconds: number;
  /** Seconds after any change before Ready may be pressed, and in the review before Trade may. */
  settleSeconds: number;
  reviewSeconds: number;
  /** Trades a player makes in a day. */
  aDay: number;
  /** Hours before a fish just traded may be traded on. */
  keepHours: number;
  /** A player's first days of trading: trades a day, and coins' worth given away in a day. */
  fresh: { days: number; trades: number; worth: number };
  /** One side worth this many times the other is pointed out. */
  lopsided: number;
}

/** All of it together. */
export interface SocialRules {
  /** The emote tray, in its order. */
  emotes: readonly Emote[];
  /** The first is the usual one. */
  fishPoses: readonly FishPose[];
  seats: SeatRules;
  friends: FriendRules;
  trading: TradeRules;
}
