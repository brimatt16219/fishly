import type { TradeRules } from '@fishly/content';
import type { BagFish } from './bag.ts';
import { REASONS_FOR_PLAYERS, type ReportReason } from './chat.ts';
import type { FishVariant } from './variants.ts';
import type { FishSize } from './weight.ts';

/**
 * A trade between two players, step by step. The room asks `tradeAfter`
 * before anything moves, and the page asks it to know which buttons to draw.
 * Nothing is moved here: what changes hands, does so in one transaction in
 * the database (`apps/server/src/db/trade.ts`).
 */

/** One thing put into a trade. Only so much of bait and parts; everything else is one of its kind. */
export type TradeThing =
  | { kind: 'fish'; id: string }
  | { kind: 'bobber'; id: string }
  | { kind: 'bait' | 'part'; id: string; count: number };

/** The two sides: 0 is the one who asked. */
export type TradeSide = 0 | 1;
export type TradeStage = 'asked' | 'offering' | 'review' | 'closing';

export interface TradeState {
  stage: TradeStage;
  /** Goes up with every change to either offer. Each press names the one it saw. */
  version: number;
  offers: readonly [readonly TradeThing[], readonly TradeThing[]];
  /** Offering: who pressed Ready. Review: who pressed Trade. */
  agreed: readonly [boolean, boolean];
  /** Real time, in milliseconds, before which Ready or Trade is not taken; and when an ask is gone. */
  notBefore: number;
  lapses: number;
}

export type TradeEvent =
  | { type: 'answer'; yes: boolean }
  /** Puts a thing in, or changes how many of it. */
  | { type: 'put'; thing: TradeThing }
  | { type: 'take'; kind: TradeThing['kind']; id: string }
  | { type: 'agree'; stage: 'offering' | 'review'; version: number }
  /** Takes back Ready, or goes from the review to the offers. */
  | { type: 'back' }
  | { type: 'cancel' };

/** Why the rules turned an event down. The room has more reasons of its own (`TradeProblem`). */
export type TradeStop = 'stage' | 'slots' | 'missing' | 'changed' | 'early' | 'nothing';
export type TradeStep =
  { state: TradeState } | { problem: TradeStop } | { over: 'no' | 'cancelled' };

const NOBODY: readonly [boolean, boolean] = [false, false];
const same = (thing: TradeThing, { kind, id }: { kind: string; id: string }): boolean =>
  thing.kind === kind && thing.id === id;

export function newTrade(now: number, rules: TradeRules): TradeState {
  return {
    stage: 'asked',
    version: 0,
    offers: [[], []],
    agreed: NOBODY,
    notBefore: 0,
    lapses: now + rules.askSeconds * 1000,
  };
}

/**
 * What one press does to a trade. The room asks this first, after it has
 * checked that the thing is there to give; the page asks it to draw the
 * buttons. `now` is real time, handed in.
 */
export function tradeAfter(
  state: TradeState,
  by: TradeSide,
  event: TradeEvent,
  now: number,
  rules: TradeRules,
): TradeStep {
  const { stage, version, offers, agreed } = state;
  // Once both have agreed the server is moving things, and nothing stops it.
  if (stage === 'closing') return { problem: 'stage' };
  if (event.type === 'cancel') return { over: 'cancelled' };
  if (event.type === 'answer') {
    if (stage !== 'asked' || by !== 1) return { problem: 'stage' };
    return event.yes ? { state: { ...state, stage: 'offering' } } : { over: 'no' };
  }
  if (event.type === 'back') {
    if (stage === 'review') {
      const notBefore = now + rules.settleSeconds * 1000;
      return { state: { ...state, stage: 'offering', agreed: NOBODY, notBefore } };
    }
    if (stage !== 'offering') return { problem: 'stage' };
    return { state: { ...state, agreed: withSide(agreed, by, false) } };
  }
  if (event.type === 'agree') {
    if (stage !== event.stage) return { problem: 'stage' };
    if (event.version !== version) return { problem: 'changed' };
    if (now < state.notBefore) return { problem: 'early' };
    // No gifts: something has to go each way.
    if (offers.some((offer) => offer.length === 0)) return { problem: 'nothing' };
    const both = withSide(agreed, by, true);
    if (!both.every(Boolean)) return { state: { ...state, agreed: both } };
    if (stage === 'review') return { state: { ...state, stage: 'closing', agreed: both } };
    const notBefore = now + rules.reviewSeconds * 1000;
    return { state: { ...state, stage: 'review', agreed: NOBODY, notBefore } };
  }
  if (stage !== 'offering') return { problem: 'stage' };
  const offer = offers[by];
  let next: readonly TradeThing[];
  if (event.type === 'take') {
    next = offer.filter((thing) => !same(thing, event));
    if (next.length === offer.length) return { problem: 'missing' };
  } else {
    const { thing } = event;
    const at = offer.findIndex((held) => same(held, thing));
    if (at < 0 && offer.length >= rules.slots) return { problem: 'slots' };
    // In its own slot, so that nothing else on the screen moves.
    next = at < 0 ? [...offer, thing] : offer.map((held, i) => (i === at ? thing : held));
  }
  return {
    state: {
      ...state,
      version: version + 1,
      offers: by === 0 ? [next, offers[1]] : [offers[0], next],
      agreed: NOBODY,
      notBefore: now + rules.settleSeconds * 1000,
    },
  };
}

