import type { StallRules, TradeRules } from '@fishly/content';
import type { BagFish } from './bag.ts';
import { readThing, type TradeThing } from './trade.ts';

/**
 * Players' own stalls on Raftmarket: what a page asks and hears, and the sums of a
 * sale. The room decides, and moves a thing and its coins in one transaction
 * (`apps/server/src/db/stalls.ts`).
 */

export type StallRequest =
  /** Who sells what, for the window. */
  | { type: 'look' }
  /** Puts a thing on one's own stall, all of it for one price. */
  | { type: 'put'; thing: TradeThing; price: number }
  /** Takes it back. From anywhere, also with every stall shut. */
  | { type: 'take'; id: string }
  /** `price` is what the page showed: if it is another by now, nothing is bought. */
  | { type: 'buy'; id: string; price: number }
  /** The page has said what was sold. Until then the room says it again to the player's next page. */
  | { type: 'heard' };

/**
 * Why not:
 * - `level`, `account`, `limited`, `shut`: this player may not trade, or nobody may now.
 * - `away`: not at the stalls. `trading`: in the middle of a trade.
 * - `day`, `worth`: today's limit. `theirs`: the seller's own, of which no more is said.
 * - `unknown`, `favourite`, `placed`, `fresh`, `in use`: that thing is not theirs to give.
 * - `full`: no room on the stall. `price`: not a price.
 * - `gone`: sold or taken back a moment ago. `changed`: it has another price now. `own`: their own.
 * - `coins`, `owned`, `bag`, `bait box`, `pouch`: the coins or the room for it are not there.
 */
export type StallProblem =
  | 'level'
  | 'account'
  | 'limited'
  | 'shut'
  | 'away'
  | 'trading'
  | 'day'
  | 'worth'
  | 'theirs'
  | 'unknown'
  | 'favourite'
  | 'placed'
  | 'fresh'
  | 'in use'
  | 'full'
  | 'price'
  | 'gone'
  | 'changed'
  | 'own'
  | 'coins'
  | 'owned'
  | 'bag'
  | 'bait box'
  | 'pouch';

/** A thing on a stall. */
export interface StallGood {
  id: string;
  kind: TradeThing['kind'];
  /** What it is in the game data. */
  contentId: string;
  count: number;
  /** For all of it together. */
  price: number;
  /** What all of it usually goes for: what others paid lately, or what a shop or a fish stall says. */
  usual: number;
  /** The fish itself, as in a bag. */
  fish?: BagFish;
  /** Milliseconds since 1970 when it was put up. */
  at: number;
  /** It has hung so long that nobody but its owner sees it. */
  old?: true;
}

export interface StallView {
  /** The name of whose it is. */
  name: string;
  goods: StallGood[];
}

/** A sale the seller is told of. */
export interface StallSold {
  /** Who bought it, or nothing for somebody who is gone. */
  name?: string;
  kind: TradeThing['kind'];
  contentId: string;
  count: number;
  price: number;
  /** Of that, what is theirs. */
  got: number;
  /** Milliseconds since 1970. */
  at: number;
}

export type StallMessage =
  | {
      type: 'stalls';
      stalls: StallView[];
      /** Which stall stands at each table on the rafts now, by its place in `stalls`, and -1 for an empty one. */
      tables: number[];
      mine: StallGood[];
      /** What they sold last, the newest first. */
      lately: StallSold[];
      /** What the kinds of things have gone for lately, times what they are worth, by `kind:id`. */
      rates: Record<string, number>;
      /** Why this player can neither buy nor put anything up now. */
      why?: StallProblem;
    }
  | { type: 'put'; id: string }
  | { type: 'taken'; id: string }
  | { type: 'bought'; name: string; good: StallGood }
  /** While they were away, or a moment ago. */
  | { type: 'sold'; sales: StallSold[]; coins: number }
  | { type: 'refused'; problem: StallProblem };

