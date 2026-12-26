import type { StallRules, TradeRules } from '@fishly/content';
import {
  type DealsPast,
  dealsLeft,
  type FishSize,
  type FishVariant,
  givenAway,
  stallFee,
  type TradeThing,
} from '@fishly/shared';
import { and, asc, desc, eq, isNull, or, type SQL, sql } from 'drizzle-orm';
import type { Database, Transaction } from './database.ts';
import { databaseCode, idOf, moving, Refused, type SeatKey, type Who } from './moving.ts';
import { addBait, coinsChange, NOBODY_NAMED, type SavedFish } from './PlayerStore.ts';
import { bait, blocks, items, players, stallGoods, stallSales, stock, trades } from './schema.ts';
import { addStock, takeStock } from './stock.ts';
import { notLimited } from './watch.ts';

/**
 * Players' own stalls. A thing on one is a row of its own and in nobody's bag. A sale
 * takes that row away, gives the thing and takes the buyer's coins in one transaction,
 * or changes nothing at all: whoever deletes the row first has it, be it one of two
 * buyers or its owner taking it back. What the seller gets waits in the sale's row
 * until a room that has the seller collects it, so that no server ever changes the
 * coins of a player who is seated at another.
 */

export type GoodRow = typeof stallGoods.$inferSelect;
export type SaleRow = typeof stallSales.$inferSelect;

/** What a bag, a bait box and a pouch hold. */
export interface Room {
  capacity: number;
  mostBait: number;
  mostParts: number;
}

/** What is told of a fish that was sold, for the log. */
export type ToldFish = { grams: number; size: FishSize } & FishVariant;

const mine = (playerId: string): SQL =>
  sql`(${stallSales.sellerId} = ${playerId} or ${stallSales.buyerId} = ${playerId})`;

const today = sql`now() - interval '1 day'`;

async function stallDeals(
  db: Database | Transaction,
  playerId: string,
): Promise<{ first: Date | string | null; bought: number; sold: number; given: number }> {
  const [found] = await db
    .select({
      first: sql<Date | string | null>`min(${stallSales.soldAt})`,
      bought: sql<number>`count(*) filter (where ${stallSales.buyerId} = ${playerId} and ${stallSales.soldAt} > ${today})::int`,
      sold: sql<number>`count(*) filter (where ${stallSales.sellerId} = ${playerId} and ${stallSales.soldAt} > ${today})::int`,
      given: sql<number>`coalesce(sum(greatest(0, case when ${stallSales.buyerId} = ${playerId}
        then ${stallSales.price} - ${stallSales.worth} else ${stallSales.worth} - ${stallSales.price} end))
        filter (where ${stallSales.soldAt} > ${today}), 0)::float8`,
    })
    .from(stallSales)
    .where(mine(playerId));
  return found ?? { first: null, bought: 0, sold: 0, given: 0 };
}

/**
 * What a player traded, bought and sold, for the limits of a day. Trades count for the
 * worth given away and for whose first days these are; so nobody is new twice.
 */
export async function dealsPast(db: Database | Transaction, playerId: string): Promise<DealsPast> {
  const sold = await stallDeals(db, playerId);
  const [traded] = await db
    .select({
      first: sql<Date | string | null>`min(${trades.madeAt})`,
      given: sql<number>`coalesce(sum(case when ${trades.aId} = ${playerId}
        then ${trades.worthA} - ${trades.worthB} else ${trades.worthB} - ${trades.worthA} end)
        filter (where ${trades.madeAt} > ${today}), 0)::float8`,
    })
    .from(trades)
    .where(or(eq(trades.aId, playerId), eq(trades.bId, playerId)));
  const firsts = [sold.first, traded?.first].flatMap((at) =>
    at === null || at === undefined ? [] : [new Date(at).getTime()],
  );
  return {
    ...(firsts.length > 0 && { first: Math.min(...firsts) }),
    bought: sold.bought,
    sold: sold.sold,
    givenToday: sold.given + Math.max(0, traded?.given ?? 0),
  };
}

