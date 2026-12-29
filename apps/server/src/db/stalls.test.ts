import { randomUUID } from 'node:crypto';
import { CONTENT } from '@fishly/content/secret';
import type { CaughtFish, TradeThing } from '@fishly/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { audit } from './audit.ts';
import { barKeyOf } from './bars.ts';
import { accountOf } from './characters.ts';
import { cratesOpened, openCrate } from './crates.ts';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import { deleteAccount } from './leaving.ts';
import { LostSeat, Refused, type SeatKey } from './moving.ts';
import { PlayerStore } from './PlayerStore.ts';
import {
  blocks,
  items,
  ledger,
  players,
  sanctions,
  stallGoods,
  stallSales,
  watch,
} from './schema.ts';
import { checkSoundness } from './soundness.ts';
import {
  buyOff,
  collect,
  dealsPast,
  openStalls,
  ownStall,
  putUp,
  type Room,
  type Rules,
  takeBack,
  usualRates,
} from './stalls.ts';
import { addStock } from './stock.ts';
import { flip } from './switches.ts';
import { makeTrade } from './trade.ts';

const SPRAT: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
  shiny: true,
};
const REAL = process.env.FISHLY_TEST_DATABASE_URL;
const RULES: Rules = { stalls: CONTENT.stalls, trading: CONTENT.social.trading };
const ROOM: Room = { capacity: 30, mostBait: 999, mostParts: 999 };
const KEY = barKeyOf('a-test-secret-that-is-long-enough-0123456789');
const PART = CONTENT.parts[0]?.id ?? '';