const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const isPrice = (price: number, rules: Pick<StallRules, 'least' | 'most'>): boolean =>
  Number.isSafeInteger(price) && price >= rules.least && price <= rules.most;

/** A request from a browser, checked, or nothing if it is not one. */
export function readStallRequest(value: unknown): StallRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, id, price, thing } = value as Record<string, unknown>;
  const isId = typeof id === 'string' && ROW_ID.test(id);
  const isNumber = Number.isSafeInteger(price) && (price as number) > 0;
  switch (type) {
    case 'look':
    case 'heard':
      return { type };
    case 'take':
      return isId ? { type, id } : undefined;
    case 'buy':
      return isId && isNumber ? { type, id, price: price as number } : undefined;
    case 'put': {
      const read = readThing(thing);
      return read && isNumber ? { type, thing: read, price: price as number } : undefined;
    }
    default:
      return undefined;
  }
}

/** What of a price goes to nobody: a tenth, and a whole coin at least. */
export const stallFee = (price: number, rules: Pick<StallRules, 'fee'>): number =>
  Math.ceil(price * rules.fee);

/** What a thing usually goes for, by what it is worth and what others paid for its kind lately. */
export const usualPrice = (worth: number, rate: number | undefined): number =>
  Math.max(1, Math.round(worth * (rate ?? 1)));

/** So far over the usual price that a buyer is asked a second time. */
export const isDear = (
  { price, usual }: Pick<StallGood, 'price' | 'usual'>,
  rules: Pick<StallRules, 'dear'>,
): boolean => price >= usual * rules.dear;

/** What one side of a sale gives away: a buyer who pays more than a thing is worth, a seller who asks less. */
export const givenAway = (
  { price, worth }: { price: number; worth: number },
  as: 'buyer' | 'seller',
): number => Math.max(0, as === 'buyer' ? price - worth : worth - price);

/** Why the owner of the game is shown a sale, if it is one to look at. */
export function oddSale(
  { price, worth }: { price: number; worth: number },
  { odd }: Pick<StallRules, 'odd'>,
): 'dear' | 'cheap' | undefined {
  if (price >= worth * odd.times && price - worth >= odd.coins) return 'dear';
  if (price * odd.times <= worth && worth - price >= odd.coins) return 'cheap';
  return undefined;
}

/** What a player bought and sold, and gave away by it, in the last day; and when they first traded or sold. */
export interface DealsPast {
  first?: number;
  bought: number;
  sold: number;
  /** In coins, trades counted in: what they gave beyond what they got. */
  givenToday: number;
}

/** What that leaves for today. */
export function dealsLeft(
  past: DealsPast,
  now: number,
  rules: StallRules,
  trading: TradeRules,
): { buys: number; sales: number; worth: number } {
  const isFresh = past.first === undefined || now - past.first < trading.fresh.days * 86_400_000;
  const most = isFresh ? trading.fresh.trades : rules.aDay;
  return {
    buys: Math.max(0, most - past.bought),
    sales: Math.max(0, most - past.sold),
    worth: isFresh ? Math.max(0, trading.fresh.worth - past.givenToday) : Number.POSITIVE_INFINITY,
  };
}

/**
 * Which stalls stand at the tables: those of players who are in this sea first, then
 * the rest in turn, so that everybody's is seen some time. `turn` goes up by one now
 * and then. Gives places in the list, and -1 for a table with nobody's.
 */
export function atTables(
  stalls: readonly { isHere: boolean }[],
  tables: number,
  turn: number,
): number[] {
  const at = stalls.map((_, i) => i);
  const here = at.filter((i) => stalls[i]?.isHere);
  const rest = at.filter((i) => !stalls[i]?.isHere);
  const turned = (list: number[], by: number): number[] => {
    const from = list.length > 0 ? by % list.length : 0;
    return [...list.slice(from), ...list.slice(0, from)];
  };
  const shown = [...(here.length > tables ? turned(here, turn) : here), ...turned(rest, turn)];
  return Array.from({ length: tables }, (_, i) => shown[i] ?? -1);
}