/** What a player gave away at stalls today, for the limit of their first days on trades. */
export const givenAtStalls = async (
  db: Database | Transaction,
  playerId: string,
): Promise<number> => (await stallDeals(db, playerId)).given;

/** The rules of the game data that a write asks after once more. */
export interface Rules {
  stalls: StallRules;
  trading: TradeRules;
}

export interface Putting {
  /** Made up by the room before it asks, so that the same thing sent twice is put up once. */
  id: string;
  thing: TradeThing;
  price: number;
  worth: number;
}

/** Puts a thing on a player's own stall, out of what they carry. */
export async function putUp(
  db: Database,
  who: Who,
  { id, thing, price, worth }: Putting,
  { stalls, trading }: Rules,
): Promise<void> {
  const sellerId = idOf(who);
  await moving(db, [who], async (tx) => {
    const [again] = await tx
      .select({ id: stallGoods.id })
      .from(stallGoods)
      .where(and(eq(stallGoods.id, id), eq(stallGoods.sellerId, sellerId)));
    if (again) return;
    if ((await tx.$count(stallGoods, eq(stallGoods.sellerId, sellerId))) >= stalls.slots) {
      throw new Refused('full');
    }
    // A new trader hears it now, and not a buyer later: nobody could buy it.
    const left = dealsLeft(await dealsPast(tx, sellerId), Date.now(), stalls, trading);
    if (givenAway({ price, worth }, 'seller') > left.worth) throw new Refused('worth');
    const row = { id, sellerId, price, worth, kind: thing.kind };
    if (thing.kind === 'fish') {
      const rested = sql`(${items.tradedAt} is null or ${items.tradedAt} <= now() - make_interval(hours => ${trading.keepHours}))`;
      const [fish] = await tx
        .delete(items)
        .where(
          and(
            eq(items.id, thing.id),
            eq(items.playerId, sellerId),
            eq(items.kind, 'fish'),
            isNull(items.tankId),
            eq(items.favourite, false),
            rested,
          ),
        )
        .returning();
      if (!fish) throw new Refused('unknown');
      const { grams, size, clean, shiny, blessed, coat, by, caughtBy, tradedAt } = fish;
      await tx.insert(stallGoods).values({
        ...row,
        contentId: fish.contentId,
        count: 1,
        itemId: fish.id,
        fish: { grams, size, clean, shiny, blessed, coat, by },
        // Whoever landed it, who is named to the next that has it.
        caughtBy: tradedAt === null ? sellerId : caughtBy,
        tradedAt,
        landedAt: fish.createdAt,
      });
      return;
    }
    if (thing.kind === 'bobber') {
      const gone = await tx
        .delete(items)
        .where(
          and(
            eq(items.playerId, sellerId),
            eq(items.kind, 'bobber'),
            eq(items.contentId, thing.id),
          ),
        )
        .returning({ id: items.id });
      if (gone.length !== 1) throw new Refused('unknown');
      await tx.insert(stallGoods).values({ ...row, contentId: thing.id, count: 1 });
      return;
    }
    if (thing.kind === 'bait') {
      const taken = await tx
        .update(bait)
        .set({ count: sql`${bait.count} - ${thing.count}` })
        .where(
          and(
            eq(bait.playerId, sellerId),
            eq(bait.baitId, thing.id),
            sql`${bait.count} >= ${thing.count}`,
          ),
        )
        .returning({ id: bait.baitId });
      if (taken.length !== 1) throw new Refused('unknown');
    } else {
      try {
        await takeStock(tx, sellerId, { [thing.id]: thing.count }, `stall ${id}`);
      } catch (error) {
        throw error instanceof Refused ? new Refused('unknown') : error;
      }
    }
    await tx.insert(stallGoods).values({ ...row, contentId: thing.id, count: thing.count });
  });
}