/** What came of a write: what it gave, or why it was refused. Anything else is thrown. */
const outcome = async (run: Promise<unknown>): Promise<string> => {
  try {
    await run;
    return 'done';
  } catch (error) {
    if (error instanceof Refused) return error.why;
    throw error;
  }
};

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('players’ stalls in the %s database', (kind, open) => {
  let database: OpenDatabase;
  let store: PlayerStore;
  /** Another server's own connection to the same database. */
  let there: OpenDatabase;
  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
    there = REAL && kind === 'real' ? await openPostgres(REAL) : database;
  }, 30_000);
  afterAll(async () => {
    if (there !== database) await there.close();
    await database.close();
  });
  // Whatever a test did, no thing and no coin may have come from nowhere.
  afterEach(async () => {
    expect(await audit(database.db)).toEqual([]);
    expect((await checkSoundness(database.db)).problems).toEqual([]);
  });

  interface Trader extends SeatKey {
    fish: string[];
  }
  /** A player seated here, who has traded for longer than the first days, unless they are new. */
  async function trader({ coins = 5000, fish = 1, isNew = false } = {}): Promise<Trader> {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    await database.db
      .update(players)
      .set({ name: `S${randomUUID().slice(0, 12)}` })
      .where(eq(players.id, id));
    const seat = await store.claim(id);
    const caught = Array.from({ length: fish }, () => randomUUID());
    for (const item of caught) await store.recordCatch(seat, SPRAT, item);
    if (coins > 0) await store.changeCoins(seat, coins, 'test');
    if (!isNew) {
      await database.db.insert(stallSales).values({
        id: randomUUID(),
        sellerId: id,
        buyerId: randomUUID(),
        kind: 'bait',
        contentId: 'once',
        count: 1,
        price: 1,
        fee: 1,
        worth: 1,
        soldAt: sql`now() - interval '40 days'`,
        paidAt: sql`now()`,
      });
    }
    return { ...seat, fish: caught };
  }
  const coinsOf = async (who: SeatKey): Promise<number> => (await store.load(who.playerId)).coins;
  const fishOf = async (who: SeatKey): Promise<string[]> =>
    (await store.load(who.playerId)).fish.map(({ id }) => id);
  const fishThing = (who: Trader): TradeThing => ({ kind: 'fish', id: who.fish[0] ?? '' });
  /** Puts a thing up, the fish unless another is given, and says by which id. */
  async function up(who: Trader, price = 400, thing = fishThing(who), worth = 300) {
    const id = randomUUID();
    await putUp(database.db, who, { id, thing, price, worth }, RULES);
    return id;
  }
  const buy = (who: SeatKey, id: string, price = 400, room = ROOM, db = database.db) =>
    outcome(buyOff(db, who, { id, price, room }, RULES));

  it('sells a fish: out of one bag, over the stall, into the other, and a tenth to nobody', async () => {
    const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
    const id = await up(seller);
    expect(await fishOf(seller)).toEqual([]);
    expect(await buy(buyer, id)).toBe('done');
    expect(await fishOf(buyer)).toEqual(seller.fish);
    const saved = await store.load(buyer.playerId);
    expect(saved.fish[0]).toMatchObject({ grams: 55, shiny: true });
    expect(saved.fish[0]?.catcher).toBe((await store.load(seller.playerId)).name);
    // It counts for nobody's book, and must rest a day.
    expect(saved.book).toEqual(
      expect.not.arrayContaining([expect.objectContaining({ shiny: 1 })]) as never,
    );
    expect(await outcome(up(buyer, 400, { kind: 'fish', id: seller.fish[0] ?? '' }))).toBe(
      'unknown',
    );
    expect(await coinsOf(buyer)).toBe(4600);
    // The seller has theirs once a room of theirs asks for it, and once only.
    expect(await coinsOf(seller)).toBe(5000);
    const paid = await Promise.all([collect(database.db, seller), collect(there.db, seller)]);
    expect(paid.map(({ coins }) => coins).sort((a, b) => a - b)).toEqual([0, 360]);
    expect(paid.flatMap(({ sales }) => sales)).toMatchObject([
      { price: 400, fee: 40, name: saved.name },
    ]);
    expect(await coinsOf(seller)).toBe(5360);
    expect((await collect(database.db, seller)).coins).toBe(0);
  });

  it('has one buyer of two at once, and neither pays for nothing', async () => {
    const seller = await trader();
    const [one, two] = [await trader({ fish: 0 }), await trader({ fish: 0 })];
    const id = await up(seller);
    const said = await Promise.all([buy(one, id), buy(two, id, 400, ROOM, there.db)]);
    expect(said.sort()).toEqual(['done', 'gone']);
    expect((await fishOf(one)).length + (await fishOf(two)).length).toBe(1);
    expect((await coinsOf(one)) + (await coinsOf(two))).toBe(9600);
    expect((await collect(database.db, seller)).coins).toBe(360);
  });

  it('is either bought or taken back, never both, when both come at once', async () => {
    for (let i = 0; i < 4; i++) {
      const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
      const id = await up(seller);
      const back = (): Promise<string> => outcome(takeBack(database.db, seller, id, ROOM));
      const both =
        i % 2 === 0 ? [buy(buyer, id, 400, ROOM, there.db), back()] : [back(), buy(buyer, id)];
      expect((await Promise.all(both)).sort()).toEqual(['done', 'gone']);
      const [sellers, buyers] = [await fishOf(seller), await fishOf(buyer)];
      expect(sellers.length + buyers.length).toBe(1);
      expect(await coinsOf(buyer)).toBe(buyers.length === 1 ? 4600 : 5000);
      expect((await collect(database.db, seller)).coins).toBe(buyers.length === 1 ? 360 : 0);
    }
  });

  it('is bought once, also when the same page asks twice', async () => {
    const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
    const id = await up(seller);
    expect((await Promise.all([buy(buyer, id), buy(buyer, id)])).sort()).toEqual(['done', 'gone']);
    expect(await coinsOf(buyer)).toBe(4600);
  });

  it('lets two sell to each other at the same moment', async () => {
    const [a, b] = [await trader(), await trader()];
    const [mine, theirs] = [await up(a), await up(b)];
    expect(await Promise.all([buy(b, mine), buy(a, theirs, 400, ROOM, there.db)])).toEqual([
      'done',
      'done',
    ]);
    expect([await fishOf(a), await fishOf(b)]).toEqual([b.fish, a.fish]);
  });

  it('changes nothing for a buyer without the coins or the room, or with one already', async () => {
    const [seller, buyer] = [await trader(), await trader({ coins: 399 })];
    await store.buyItem(seller, 'bobber', 'bath-duck', 10);
    await store.buyBait(seller, 'lugworm', 20, 1);
    await database.db.transaction((tx) => addStock(tx, seller.playerId, { [PART]: 5 }, 'test'));
    const fish = await up(seller);
    const bobber = await up(seller, 100, { kind: 'bobber', id: 'bath-duck' });
    const bait = await up(seller, 100, { kind: 'bait', id: 'lugworm', count: 20 });
    const part = await up(seller, 100, { kind: 'part', id: PART, count: 5 });
    expect(await buy(buyer, fish)).toBe('coins');
    expect(await buy(buyer, fish, 400, { ...ROOM, capacity: 1 })).toBe('bag');
    expect(await buy(buyer, bait, 100, { ...ROOM, mostBait: 19 })).toBe('bait box');
    expect(await buy(buyer, part, 100, { ...ROOM, mostParts: 4 })).toBe('pouch');
    await store.buyItem(buyer, 'bobber', 'bath-duck', 10);
    expect(await buy(buyer, bobber, 100)).toBe('owned');
    expect(await ownStall(database.db, seller.playerId)).toHaveLength(4);
    expect(await coinsOf(buyer)).toBe(389);
    // With room, all of it comes over.
    expect([await buy(buyer, bait, 100), await buy(buyer, part, 100)]).toEqual(['done', 'done']);
    const saved = await store.load(buyer.playerId);
    expect([saved.baits.lugworm, saved.stock[PART]?.count]).toEqual([20, 5]);
  });

  it('gives back exactly what was put up, and says so if there is no room', async () => {
    const seller = await trader();
    const all = async () => ({ ...(await store.load(seller.playerId)), hall: undefined });
    const before = await all();
    const id = await up(seller);
    expect(await outcome(takeBack(database.db, seller, id, { ...ROOM, capacity: 0 }))).toBe('bag');
    expect(await outcome(takeBack(database.db, seller, id, ROOM))).toBe('done');
    expect(await all()).toEqual(before);
    // Nobody takes another's.
    const again = await up(seller);
    expect(await outcome(takeBack(database.db, await trader(), again, ROOM))).toBe('gone');
  });

  it('refuses a price that was changed, one’s own things, and anything under the counter', async () => {
    const [seller, buyer] = [await trader({ fish: 7 }), await trader({ fish: 0 })];
    const id = await up(seller);
    expect(await buy(buyer, id, 399)).toBe('changed');
    expect(await buy(seller, id)).toBe('own');
    expect(await buy(buyer, randomUUID())).toBe('gone');
    for (const fish of seller.fish.slice(1, 6)) await up(seller, 400, { kind: 'fish', id: fish });
    const seventh = { kind: 'fish', id: seller.fish[6] ?? '' } as const;
    expect(await outcome(up(seller, 400, seventh))).toBe('full');
    await database.db
      .update(stallGoods)
      .set({ createdAt: sql`now() - interval '31 days'` })
      .where(eq(stallGoods.id, id));
    expect(await buy(buyer, id)).toBe('gone');
    expect(await outcome(takeBack(database.db, seller, id, ROOM))).toBe('done');
  });

  it('puts up nothing that is not theirs to give', async () => {
    const seller = await trader({ fish: 2 });
    const [kept = '', placed = ''] = seller.fish;
    await store.setFavourite(seller, kept, true);
    await database.db.update(items).set({ tankId: 'first' }).where(eq(items.id, placed));
    for (const thing of [
      { kind: 'fish', id: kept },
      { kind: 'fish', id: placed },
      { kind: 'fish', id: (await trader()).fish[0] ?? '' },
      { kind: 'bobber', id: 'bath-duck' },
      { kind: 'bait', id: 'lugworm', count: 1 },
      { kind: 'part', id: PART, count: 1 },
    ] as const) {
      expect(await outcome(up(seller, 100, thing)), thing.kind).toBe('unknown');
    }
    await database.db.update(items).set({ tankId: null }).where(eq(items.id, placed));
  });

  it('shuts the stall of whoever is blocked, limited, held or leaving', async () => {
    const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
    const id = await up(seller);
    const seen = async (): Promise<boolean> =>
      (await openStalls(database.db, RULES.stalls)).some((good) => good.id === id);
    expect(await seen()).toBe(true);
    for (const [blockerId, blockedId] of [
      [seller.playerId, buyer.playerId],
      [buyer.playerId, seller.playerId],
    ] as const) {
      await database.db
        .insert(blocks)
        .values({ blockerId: accountOf(blockerId), blockedId: accountOf(blockedId) });
      expect(await buy(buyer, id)).toBe('gone');
      await database.db.delete(blocks).where(eq(blocks.blockerId, accountOf(blockerId)));
    }
    const { playerId } = seller;
    await flip(database.db, 'limits', false);
    await database.db.insert(watch).values({ playerId, state: 'limited', signs: [] });
    expect([await buy(buyer, id), await seen()]).toEqual(['gone', false]);
    await database.db.delete(watch).where(eq(watch.playerId, playerId));
    await flip(database.db, 'limits', true);
    await database.db.insert(sanctions).values({
      id: randomUUID(),
      accountId: accountOf(playerId),
      playerId,
      kind: 'suspension',
      why: 'cheating',
      until: sql`now() + interval '1 day'`,
    });
    expect([await buy(buyer, id), await seen()]).toEqual(['gone', false]);
    await database.db.delete(sanctions).where(eq(sanctions.playerId, playerId));
    await database.db
      .update(players)
      .set({ leavesAt: sql`now() + interval '9 days'` })
      .where(eq(players.id, playerId));
    expect([await buy(buyer, id), await seen()]).toEqual(['gone', false]);
    await database.db.update(players).set({ leavesAt: null }).where(eq(players.id, playerId));
    expect(await buy(buyer, id)).toBe('done');
  });

  it('sells or is gone, when the seller’s account is deleted at that moment', async () => {
    for (let i = 0; i < 4; i++) {
      const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
      const id = await up(seller);
      const { accountId } = await store.load(seller.playerId);
      const leave = (): Promise<string> => outcome(deleteAccount(database.db, accountId, KEY));
      const both =
        i % 2 === 0 ? [buy(buyer, id, 400, ROOM, there.db), leave()] : [leave(), buy(buyer, id)];
      const said = await Promise.all(both);
      const bought = said[i % 2 === 0 ? 0 : 1] === 'done';
      expect(await fishOf(buyer)).toEqual(bought ? seller.fish : []);
      expect(await coinsOf(buyer)).toBe(bought ? 4600 : 5000);
      expect(await database.db.$count(stallGoods, eq(stallGoods.id, id))).toBe(0);
      expect(await database.db.$count(stallSales, eq(stallSales.sellerId, seller.playerId))).toBe(
        0,
      );
    }
  });

  it('holds new traders to what a first week allows, on both sides, trades counted in', async () => {
    const seller = await trader({ fish: 6 });
    const fresh = await trader({ isNew: true, coins: 100_000, fish: 2 });
    const dear = await up(seller, 50_000);
    expect(await buy(fresh, dear, 50_000)).toBe('worth');
    // Under what it is worth is a gift as well.
    expect(await outcome(up(fresh, 10, fishThing(fresh), 5000))).toBe('worth');
    // What they gave in a trade today is gone from it.
    const other = await trader();
    const gives = (who: SeatKey, fish: string[], worth: number) => ({
      ...who,
      fish,
      bobbers: [],
      bait: {},
      parts: {},
      told: { fish: fish.map((id) => ({ id })) as never, things: [] },
      worth,
      capacity: 30,
      most: 30,
    });
    await makeTrade(database.db, {
      id: randomUUID(),
      sides: [gives(fresh, [fresh.fish[1] ?? ''], 700), gives(other, other.fish, 0)],
      keepHours: 24,
      mostBait: 999,
      mostParts: 999,
    });
    const over = await up(seller, 600, { kind: 'fish', id: seller.fish[1] ?? '' }, 300);
    expect(await buy(fresh, over, 600)).toBe('worth');
    expect(await dealsPast(database.db, fresh.playerId)).toMatchObject({ givenToday: 700 });
    // And five things a day.
    for (const fish of seller.fish.slice(2, 6)) {
      const id = await up(seller, 300, { kind: 'fish', id: fish });
      expect(await buy(fresh, id, 300)).toBe('done');
    }
    await store.buyBait(seller, 'lugworm', 2, 1);
    const last: string[] = [];
    for (const _ of [1, 2])
      last.push(await up(seller, 10, { kind: 'bait', id: 'lugworm', count: 1 }, 10));
    expect(await buy(fresh, last[0] ?? '', 10)).toBe('done');
    expect(await buy(fresh, last[1] ?? '', 10)).toBe('day');
  });

  it('writes nothing for a page that lost its player to another', async () => {
    const [seller, buyer] = [await trader(), await trader({ fish: 0 })];
    const id = await up(seller);
    const newer = await store.claim(buyer.playerId, { patience: 0 });
    await expect(
      buyOff(database.db, buyer, { id, price: 400, room: ROOM }, RULES),
    ).rejects.toBeInstanceOf(LostSeat);
    expect(await buy(newer, id)).toBe('done');
  });

  it('says what a thing usually goes for once five players paid it, and friends cannot make a price', async () => {
    const thing = `bait-${randomUUID().slice(0, 8)}`;
    const sale = (buyerId: string, price: number) => ({
      id: randomUUID(),
      sellerId: randomUUID(),
      buyerId,
      kind: 'bait',
      contentId: thing,
      count: 1,
      price,
      fee: 1,
      worth: 100,
      paidAt: sql`now()`,
    });
    const friend = randomUUID();
    await database.db
      .insert(stallSales)
      .values(Array.from({ length: 20 }, () => sale(friend, 90_000)));
    const rate = async () => (await usualRates(database.db, RULES.stalls))[`bait:${thing}`];
    expect(await rate()).toBeUndefined();
    await database.db
      .insert(stallSales)
      .values([110, 120, 130, 140].map((price) => sale(randomUUID(), price)));
    expect(await rate()).toBeCloseTo(1.3);
  });

  it('opens crates for coins until the best is had and all are, and no two at once draw the same', async () => {
    const [crate] = CONTENT.crates;
    if (!crate) throw new Error('No crate');
    const who = await trader({ coins: crate.price * crate.holds.length });
    const looks = async (): Promise<string[]> =>
      (
        await database.db
          .select({ id: items.contentId })
          .from(items)
          .where(sql`${items.playerId} = ${who.playerId} and ${items.kind} = 'look'`)
      ).map(({ id }) => id);
    const opens = (opened: number, db = database.db): Promise<string> =>
      outcome(openCrate(db, who, crate, opened, 0));
    expect((await Promise.all([opens(0), opens(0, there.db)])).sort()).toEqual(['changed', 'done']);
    for (let i = 1; i < crate.sure; i++) expect(await opens(i)).toBe('done');
    expect(await looks()).toContain(crate.best);
    for (let i = crate.sure; i < crate.holds.length; i++) expect(await opens(i)).toBe('done');
    expect(new Set(await looks()).size).toBe(crate.holds.length);
    expect(await coinsOf(who)).toBe(0);
    expect(await opens(crate.holds.length)).toBe('empty');
    expect(await cratesOpened(database.db, who.playerId)).toEqual({ [crate.id]: 8 });
    const poor = await trader({ coins: crate.price - 1 });
    expect(await outcome(openCrate(database.db, poor, crate, 0, 0.5))).toBe('coins');
    expect(await cratesOpened(database.db, poor.playerId)).toEqual({});
    expect(await database.db.$count(ledger, eq(ledger.playerId, poor.playerId))).toBe(1);
  });
});
