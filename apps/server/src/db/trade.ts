import type { Told } from '@fishly/shared';
import { and, desc, eq, gt, inArray, isNull, lt, or, type SQL, sql } from 'drizzle-orm';
import type { Stock } from '../room/Pouch.ts';
import type { Database, Transaction } from './database.ts';
import { moving, Refused as NotThere, type SeatKey } from './moving.ts';
import { bait, items, players, stock, trades } from './schema.ts';
import { givenAtStalls } from './stalls.ts';
import { addStock, takeStock } from './stock.ts';

/** A trade would break a rule, or the database does not have what the room thought. Nothing was changed. */
export class Refused extends Error {
  readonly why:
    | 'day'
    | 'given'
    | 'worth'
    | 'fish'
    | 'bobber'
    | 'bait'
    | 'bait box'
    | 'part'
    | 'pouch'
    | 'bag';
  constructor(why: Refused['why']) {
    super(`The trade was refused: ${why}`);
    this.why = why;
  }
}

/** What one side of a trade gives. */
export interface Giving extends SeatKey {
  fish: readonly string[];
  bobbers: readonly string[];
  bait: Readonly<Record<string, number>>;
  parts: Stock;
  /** For the log: what the fish were, and what it all was worth. */
  told: Told;
  worth: number;
  /** Fish the bag takes, once the trade is made. */
  capacity: number;
  /** Trades this player may make in a day, and for their first days how much they may give away in one. */
  most: number;
  mostWorth?: number;
}
/** A trade that both have agreed to. */
export interface Deal {
  /** Made up by the room before it asks, so that the same trade sent twice is made once. */
  id: string;
  sides: readonly [Giving, Giving];
  keepHours: number;
  mostBait: number;
  mostParts: number;
  /** It is a gift from the first to the second, who gives nothing: so many of those a day. */
  mostGifts?: number;
}

/** Gifts a player has given on this day of the calendar, out of the log of trades. */
const givenBy = (playerId: string): SQL =>
  sql`${trades.aId} = ${playerId} and ${trades.gaveA} @> '{"gift":true}'::jsonb
    and ${trades.madeAt} >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'`;

export const giftsToday = (db: Database | Transaction, playerId: string): Promise<number> =>
  db.$count(trades, givenBy(playerId));

/**
 * Makes a trade, whole or not at all: everything in it changes hands in one
 * transaction, or nothing does. Gives 'again' if this very trade was made
 * before, so that it can be sent once more when no answer came.
 */
export async function makeTrade(db: Database, deal: Deal): Promise<'made' | 'again'> {
  const [a, b] = deal.sides;
  // 1. Both players, the lower id first. Every other write for either waits here.
  return moving(db, [a, b], async (tx) => {
    // 2. The log line. Its id was made up by the room, so the same trade sent twice stops here.
    const logged = await tx
      .insert(trades)
      .values({
        id: deal.id,
        aId: a.playerId,
        bId: b.playerId,
        gaveA: a.told,
        gaveB: b.told,
        itemIds: [...a.fish, ...b.fish],
        worthA: a.worth,
        worthB: b.worth,
      })
      .onConflictDoNothing({ target: trades.id })
      .returning({ id: trades.id });
    if (logged.length === 0) return 'again';
    // 3. The day's limits, counted from the log itself, this trade among them.
    for (const { playerId, most, mostWorth } of deal.sides) {
      const [day] = await tx
        .select({
          trades: sql<number>`count(*)::int`,
          given: sql<number>`coalesce(sum(case when ${trades.aId} = ${playerId}
            then ${trades.worthA} - ${trades.worthB} else ${trades.worthB} - ${trades.worthA} end), 0)::float8`,
        })
        .from(trades)
        .where(
          and(
            or(eq(trades.aId, playerId), eq(trades.bId, playerId)),
            gt(trades.madeAt, sql`now() - interval '1 day'`),
          ),
        );
      if (!day || day.trades > most) throw new Refused('day');
      if (mostWorth !== undefined) {
        const given = day.given + (await givenAtStalls(tx, playerId));
        if (given > mostWorth) throw new Refused('worth');
      }
    }
    const { mostGifts } = deal;
    if (mostGifts !== undefined && (await giftsToday(tx, a.playerId)) > mostGifts) {
      throw new Refused('given');
    }
    // 4. The things, one way and then the other.
    await moveFish(tx, a, b.playerId, deal.keepHours);
    await moveFish(tx, b, a.playerId, deal.keepHours);
    await moveBobbers(tx, a, b.playerId);
    await moveBobbers(tx, b, a.playerId);
    await moveBait(tx, a, b.playerId, deal.mostBait);
    await moveBait(tx, b, a.playerId, deal.mostBait);
    // Crafting parts last, as every write takes them.
    await moveParts(tx, a, b.playerId, deal);
    await moveParts(tx, b, a.playerId, deal);
    // 5. No bag may grow past its size. One that is over it already may still get lighter.
    for (const [side, other] of [
      [a, b],
      [b, a],
    ] as const) {
      if (other.fish.length <= side.fish.length) continue;
      const held = await tx.$count(
        items,
        and(eq(items.playerId, side.playerId), eq(items.kind, 'fish'), isNull(items.tankId)),
      );
      if (held > side.capacity) throw new Refused('bag');
    }
    return 'made';
  });
}