/** Puts what stood on a stall into what a player carries. `sale`: it is another player's now. */
async function handTo(
  tx: Transaction,
  playerId: string,
  good: GoodRow,
  room: Room,
  sale: boolean,
): Promise<void> {
  const { kind, contentId, count } = good;
  if (kind === 'fish') {
    const held = await tx.$count(
      items,
      and(eq(items.playerId, playerId), eq(items.kind, 'fish'), isNull(items.tankId)),
    );
    if (held >= room.capacity) throw new Refused('bag');
    const landed = !sale && good.tradedAt === null;
    await tx.insert(items).values({
      id: good.itemId ?? good.id,
      playerId,
      kind,
      contentId,
      ...(good.fish as object),
      caughtBy: landed ? null : good.caughtBy,
      tradedAt: sale ? sql`now()` : good.tradedAt,
      ...(good.landedAt && { createdAt: good.landedAt }),
    });
    return;
  }
  if (kind === 'bobber') {
    try {
      // In a step of its own, so that this transaction still stands to say why.
      await tx.transaction((step) => step.insert(items).values({ playerId, kind, contentId }));
    } catch (error) {
      if (databaseCode(error) === '23505') throw new Refused('owned');
      throw error;
    }
    return;
  }
  if (kind === 'bait') {
    const [held] = await tx
      .select({ count: bait.count })
      .from(bait)
      .where(and(eq(bait.playerId, playerId), eq(bait.baitId, contentId)));
    if ((held?.count ?? 0) + count > room.mostBait) throw new Refused('bait box');
    await addBait(tx, playerId, contentId, count);
    return;
  }
  const [held] = await tx
    .select({ count: stock.count })
    .from(stock)
    .where(and(eq(stock.playerId, playerId), eq(stock.contentId, contentId)));
  if ((held?.count ?? 0) + count > room.mostParts) throw new Refused('pouch');
  await addStock(tx, playerId, { [contentId]: count }, `stall ${good.id}`);
}

/** Takes a thing off a player's own stall, back to what they carry. Refuses if it was sold a moment before. */
export async function takeBack(
  db: Database,
  who: Who,
  id: string,
  room: Room,
): Promise<{ good: GoodRow; catcher: string | null }> {
  return moving(db, [who], async (tx) => {
    const [good] = await tx
      .delete(stallGoods)
      .where(and(eq(stallGoods.id, id), eq(stallGoods.sellerId, idOf(who))))
      .returning();
    if (!good) throw new Refused('gone');
    await handTo(tx, idOf(who), good, room, false);
    return { good, catcher: await nameOf(tx, good.caughtBy) };
  });
}

/** What a player is called today, if they are still here. */
async function nameOf(db: Database | Transaction, id: string | null): Promise<string | null> {
  if (id === null) return null;
  const [row] = await db.select({ name: players.name }).from(players).where(eq(players.id, id));
  return row?.name ?? null;
}

/** Whether a stall may stand open: its owner is neither held, nor limited, nor about to leave for good. */
const standsOpen = (seller: SQL): SQL => sql`(${notLimited(seller)}
  and exists (select 1 from players p where p.id = ${seller} and p.leaves_at is null)
  and not exists (select 1 from sanctions s where s.player_id = ${seller}
    and s.kind in ('suspension', 'ban') and s.lifted_at is null and (s.until is null or s.until > now())))`;
const hangs = (days: number): SQL =>
  sql`${stallGoods.createdAt} > now() - make_interval(days => ${days})`;

export interface Buying {
  /** The thing, by its id on the stall. A sale has the same id, so the same purchase sent twice is made once. */
  id: string;
  /** What the buyer was shown. */
  price: number;
  room: Room;
}
export interface Bought {
  good: GoodRow;
  catcher: string | null;
  sellerId: string;
  /** What the seller is called. */
  name: string | null;
}

