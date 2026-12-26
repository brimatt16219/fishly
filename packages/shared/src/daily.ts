import type { DailyGift, DailyRules } from '@fishly/content';
import type { TradeProblem } from './trade.ts';

/**
 * Something small for coming by (task 5.81): seven gifts, one for each day somebody
 * comes, which grow and begin again. A day they do not come is not counted at all. Then
 * what friends may give each other, and the benches for two. Days are those of
 * `calendarDay`, the same everywhere in the world.
 */

/** Kept as quests without an end: `count` is how many ever, `found` the day of the last. */
export const GIFTS_RECORD = 'seven-gifts';
export const TREAT_RECORD = 'treat-for-two';

export interface DailyTaken {
  count: number;
  day: string;
}

export const readTaken = (count: number, found: readonly string[]): DailyTaken => ({
  count,
  day: found[0] ?? '',
});

/** Whether today's is still to be had. A clock that went back gives nothing twice. */
export const isDue = ({ day }: DailyTaken, today: string): boolean => day < today;

/** Which of the seven comes next, from 0, whenever that is. */
export const giftAt = ({ gifts }: Pick<DailyRules, 'gifts'>, { count }: DailyTaken): number =>
  count % gifts.length;

/** The coins of a gift, for somebody of a level. */
export const giftCoins = (
  { coins }: DailyGift,
  level: number,
  { topLevel }: Pick<DailyRules, 'topLevel'>,
): number => (coins ? coins.least + coins.perLevel * Math.min(level, topLevel) : 0);

// -------------------------------------------------------------- the messages

/** What a friend may be given: one fish, or some pieces of one bait. */
export type FriendGift = { kind: 'fish'; id: string } | { kind: 'bait'; id: string; count: number };

/** Browser to room. */
export type DailyRequest =
  | { type: 'take' }
  /** Something from a bench, with somebody beside one. */
  | { type: 'treat'; spot: string }
  /** Something for a friend who is in this sea, by the friendship's id (`FriendView`). */
  | { type: 'give'; friend: string; gift: FriendGift };

/**
 * What stands against a gift is mostly what stands against a trade (`TradeProblem`).
 * - `had`: today's was had. `alone`: nobody is beside them.
 * - `friend`: they are no friends, or it is not a week yet. `given`: one was given today.
 */
export type DailyProblem = TradeProblem | 'had' | 'alone' | 'away' | 'friend' | 'given' | 'trading';

/** Room to browser. */
export type DailyMessage =
  /** How many were ever taken, whether today's was, and whether today's gift to a friend was given. */
  | { type: 'gifts'; count: number; today: boolean; given: boolean; treated: boolean }
  | {
      type: 'took';
      /** Which of the seven, from 0. */
      gift: number;
      coins: number;
      bait?: { id: string; count: number };
      parts: Readonly<Record<string, number>>;
    }
  | { type: 'treated'; spot: string; name: string; bait: { id: string; count: number } }
  /** They gave something, or were given it. `what` is a species or a bait. */
  | { type: 'gave'; name: string; kind: 'fish' | 'bait'; what: string; count: number }
  | { type: 'given'; name: string; kind: 'fish' | 'bait'; what: string; count: number }
  | { type: 'refused'; problem: DailyProblem };

const ITEM = /^[a-z0-9-]{1,40}$/i;
const ROW_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function readGift(value: unknown): FriendGift | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { kind, id, count } = value as Record<string, unknown>;
  if (typeof id !== 'string' || !ITEM.test(id)) return undefined;
  if (kind === 'fish') return { kind, id };
  if (kind !== 'bait' || typeof count !== 'number') return undefined;
  return Number.isSafeInteger(count) && count > 0 ? { kind, id, count } : undefined;
}

export function readDailyRequest(value: unknown): DailyRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, spot, friend, gift } = value as Record<string, unknown>;
  if (type === 'take') return { type };
  if (type === 'treat') {
    return typeof spot === 'string' && ITEM.test(spot) ? { type, spot } : undefined;
  }
  if (type !== 'give' || typeof friend !== 'string' || !ROW_ID.test(friend)) return undefined;
  const thing = readGift(gift);
  return thing && { type, friend, gift: thing };
}