const withSide = (
  pair: readonly [boolean, boolean],
  side: TradeSide,
  value: boolean,
): [boolean, boolean] => (side === 0 ? [value, pair[1]] : [pair[0], value]);

/** What the review points out, before the last button. */
export type TradeWarning = 'lopsided' | 'same species';

/** What the review tells one of the two, who gives `mine` for `theirs`. */
export function tradeWarnings(
  mine: { worth: number; fish: readonly { fishId: string }[] },
  theirs: { worth: number; fish: readonly { fishId: string }[] },
  rules: TradeRules,
): TradeWarning[] {
  const warnings: TradeWarning[] = [];
  // Only the side that gives more is warned.
  if (mine.worth > theirs.worth * rules.lopsided) warnings.push('lopsided');
  const kinds = new Set(mine.fish.map(({ fishId }) => fishId));
  if (theirs.fish.some(({ fishId }) => kinds.has(fishId))) warnings.push('same species');
  return warnings;
}

/**
 * What bait, parts or a bobber counts as in a trade, in coins: for the window,
 * the limits, the warning and the log. A fish counts as what the fish stall
 * pays for it, before anybody's mastery.
 */
export function thingWorth(
  thing: Exclude<TradeThing, { kind: 'fish' }>,
  lists: {
    bobbers: readonly { id: string; price: number }[];
    baits: readonly { id: string; price: number }[];
    parts: readonly { id: string; worth: number }[];
  },
): number {
  const named = ({ id }: { id: string }): boolean => id === thing.id;
  const one =
    thing.kind === 'part'
      ? lists.parts.find(named)?.worth
      : lists[thing.kind === 'bait' ? 'baits' : 'bobbers'].find(named)?.price;
  // Never nothing by mistake: what counts as nothing slips past every limit.
  if (!one) throw new Error(`Nothing says what the ${thing.kind} ${thing.id} counts as`);
  return thing.kind === 'bobber' ? one : one * thing.count;
}

const DAY = 24 * 60 * 60_000;

/** Whether a fish may be put into a trade. `placed`: it lives in a tank. */
export function mayTradeFish(
  fish: { favourite: boolean; placed: boolean; tradedAt?: number },
  now: number,
  rules: TradeRules,
): 'favourite' | 'placed' | 'fresh' | undefined {
  if (fish.placed) return 'placed';
  if (fish.favourite) return 'favourite';
  if (fish.tradedAt !== undefined && now - fish.tradedAt < rules.keepHours * 60 * 60_000) {
    return 'fresh';
  }
  return undefined;
}

/**
 * Whether a player's trades so far leave room for another today. For the
 * first days, what they give away beyond what they get is counted too.
 */
export function tradesLeft(
  past: { first?: number; today: number; givenToday: number },
  now: number,
  rules: TradeRules,
): { trades: number; worth: number } {
  const fresh = past.first === undefined || now - past.first < rules.fresh.days * DAY;
  return {
    trades: Math.max(0, (fresh ? rules.fresh.trades : rules.aDay) - past.today),
    worth: fresh ? Math.max(0, rules.fresh.worth - past.givenToday) : Number.POSITIVE_INFINITY,
  };
}

export type TradeRequest =
  | { type: 'ask'; playerId: string }
  | { type: 'answer'; yes: boolean }
  | { type: 'put'; thing: TradeThing }
  | { type: 'take'; kind: TradeThing['kind']; id: string }
  | { type: 'agree'; stage: 'offering' | 'review'; version: number }
  | { type: 'back' }
  | { type: 'cancel' }
  /** The last thirty days of trades, and a report of one. */
  | { type: 'past' }
  | { type: 'report'; tradeId: string; reason: ReportReason };

/**
 * Besides what the rules say (`TradeStop`):
 * - `level`, `account`: this player may not trade yet. `theirs`: the other may not, and no more is said.
 * - `far`, `busy`: too far apart; one of them has a fish on, is at the helm, fights a boss or trades already.
 * - `asks`: asked a moment ago, or they take no asks. `day`, `worth`: today's limit.
 * - `unknown`, `favourite`, `placed`, `fresh`, `in use`: that thing is not there, or not to be given.
 * - `owned`, `bag`, `bait box`, `pouch`: the other has one already, or no room for it.
 * - `limited`, `shut`: trading is off for this player, or for everyone.
 */