/** Buys a thing off another player's stall, whole or not at all. */
export async function buyOff(
  db: Database,
  buyer: SeatKey,
  { id, price, room }: Buying,
  { stalls, trading }: Rules,
): Promise<Bought> {
  const buyerId = buyer.playerId;
  const [found] = await db
    .select({ sellerId: stallGoods.sellerId })
    .from(stallGoods)
    .where(eq(stallGoods.id, id));
  if (!found) throw new Refused('gone');
  const { sellerId } = found;
  if (sellerId === buyerId) throw new Refused('own');
  const run = async (tx: Transaction): Promise<Bought> => {
    // Both players' rows are held from here: nothing else about either changes meanwhile.
    const [good] = await tx
      .delete(stallGoods)
      .where(
        and(
          eq(stallGoods.id, id),
          eq(stallGoods.price, price),
          hangs(stalls.hangsDays),
          standsOpen(sql`${stallGoods.sellerId}`),
        ),
      )
      .returning();
    if (!good) {
      const [there] = await tx
        .select({ price: stallGoods.price })
        .from(stallGoods)
        .where(eq(stallGoods.id, id));
      throw new Refused(there && there.price !== price ? 'changed' : 'gone');
    }
    const apart = await tx.$count(
      blocks,
      or(
        and(eq(blocks.blockerId, buyerId), eq(blocks.blockedId, sellerId)),
        and(eq(blocks.blockerId, sellerId), eq(blocks.blockedId, buyerId)),
      ),
    );
    if (apart > 0) throw new Refused('gone');
    const now = Date.now();
    const left = dealsLeft(await dealsPast(tx, buyerId), now, stalls, trading);
    if (left.buys < 1) throw new Refused('day');
    if (givenAway(good, 'buyer') > left.worth) throw new Refused('worth');
    const theirs = dealsLeft(await dealsPast(tx, sellerId), now, stalls, trading);
    if (theirs.sales < 1 || givenAway(good, 'seller') > theirs.worth) throw new Refused('theirs');
    await handTo(tx, buyerId, good, room, true);
    await coinsChange(tx, buyerId, -price, `bought off a stall ${id}`);
    await tx.insert(stallSales).values({
      id,
      sellerId,
      buyerId,
      kind: good.kind,
      contentId: good.contentId,
      count: good.count,
      itemId: good.itemId,
      fish: good.fish,
      price,
      fee: stallFee(price, stalls),
      worth: good.worth,
    });
    return {
      good,
      sellerId,
      catcher: await nameOf(tx, good.caughtBy),
      name: await nameOf(tx, sellerId),
    };
  };
  try {
    return await moving(db, [buyer, sellerId], run);
  } catch (error) {
    // The seller's account was deleted between the look and the lock, and all on their stall with it.
    const [seller] = await db
      .select({ id: players.id })
      .from(players)
      .where(eq(players.id, sellerId));
    if (!seller) throw new Refused('gone');
    throw error;
  }
}

export interface Collected {
  sales: (SaleRow & { name: string | null })[];
  coins: number;
}

/**
 * Pays a player for what was sold off their stall since the last time. Only the room
 * that has them asks, so that what it believes they have and what is saved stay one.
 */
export async function collect(db: Database, who: Who): Promise<Collected> {
  const sellerId = idOf(who);
  const due = and(eq(stallSales.sellerId, sellerId), isNull(stallSales.paidAt));
  // Mostly there is nothing, and nobody need be locked to see that.
  if ((await db.$count(stallSales, due)) === 0) return { sales: [], coins: 0 };
  return moving(db, [who], async (tx) => {
    const paid = await tx.update(stallSales).set({ paidAt: sql`now()` }).where(due).returning();
    paid.sort((a, b) => a.soldAt.getTime() - b.soldAt.getTime());
    let coins = 0;
    const sales: Collected['sales'] = [];
    for (const sale of paid) {
      const got = sale.price - sale.fee;
      if (got > 0) await coinsChange(tx, sellerId, got, `sold off a stall ${sale.id}`);
      coins += got;
      sales.push({ ...sale, name: await nameOf(tx, sale.buyerId) });
    }
    return { sales, coins };
  });
}

export interface OpenGood extends GoodRow {
  name: string;
  /** Who caught it, by the name they have today. */
  catcher: string | null;
}