async function moveFish(
  tx: Transaction,
  from: Giving,
  to: string,
  keepHours: number,
): Promise<void> {
  if (from.fish.length === 0) return;
  const moved = await tx
    .update(items)
    .set({
      playerId: to,
      tradedAt: sql`now()`,
      // Whoever had it first caught it. It is never written again.
      caughtBy: sql`case when ${items.tradedAt} is null then ${items.playerId} else ${items.caughtBy} end`,
    })
    .where(
      and(
        inArray(items.id, [...from.fish]),
        eq(items.playerId, from.playerId),
        eq(items.kind, 'fish'),
        eq(items.favourite, false),
        // Not in a tank, their own or a guild's.
        isNull(items.tankId),
        or(
          isNull(items.tradedAt),
          lt(items.tradedAt, sql`now() - make_interval(hours => ${keepHours})`),
        ),
      ),
    )
    .returning({ id: items.id });
  if (moved.length !== from.fish.length) throw new Refused('fish');
}

async function moveBobbers(tx: Transaction, from: Giving, to: string): Promise<void> {
  if (from.bobbers.length === 0) return;
  // `items_owned_once` refuses one that the other has already.
  const moved = await tx
    .update(items)
    .set({ playerId: to, tradedAt: sql`now()` })
    .where(
      and(
        eq(items.playerId, from.playerId),
        eq(items.kind, 'bobber'),
        inArray(items.contentId, [...from.bobbers]),
      ),
    )
    .returning({ id: items.id });
  if (moved.length !== from.bobbers.length) throw new Refused('bobber');
}

async function moveBait(tx: Transaction, from: Giving, to: string, most: number): Promise<void> {
  // In the order of their ids, as everything is locked in one order.
  for (const [baitId, count] of Object.entries(from.bait).sort(([x], [y]) => (x < y ? -1 : 1))) {
    if (!Number.isSafeInteger(count) || count < 1) throw new Refused('bait');
    const [left] = await tx
      .update(bait)
      .set({ count: sql`${bait.count} - ${count}` })
      .where(
        and(
          eq(bait.playerId, from.playerId),
          eq(bait.baitId, baitId),
          sql`${bait.count} >= ${count}`,
        ),
      )
      .returning({ count: bait.count });
    if (!left) throw new Refused('bait');
    const [now] = await tx
      .insert(bait)
      .values({ playerId: to, baitId, count })
      .onConflictDoUpdate({
        target: [bait.playerId, bait.baitId],
        set: { count: sql`${bait.count} + ${count}` },
      })
      .returning({ count: bait.count });
    if (!now || now.count > most) throw new Refused('bait box');
  }
}

/** Out of one pouch and into the other, with a line in the log of each that names the trade. */
async function moveParts(
  tx: Transaction,
  from: Giving,
  to: string,
  { id, mostParts }: Deal,
): Promise<void> {
  const ids = Object.keys(from.parts);
  if (ids.length === 0) return;
  if (Object.values(from.parts).some((count) => !Number.isSafeInteger(count) || count < 1)) {
    throw new Refused('part');
  }
  const held = await tx
    .select({ id: stock.contentId, count: stock.count })
    .from(stock)
    .where(and(eq(stock.playerId, to), inArray(stock.contentId, ids)));
  if (held.some((one) => one.count + (from.parts[one.id] ?? 0) > mostParts)) {
    throw new Refused('pouch');
  }
  const reason = `trade ${id}`;
  try {
    await takeStock(tx, from.playerId, from.parts, reason);
  } catch (error) {
    throw error instanceof NotThere ? new Refused('part') : error;
  }
  await addStock(tx, to, from.parts, reason);
}

/** What a player's trades so far count for today's limits. */
export async function tradeHistory(
  db: Database,
  playerId: string,
): Promise<{ first?: number; today: number; givenToday: number }> {
  const [found] = await db
    .select({
      first: sql<Date | string | null>`min(${trades.madeAt})`,
      today: sql<number>`count(*) filter (where ${trades.madeAt} > now() - interval '1 day')::int`,
      givenToday: sql<number>`coalesce(sum(case when ${trades.aId} = ${playerId}
        then ${trades.worthA} - ${trades.worthB} else ${trades.worthB} - ${trades.worthA} end)
        filter (where ${trades.madeAt} > now() - interval '1 day'), 0)::float8`,
    })
    .from(trades)
    .where(or(eq(trades.aId, playerId), eq(trades.bId, playerId)));
  const { first = null, today = 0, givenToday = 0 } = found ?? {};
  return {
    ...(first !== null && { first: new Date(first).getTime() }),
    today,
    givenToday: givenToday + (await givenAtStalls(db, playerId)),
  };
}

/** Days of trades a player can look back on. */
const PAST_DAYS = 30;
const MOST_PAST = 60;

/** A line of the log as one of the two sees it. */
export interface TradeRow {
  id: string;
  at: Date;
  /** The other player, and their name today if they have one. */
  otherId: string;
  name: string | null;
  gave: Told;
  got: Told;
}

/** A player's trades of the last thirty days, newest first. */
export async function pastTrades(db: Database, playerId: string): Promise<TradeRow[]> {
  const other = sql<string>`case when ${trades.aId} = ${playerId} then ${trades.bId} else ${trades.aId} end`;
  const rows = await db
    .select({ trade: trades, otherId: other, name: players.name })
    .from(trades)
    .leftJoin(players, eq(players.id, other))
    .where(
      and(
        or(eq(trades.aId, playerId), eq(trades.bId, playerId)),
        gt(trades.madeAt, sql`now() - make_interval(days => ${PAST_DAYS})`),
      ),
    )
    .orderBy(desc(trades.madeAt))
    .limit(MOST_PAST);
  return rows.map(({ trade: { id, aId, madeAt, gaveA, gaveB }, otherId, name }) => ({
    id,
    at: madeAt,
    otherId,
    name,
    gave: (aId === playerId ? gaveA : gaveB) as Told,
    got: (aId === playerId ? gaveB : gaveA) as Told,
  }));
}
