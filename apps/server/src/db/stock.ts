import type { DropRoll } from '@fishly/shared';
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import type { Stock } from '../room/Pouch.ts';
import type { Transaction } from './database.ts';
import { Refused } from './moving.ts';
import { stock, stockLog } from './schema.ts';

/**
 * How the pouch changes, inside the caller's transaction, which holds the player's
 * row. Every part is touched in the order of its id. For every row and always,
 * `count = fished + the sum of its lines in stock_log`.
 */

/** The most of one thing a row may hold, as the table checks. The room holds to the same (`STOCK.most`). */
const MOST = 999;

/** Every roll beside one landed fish in one statement: what was found, and the way to the next. */
export async function landDrops(
  tx: Transaction,
  playerId: string,
  drops: readonly DropRoll[],
): Promise<void> {
  if (drops.length === 0) return;
  const found = drops.filter((drop) => drop.found).map(({ id }) => id);
  // One that comes up with the pouch full is counted as fished, and logged as left behind.
  const full = found.length
    ? await tx
        .select({ id: stock.contentId })
        .from(stock)
        .where(
          and(
            eq(stock.playerId, playerId),
            inArray(stock.contentId, found),
            gte(stock.count, MOST),
          ),
        )
    : [];
  const rows = [...drops]
    .sort((a, b) => (a.id < b.id ? -1 : 1))
    .map((drop) => ({
      playerId,
      contentId: drop.id,
      count: drop.found ? 1 : 0,
      fished: drop.found ? 1 : 0,
      since: drop.now,
      known: drop.found,
    }));
  await tx
    .insert(stock)
    .values(rows)
    .onConflictDoUpdate({
      target: [stock.playerId, stock.contentId],
      set: {
        count: sql`least(${MOST}, ${stock.count} + excluded.count)`,
        fished: sql`${stock.fished} + excluded.fished`,
        since: sql`excluded.since`,
        known: sql`${stock.known} or excluded.known`,
      },
    });
  if (full.length > 0) {
    await tx
      .insert(stockLog)
      .values(full.map(({ id }) => ({ playerId, contentId: id, change: -1, reason: 'full' })));
  }
}

/** The things and counts of a change, in the order every write takes them. */
const inOrder = (things: Stock): [string, number][] =>
  Object.entries(things)
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => (a < b ? -1 : 1));

/** Puts parts and relics in the pouch, with a line for each saying why. */
export async function addStock(
  tx: Transaction,
  playerId: string,
  things: Stock,
  reason: string,
): Promise<void> {
  const adding = inOrder(things);
  if (adding.length === 0) return;
  await tx
    .insert(stock)
    .values(adding.map(([contentId, count]) => ({ playerId, contentId, count, known: true })))
    .onConflictDoUpdate({
      target: [stock.playerId, stock.contentId],
      set: { count: sql`${stock.count} + excluded.count`, known: true },
    });
  await tx
    .insert(stockLog)
    .values(adding.map(([contentId, change]) => ({ playerId, contentId, change, reason })));
}

/** Takes parts and relics out of the pouch. Refuses, and the whole deed with it, if any is not there. */
export async function takeStock(
  tx: Transaction,
  playerId: string,
  things: Stock,
  reason: string,
): Promise<void> {
  const taking = inOrder(things);
  if (taking.length === 0) return;
  for (const [contentId, count] of taking) {
    const taken = await tx
      .update(stock)
      .set({ count: sql`${stock.count} - ${count}` })
      .where(
        and(eq(stock.playerId, playerId), eq(stock.contentId, contentId), gte(stock.count, count)),
      )
      .returning({ id: stock.contentId });
    if (taken.length !== 1) {
      throw new Refused('parts', `Player ${playerId} has not ${count} of ${contentId}`);
    }
  }
  await tx
    .insert(stockLog)
    .values(taking.map(([contentId, count]) => ({ playerId, contentId, change: -count, reason })));
}