/** The last things a player sold, the newest first, for their own look back. */
export async function soldLately(
  db: Database,
  playerId: string,
  most: number,
): Promise<Collected['sales']> {
  const rows = await db
    .select({ sale: stallSales, name: players.name })
    .from(stallSales)
    .leftJoin(players, eq(players.id, stallSales.buyerId))
    .where(eq(stallSales.sellerId, playerId))
    .orderBy(desc(stallSales.soldAt))
    .limit(most);
  return rows.map(({ sale, name }) => ({ ...sale, name }));
}

/** The most things looked at for the window, the newest of all: a page is sent no more. */
const MOST_SHOWN = 240;

/** Everything on open stalls, the newest first. */
export async function openStalls(db: Database, rules: StallRules): Promise<OpenGood[]> {
  const rows = await db
    .select({
      good: stallGoods,
      name: players.name,
      catcher: sql<
        string | null
      >`(select c.name from players c where c.id = ${stallGoods.caughtBy})`,
    })
    .from(stallGoods)
    .innerJoin(players, eq(players.id, stallGoods.sellerId))
    .where(and(hangs(rules.hangsDays), standsOpen(sql`${stallGoods.sellerId}`)))
    .orderBy(sql`${stallGoods.createdAt} desc`)
    .limit(MOST_SHOWN);
  return rows.map(({ good, name, catcher }) => ({ ...good, name: name ?? NOBODY_NAMED, catcher }));
}

/** Everybody a player has blocked, or who has blocked them. */
export async function apartFrom(db: Database, playerId: string): Promise<ReadonlySet<string>> {
  const rows = await db
    .select()
    .from(blocks)
    .where(or(eq(blocks.blockerId, playerId), eq(blocks.blockedId, playerId)));
  return new Set(rows.flatMap(({ blockerId, blockedId }) => [blockerId, blockedId]));
}

/** What is on a player's own stall, also what has hung there too long for others to see. */
export const ownStall = (db: Database, playerId: string): Promise<GoodRow[]> =>
  db
    .select()
    .from(stallGoods)
    .where(eq(stallGoods.sellerId, playerId))
    .orderBy(asc(stallGoods.createdAt), asc(stallGoods.id));

/**
 * What each kind of thing went for lately, times what it is worth: the middle of what
 * different players paid, the last of each, once there are enough of them. So nobody
 * makes a price by buying from a friend over and over.
 */
export async function usualRates(
  db: Database,
  { usual }: StallRules,
): Promise<Record<string, number>> {
  const found = (await db.execute(sql`
    select kind || ':' || content_id as thing,
      percentile_cont(0.5) within group (order by price::float8 / worth) as rate
    from (select distinct on (kind, content_id, buyer_id) kind, content_id, price, worth
      from stall_sales where worth > 0 and sold_at > now() - make_interval(days => ${usual.days})
      order by kind, content_id, buyer_id, sold_at desc) last
    group by kind, content_id having count(*) >= ${usual.buyers}`)) as unknown;
  const rows = (Array.isArray(found) ? found : (found as { rows: unknown[] }).rows) as {
    thing: string;
    rate: number;
  }[];
  return Object.fromEntries(rows.map(({ thing, rate }) => [thing, Number(rate)]));
}

/** A fish on a stall as a bag has it. */
export function fishOfGood(good: GoodRow, catcher: string | null | undefined): SavedFish {
  const told = good.fish as ToldFish & { clean: boolean | null; by: string };
  return {
    id: good.itemId ?? good.id,
    fishId: good.contentId,
    grams: told.grams,
    size: told.size,
    clean: told.clean === true,
    favourite: false,
    ...(told.shiny && { shiny: true as const }),
    ...(told.blessed && { blessed: true as const }),
    ...(told.coat && { coat: told.coat }),
    ...(told.by !== 'rod' && { offLine: true as const }),
    ...(good.landedAt && { landedAt: good.landedAt.getTime() }),
    ...(good.tradedAt && {
      tradedAt: good.tradedAt.getTime(),
      catcher: catcher ?? NOBODY_NAMED,
    }),
  };
}