export type TradeProblem =
  | TradeStop
  | 'level'
  | 'account'
  | 'theirs'
  | 'far'
  | 'busy'
  | 'asks'
  | 'day'
  | 'worth'
  | 'unknown'
  | 'favourite'
  | 'placed'
  | 'fresh'
  | 'in use'
  | 'owned'
  | 'bag'
  | 'bait box'
  | 'pouch'
  | 'limited'
  | 'shut';

export interface TradeSideView {
  fish: BagFish[];
  /** Bobbers, bait and parts, in the order they were put in, with what they count as (`thingWorth`). */
  things: { kind: 'bobber' | 'bait' | 'part'; id: string; count: number; worth: number }[];
  /** All of it together. The page writes "Worth about", because nobody would pay it. */
  worth: number;
  agreed: boolean;
}

export type TradeMessage =
  /** Somebody asks: 'Trade' and 'No thanks'. */
  | { type: 'asked'; name: string; seconds: number }
  /** This player's own ask is with the other, who has this long to answer. */
  | { type: 'waiting'; name: string; seconds: number }
  | {
      type: 'trade';
      stage: TradeStage;
      name: string;
      version: number;
      mine: TradeSideView;
      theirs: TradeSideView;
      /** Milliseconds before the next button wakes. */
      wait: number;
      warnings: TradeWarning[];
      /** What of `theirs` changed since the last message, marked until it is touched. */
      changed: string[];
      /** Something of `theirs` was taken out since then. */
      taken: boolean;
    }
  | { type: 'made'; tradeId: string }
  /** Closed with nothing moved: by either, by walking off, by leaving, by a boss that rises, or because something was gone. */
  | {
      type: 'over';
      why:
        | 'no'
        | 'cancelled'
        | 'far'
        | 'left'
        | 'gone'
        | 'fight'
        | 'failed'
        /** The day's limits, an owner's switch, or a bobber the other has by now. */
        | 'day'
        | 'worth'
        | 'shut'
        | 'owned';
    }
  | { type: 'past'; trades: PastTrade[] }
  | { type: 'reported' }
  | { type: 'refused'; problem: TradeProblem };

/** What one side gave, as the log keeps it. */
export interface Told {
  fish: ({ id: string; fishId: string; grams: number; size: FishSize } & FishVariant)[];
  things: { kind: 'bobber' | 'bait' | 'part'; id: string; count: number }[];
  /** It was a gift of the day to a friend, for nothing back (`daily.ts`). */
  gift?: true;
}

export interface PastTrade {
  id: string;
  /** Milliseconds since 1970. */
  at: number;
  /** Their name today, or nothing for a player who is gone. */
  name?: string;
  gave: Told;
  got: Told;
}

const ROOM_ID = /^[A-Za-z0-9_-]{1,40}$/;
const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
/** More of one bait or part than anybody can hold is no offer. */
const MOST_OF_ONE = 999;

export function readThing(value: unknown): TradeThing | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { kind, id, count } = value as Record<string, unknown>;
  if (typeof id !== 'string') return undefined;
  if (kind === 'fish') return ROW_ID.test(id) ? { kind, id } : undefined;
  if (!CONTENT_ID.test(id)) return undefined;
  if (kind === 'bobber') return { kind, id };
  if (kind !== 'bait' && kind !== 'part') return undefined;
  const whole = Number.isInteger(count) && (count as number) >= 1;
  return whole && (count as number) <= MOST_OF_ONE
    ? { kind, id, count: count as number }
    : undefined;
}

/** A request from a browser, checked, or nothing if it is not one. */
export function readTradeRequest(value: unknown): TradeRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  const { type } = message;
  switch (type) {
    case 'ask': {
      const { playerId } = message;
      return typeof playerId === 'string' && ROOM_ID.test(playerId)
        ? { type, playerId }
        : undefined;
    }
    case 'answer':
      return typeof message.yes === 'boolean' ? { type, yes: message.yes } : undefined;
    case 'put': {
      const thing = readThing(message.thing);
      return thing && { type, thing };
    }
    case 'take': {
      const { kind, id } = message;
      const known = (['fish', 'bobber', 'bait', 'part'] as const).find((one) => one === kind);
      return known && typeof id === 'string' && id.length <= 40
        ? { type, kind: known, id }
        : undefined;
    }
    case 'agree': {
      const { stage, version } = message;
      return (stage === 'offering' || stage === 'review') && Number.isSafeInteger(version)
        ? { type, stage, version: version as number }
        : undefined;
    }
    case 'back':
    case 'cancel':
    case 'past':
      return { type };
    case 'report': {
      const { tradeId } = message;
      const reason = REASONS_FOR_PLAYERS.find((one) => one === message.reason);
      return typeof tradeId === 'string' && ROW_ID.test(tradeId) && reason
        ? { type, tradeId, reason }
        : undefined;
    }
    default:
      return undefined;
  }
}
