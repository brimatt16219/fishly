import type { ChalkWall, MarketRules, MarketStall, MarketWare } from '@fishly/content';
import { stream } from './random.ts';

/**
 * Undersold, the night market below the harbour (`packages/content/src/undersold.ts`):
 * which night it is, what is out on it, where its word is chalked and what may
 * be bought. The room counts the nights and tells every page the number, so
 * all of it is the same for everybody in one sea. The word itself the room
 * keeps, and tells only to whoever stands before the wall.
 */

/** A word: a place in the first list and one in the second. */
export type MarketWord = readonly [first: number, second: number];

/** The night after a moment: it is counted on at noon, when no market is open. */
export const nightAfter = (night: number, before: number, hour: number): number =>
  before < 12 && hour >= 12 ? night + 1 : night;

/** Which night of a round of so many this is, from 0. */
export const turnOf = (night: number, round = 2): number => ((night % round) + round) % round;

/** The wall that the word is on. Those take turns as well, and are an odd number, so every half meets every wall. */
export function wallOf({ walls }: Pick<MarketRules, 'walls'>, night: number): ChalkWall {
  const wall = walls[((night % walls.length) + walls.length) % walls.length];
  if (!wall) throw new Error('The word of Undersold has no wall');
  return wall;
}

/** The word of a night. `salt` is the room's own, so that nobody can work it out from the number of the night. */
export function wordOfNight({ words }: MarketRules, night: number, salt: number): MarketWord {
  const roll = stream((salt ^ Math.imul(night, 0x9e3779b1)) >>> 0, 'the word');
  return [Math.floor(roll() * words.first.length), Math.floor(roll() * words.second.length)];
}

/** A word as one says it: "Borrowed Thunder". */
export const sayWord = ({ words }: MarketRules, [first, second]: MarketWord): string =>
  `${words.first[first] ?? ''} ${words.second[second] ?? ''}`.trim();

/** What a stall has out tonight. */
export const waresOn = (
  { wares, round }: Pick<MarketStall, 'wares' | 'round'>,
  night: number,
): MarketWare[] =>
  wares.filter((ware) => ware.night === undefined || ware.night === turnOf(night, round));

/** What a stall does not have out tonight, and in how many nights it does again: the soonest first. */
export const comesAgain = (
  { wares, round }: Pick<MarketStall, 'wares' | 'round'>,
  night: number,
): { ware: MarketWare; nights: number }[] =>
  wares
    .flatMap((ware) => {
      const nights = ware.night === undefined ? 0 : turnOf(ware.night - night, round);
      return nights === 0 ? [] : [{ ware, nights }];
    })
    .sort((a, b) => a.nights - b.nights);

// ---------------------------------------------------------------- what is asked and said

/** From the browser. */
export type MarketRequest =
  /** Reads what is chalked on tonight's wall. */
  | { type: 'read' }
  /** Says a word at the boat. */
  | { type: 'say'; word: MarketWord }
  /** Buys something off a stall: `count` pieces of a bait, and one of anything else. `night` is the one the page showed. */
  | { type: 'buy'; stall: string; ware: string; count: number; night: number };

/**
 * `away`: not at that stall, wall or boat. `day`: nobody is there by day.
 * `wrong`: that is not the word. `wait`: too many wrong ones in a row.
 * `changed`: it is another night now, and that is not out.
 */
export type MarketProblem =
  | 'away'
  | 'day'
  | 'wrong'
  | 'wait'
  | 'changed'
  | 'level'
  | 'coins'
  | 'owned'
  | 'full'
  | 'trading'
  | 'unknown';

/** From the room. */
export type MarketMessage =
  /** What is chalked on the wall, or that the player's word was right. Tonight it opens the boat to them. */
  | { type: 'word'; night: number; word: MarketWord; opens: boolean }
  | { type: 'bought'; stall: string; ware: string; count: number }
  /** What a player has bought that no other list tells of: clothes. */
  | { type: 'worn'; looks: string[] }
  | { type: 'refused'; problem: MarketProblem; seconds?: number };

const CONTENT_ID = /^[a-z0-9-]{1,40}$/;
const isPlace = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < 20;

export function readMarketRequest(value: unknown): MarketRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, word, stall, ware, count, night } = value as Record<string, unknown>;
  switch (type) {
    case 'read':
      return { type };
    case 'say': {
      if (!Array.isArray(word) || word.length !== 2) return undefined;
      const [first, second] = word as unknown[];
      return isPlace(first) && isPlace(second) ? { type, word: [first, second] } : undefined;
    }
    case 'buy': {
      if (typeof stall !== 'string' || !CONTENT_ID.test(stall)) return undefined;
      if (typeof ware !== 'string' || !CONTENT_ID.test(ware)) return undefined;
      if (!Number.isInteger(count) || !((count as number) >= 1 && (count as number) <= 100)) {
        return undefined;
      }
      if (!Number.isSafeInteger(night)) return undefined;
      return { type, stall, ware, count: count as number, night: night as number };
    }
    default:
      return undefined;
  }
}

/** What of a player's matters at a stall. */
export interface MarketBuyer {
  level: number;
  coins: number;
  owns: (ware: MarketWare) => boolean;
  /** How many more of a bait or a relic they can hold. */
  roomFor: (ware: MarketWare) => number;
}

/** Why something cannot be sold to somebody now, or nothing if it can. The page and the room ask the same. */
export function whyNotSold(
  ware: MarketWare,
  count: number,
  buyer: MarketBuyer,
): Extract<MarketProblem, 'level' | 'coins' | 'owned' | 'full' | 'unknown'> | undefined {
  if (ware.kind === 'bait' ? ware.packs?.includes(count) !== true : count !== 1) return 'unknown';
  if (buyer.owns(ware)) return 'owned';
  if (ware.level !== undefined && buyer.level < ware.level) return 'level';
  if (buyer.roomFor(ware) < count) return 'full';
  return buyer.coins < ware.price * count ? 'coins' : undefined;
}

/** The coins a fish of its pool had swallowed, worked out from the seed of the catch alone, or 0. */
export function swallowedBy(
  { swallowed }: Pick<MarketRules, 'swallowed'>,
  area: string,
  seed: number,
): number {
  if (area !== swallowed.area) return 0;
  const roll = stream(seed, 'what it swallowed');
  if (roll() >= swallowed.chance) return 0;
  const { least, most } = swallowed.coins;
  return least + Math.floor(roll() * (most - least + 1));
}
