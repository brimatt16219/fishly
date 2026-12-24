import type { BillRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import type { Random } from './random.ts';

/**
 * A round of drinks for the dead of the Unpaid Bill, in a few servings, each longer than
 * the last. In each some of them call, one after another, and are served in that order. The
 * room draws who calls and judges every glass on its own clock; the page shows it and asks.
 */

/** One player's round. Times are seconds on the room's clock. */
export interface BillRun {
  serving: number;
  /** Who called, in order, and how many of them have their glass. */
  order: readonly string[];
  served: number;
  slips: number;
  /** When the last of them has waited long enough. */
  until: number;
}

/** Who calls in one serving: everybody at most once, in an order of its own. */
export function drawCalls(rules: BillRules, serving: number, random: Random): string[] {
  const left = rules.guests.map(({ id }) => id);
  const count = Math.min(rules.servings[serving] ?? 0, left.length);
  return Array.from({ length: count }, () => {
    const at = Math.floor(random() * left.length);
    return left.splice(at, 1)[0] ?? '';
  });
}

/** How long a serving lasts, from its first call. */
export const servingSeconds = (rules: BillRules, calls: number): number =>
  calls * rules.callEvery + rules.patience;

export function beginServing(
  rules: BillRules,
  serving: number,
  slips: number,
  now: number,
  random: Random,
): BillRun {
  const order = drawCalls(rules, serving, random);
  return { serving, order, served: 0, slips, until: now + servingSeconds(rules, order.length) };
}

/**
 * What came of a glass set down before somebody. `slip`: it was not theirs, and those not yet
 * served call once more. `served`: they have it. `next`: this serving is done. `whole`: the last is.
 */
export type Poured =
  | { as: 'slip' | 'served'; run: BillRun }
  | { as: 'next' | 'whole' }
  | { as: 'over'; why: 'slips' | 'late' };

export function pour(rules: BillRules, run: BillRun, guest: string, now: number): Poured {
  if (now > run.until) return { as: 'over', why: 'late' };
  if (run.order[run.served] !== guest) {
    // Somebody who has theirs already takes no offence at another.
    if (run.order.slice(0, run.served).includes(guest)) return { as: 'served', run };
    const slips = run.slips + 1;
    if (slips >= rules.slips) return { as: 'over', why: 'slips' };
    const left = run.order.length - run.served;
    return { as: 'slip', run: { ...run, slips, until: now + servingSeconds(rules, left) } };
  }
  const served = run.served + 1;
  if (served < run.order.length) return { as: 'served', run: { ...run, served } };
  return { as: run.serving + 1 < rules.servings.length ? 'next' : 'whole' };
}

/** How many whole rounds a player has served, kept beside their quests, and when the last was paid. */
export const BILL_RECORD = 'bill-rounds';

export interface BillRecord {
  rounds: number;
  /** In milliseconds since 1970. */
  paidAt: number;
}

export const readBillRecord = (
  record: Pick<QuestRecord, 'count' | 'found'> | undefined,
): BillRecord => ({ rounds: record?.count ?? 0, paidAt: Number(record?.found[0]) || 0 });

/** From the browser: take the tray, set a glass down before somebody, or put the tray back. */
export type BillRequest = { type: 'tray' } | { type: 'serve'; guest: string } | { type: 'leave' };

export function readBillRequest(value: unknown): BillRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, guest } = value as { type?: unknown; guest?: unknown };
  if (type === 'tray' || type === 'leave') return { type };
  return type === 'serve' && typeof guest === 'string' && guest.length <= 40
    ? { type, guest }
    : undefined;
}

export type BillProblem = 'away' | 'busy' | 'trading' | 'none' | 'unknown';

/** From the room, to one player; `quiet` to everybody. */
export type BillMessage =
  /** Who calls now, in order, from `served` on, and for how many seconds they will wait. */
  | {
      type: 'calls';
      serving: number;
      order: readonly string[];
      served: number;
      left: number;
      slip?: true;
    }
  | { type: 'served'; guest: string; served: number }
  | { type: 'over'; why: 'slips' | 'late' | 'put' }
  /** All of it. `rest` is how many minutes until the next that is paid, where this one was not. */
  | { type: 'whole'; rounds: number; coins: number; xp: number; rest?: number }
  /** How many rounds they have served, as they come in. */
  | { type: 'rounds'; rounds: number }
  /** For so many seconds more fish bite sooner at the window. */
  | { type: 'quiet'; left: number }
  | { type: 'refused'; problem: BillProblem };
