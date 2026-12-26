import type { Told } from '@fishly/shared';
import { desc, eq, inArray, or, sql } from 'drizzle-orm';
import { soldInWords } from '../db/oddSales.ts';
import { players, stallSales, trades } from '../db/schema.ts';
import { givenInWords } from '../owner/words.ts';
import { openLiveDatabase, stamp } from './liveDatabase.ts';

/**
 * `pnpm trades <player name or item id>`: a player's trades, or every trade a
 * thing went through, newest first and in plain words, and then the sales at stalls. The log is never
 * changed. When somebody was cheated, nothing is ever given a second time;
 * the very same thing may be moved back by hand, with a line of its own here.
 */
const wanted = process.argv[2] ?? '';
const isId = /^[0-9a-f-]{36}$/.test(wanted);
const database = await openLiveDatabase();
try {
  const { db } = database;
  const [player] = isId
    ? []
    : await db
        .select({ id: players.id })
        .from(players)
        .where(sql`lower(${players.name}) = lower(${wanted})`);
  if (!isId && !player) {
    console.log(`Give a player's name or the id of a thing. There is no player "${wanted}".`);
  } else {
    const which = player
      ? or(eq(trades.aId, player.id), eq(trades.bId, player.id))
      : sql`${trades.itemIds} @> array[${wanted}]::uuid[]`;
    const rows = await db
      .select()
      .from(trades)
      .where(which)
      .orderBy(desc(trades.madeAt))
      .limit(200);
    const sales = await db
      .select()
      .from(stallSales)
      .where(
        player
          ? or(eq(stallSales.sellerId, player.id), eq(stallSales.buyerId, player.id))
          : eq(stallSales.itemId, wanted),
      )
      .orderBy(desc(stallSales.soldAt))
      .limit(200);
    const ids = [
      ...new Set([
        ...rows.flatMap(({ aId, bId }) => [aId, bId]),
        ...sales.flatMap(({ sellerId, buyerId }) => [sellerId, buyerId]),
      ]),
    ];
    const named =
      ids.length > 0 ? await db.select().from(players).where(inArray(players.id, ids)) : [];
    const nameOf = (id: string): string =>
      named.find((one) => one.id === id)?.name ?? `a player who is gone (${id})`;
    if (rows.length === 0) console.log('No trades.');
    for (const { id, aId, bId, gaveA, gaveB, worthA, worthB, madeAt } of rows) {
      console.log(`\n${stamp(madeAt)}  ${id}`);
      for (const [who, gave, worth] of [
        [aId, gaveA, worthA],
        [bId, gaveB, worthB],
      ] as const) {
        console.log(`  ${nameOf(who)} gave about ${worth.toLocaleString('en-GB')} coins' worth:`);
        for (const line of givenInWords(gave as Told, true)) console.log(`    ${line}`);
      }
    }
    if (sales.length > 0) console.log('\nAt stalls:');
    for (const sale of sales) {
      const [price, worth] = [sale.price, sale.worth].map((one) => one.toLocaleString('en-GB'));
      console.log(
        `${stamp(sale.soldAt)}  ${nameOf(sale.buyerId)} paid ${nameOf(sale.sellerId)} ${price} for ${soldInWords(sale, true)}, worth about ${worth}`,
      );
    }
  }
} finally {
  await database.close();
}
