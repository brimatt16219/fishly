import type { StallRules } from '@fishly/content';
import { oddSale, type Told } from '@fishly/shared';
import type { SalesView, SaleView } from '@fishly/shared/owner';
import { and, desc, gt, inArray, sql } from 'drizzle-orm';
import { givenInWords } from '../owner/words.ts';
import type { Database } from './database.ts';
import { players, stallSales } from './schema.ts';
import type { SaleRow } from './stalls.ts';

/**
 * Sales at the stalls for the owner to look at: far over or under what a thing counts
 * as, which may be coins changing hands for real money or between two accounts of one
 * person; and the same two players again and again. It only shows. Nobody is held for it.
 */

const DAYS = 30;
const MOST = 100;

/** What was sold, in words. */
export function soldInWords(
  { kind, contentId, count, fish, itemId }: SaleRow,
  ids = false,
): string {
  const told =
    kind === 'fish'
      ? { fish: [{ ...(fish as object), id: itemId, fishId: contentId }], things: [] }
      : { fish: [], things: [{ kind, id: contentId, count }] };
  return givenInWords(told as unknown as Told, ids).join(', ');
}

export async function readOddSales(db: Database, rules: StallRules): Promise<SalesView> {
  const { times, coins, pair } = rules.odd;
  const lately = gt(stallSales.soldAt, sql`now() - make_interval(days => ${DAYS})`);
  const { price, worth, sellerId, buyerId } = stallSales;
  // The same as `oddSale`, so that not every sale need be read; that has the last word below.
  const isOdd = sql`((${price} >= ${worth} * ${times} and ${price} - ${worth} >= ${coins})
    or (${price} * ${times} <= ${worth} and ${worth} - ${price} >= ${coins}))`;
  const [sums] = await db
    .select({
      sales: sql<number>`count(*)::int`,
      coins: sql<number>`coalesce(sum(${price}), 0)::float8`,
      fee: sql<number>`coalesce(sum(${stallSales.fee}), 0)::float8`,
    })
    .from(stallSales)
    .where(lately);
  const rows = await db
    .select()
    .from(stallSales)
    .where(and(lately, isOdd))
    .orderBy(desc(stallSales.soldAt))
    .limit(MOST);
  const pairs = await db
    .select({
      sellerId,
      buyerId,
      sales: sql<number>`count(*)::int`,
      coins: sql<number>`sum(${price})::float8`,
      beyond: sql<number>`sum(${price} - ${worth})::float8`,
    })
    .from(stallSales)
    .where(lately)
    .groupBy(sellerId, buyerId)
    .having(sql`count(*) >= ${pair}`)
    .orderBy(sql`abs(sum(${price} - ${worth})) desc`)
    .limit(MOST);
  const ids = [...new Set([...rows, ...pairs].flatMap((one) => [one.sellerId, one.buyerId]))];
  const named =
    ids.length > 0
      ? await db
          .select({ id: players.id, name: players.name })
          .from(players)
          .where(inArray(players.id, ids))
      : [];
  const who = (id: string): SaleView['seller'] => {
    const found = named.find((one) => one.id === id);
    return found
      ? { playerId: id, name: found.name ?? 'Unnamed player' }
      : { name: 'Somebody who has left' };
  };
  return {
    days: DAYS,
    sales: sums?.sales ?? 0,
    coins: sums?.coins ?? 0,
    fee: sums?.fee ?? 0,
    odd: rows.flatMap((row) => {
      const why = oddSale(row, rules);
      if (!why) return [];
      return {
        id: row.id,
        at: row.soldAt.getTime(),
        seller: who(row.sellerId),
        buyer: who(row.buyerId),
        what: soldInWords(row),
        price: row.price,
        worth: row.worth,
        why,
      };
    }),
    pairs: pairs.map((one) => ({
      seller: who(one.sellerId),
      buyer: who(one.buyerId),
      sales: one.sales,
      coins: one.coins,
      beyond: one.beyond,
    })),
  };
}
