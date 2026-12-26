import { randomUUID } from 'node:crypto';
import type { CaughtFish } from '@fishly/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { audit, IMPOSSIBLE } from './audit.ts';
import { type Database, type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import { LostSeat, type SeatKey } from './moving.ts';
import { PlayerStore } from './PlayerStore.ts';
import { bait, items, ledger, players, stock, trades } from './schema.ts';
import { addStock } from './stock.ts';
import { type Deal, type Giving, makeTrade, pastTrades, Refused, tradeHistory } from './trade.ts';

const SPRAT: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
};
const REAL = process.env.FISHLY_TEST_DATABASE_URL;

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('a trade in the %s database', (kind, open) => {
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
  // Whatever a test did, none of the things that cannot be may have come about.
  afterEach(async () => {
    expect(
      (await audit(database.db)).filter(({ what }) => !what.startsWith('more trades')),
    ).toEqual([]);
  });

  interface Trader extends SeatKey {
    fish: string[];
  }
  /** A player seated here, with so many fish, some bait and a bobber. */
  async function trader(fish = 2, name?: string): Promise<Trader> {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    if (name) await database.db.update(players).set({ name }).where(eq(players.id, id));
    const seat = await store.claim(id);
    const caught = Array.from({ length: fish }, () => randomUUID());
    for (const item of caught) await store.recordCatch(seat, SPRAT, item);
    await store.changeCoins(seat, 100, 'test');
    await store.buyBait(seat, 'lugworm', 30, 10);
    return { ...seat, fish: caught };
  }

  const gives = ({ playerId, key }: Trader, more: Partial<Giving> = {}): Giving => ({
    playerId,
    key,
    fish: [],
    bobbers: [],
    bait: {},
    parts: {},
    told: { fish: (more.fish ?? []).map((id) => ({ id })) as never, things: [] },
    worth: 10,
    capacity: 30,
    most: 30,
    ...more,
  });
  const deal = (a: Giving, b: Giving, id: string = randomUUID()): Deal => ({
    id,
    sides: [a, b],
    keepHours: 24,
    mostBait: 999,
    mostParts: 999,
  });

  /** Everything two players own, for comparing before and after. */
  async function owned(...all: SeatKey[]) {
    const ids = all.map(({ playerId }) => playerId);
    return Promise.all(
      ids.map(async (id) => ({
        items: (await database.db.select().from(items).where(eq(items.playerId, id)))
          .map((item) => `${item.kind} ${item.contentId} ${item.id}`)
          .sort(),
        bait: (await database.db.select().from(bait).where(eq(bait.playerId, id))).map(
          ({ baitId, count }) => `${baitId} ${count}`,
        ),
        coins: (await store.load(id)).coins,
        trades: (await tradeHistory(database.db, id)).today,
      })),
    );
  }

  it('moves everything both ways at once, with who caught each fish, and logs it', async () => {
    const [a, b] = [await trader(2, `Ann${Date.now() % 1e6}`), await trader(1)];
    await store.buyItem(a, 'bobber', 'bath-duck', 10);
    const [first = '', second = ''] = a.fish;
    const made = deal(
      gives(a, { fish: [first], bobbers: ['bath-duck'], bait: { lugworm: 30 }, worth: 300 }),
      gives(b, { fish: b.fish, bait: { lugworm: 5 }, worth: 7 }),
    );
    expect(await makeTrade(database.db, made)).toBe('made');
    const [ann, bob] = [await store.load(a.playerId), await store.load(b.playerId)];
    expect(ann.fish.map(({ id }) => id).sort()).toEqual([second, ...b.fish].sort());
    expect(bob.fish.map(({ id }) => id)).toEqual([first]);
    expect(bob.fish[0]?.catcher).toBe(ann.name);
    expect(ann.fish.find(({ id }) => id === b.fish[0])?.catcher).toBe('another angler');
    expect([ann.baits.lugworm, bob.baits.lugworm]).toEqual([5, 55]);
    expect([ann.bobbers, bob.bobbers]).toEqual([[], ['bath-duck']]);
    // Nothing of it counts for the book, XP or coins.
    expect(bob.book).toHaveLength(1);
    expect([ann.coins, bob.coins]).toEqual([80, 90]);
    const [line] = await pastTrades(database.db, b.playerId);
    expect(line).toMatchObject({ id: made.id, name: ann.name, otherId: a.playerId });
    expect(line?.got.fish.map(({ id }) => id)).toEqual([first]);
    expect(await tradeHistory(database.db, a.playerId)).toMatchObject({
      today: 1,
      givenToday: 293,
    });
    expect(await tradeHistory(database.db, b.playerId)).toMatchObject({ givenToday: -293 });
  });

  it('keeps who caught it first, when a fish goes on to somebody else', async () => {
    const [a, b, c] = [await trader(1, `Cat${Date.now() % 1e6}`), await trader(1), await trader(1)];
    const [item = ''] = a.fish;
    await makeTrade(database.db, deal(gives(a, { fish: a.fish }), gives(b, { fish: b.fish })));
    await database.db
      .update(items)
      .set({ tradedAt: sql`now() - interval '25 hours'` })
      .where(eq(items.id, item));
    await makeTrade(database.db, deal(gives(b, { fish: [item] }), gives(c, { fish: c.fish })));
    const [fish] = (await store.load(c.playerId)).fish;
    expect([fish?.id, fish?.catcher]).toEqual([item, (await store.load(a.playerId)).name]);
  });

  it('changes nothing at all when anything about it is not so', async () => {
    const [a, b] = [await trader(3), await trader(1)];
    const [plain = '', liked = '', tank = ''] = a.fish;
    await store.setFavourite(a, liked, true);
    await store.moveFish(a, tank, 'first-light');
    await store.buyItem(a, 'bobber', 'bath-duck', 10);
    await store.buyItem(b, 'bobber', 'bath-duck', 10);
    const back = { fish: b.fish };
    const before = await owned(a, b);
    const cases: [string, Giving, Giving][] = [
      ['fish', gives(a, { fish: [randomUUID()] }), gives(b, back)],
      // Somebody else’s, a favourite, and one in a tank; each beside one that is fine.
      ['fish', gives(a, { fish: [plain, b.fish[0] ?? ''] }), gives(b)],
      ['fish', gives(a, { fish: [plain, liked] }), gives(b, back)],
      ['fish', gives(a, { fish: [plain, tank] }), gives(b, back)],
      ['bobber', gives(a, { fish: [plain], bobbers: ['paper-boat'] }), gives(b, back)],
      ['bait', gives(a, { fish: [plain], bait: { lugworm: 31 } }), gives(b, back)],
      ['bait', gives(a, { fish: [plain], bait: { lugworm: -5 } }), gives(b, back)],
      ['bait', gives(a, { fish: [plain], bait: { lugworm: 0.5 } }), gives(b, back)],
      [
        'bag',
        gives(a, { fish: [plain], capacity: 1 }),
        gives(b, { bait: { lugworm: 1 }, capacity: 1 }),
      ],
      ['day', gives(a, { fish: [plain], most: 0 }), gives(b, back)],
      ['worth', gives(a, { fish: [plain], worth: 5000, mostWorth: 900 }), gives(b, back)],
    ];
    for (const [why, x, y] of cases) {
      const failed = await makeTrade(database.db, deal(x, y)).catch((error: unknown) => error);
      expect(failed, why).toBeInstanceOf(Refused);
      expect((failed as Refused).why).toBe(why);
      expect(await owned(a, b)).toEqual(before);
    }
    // A bobber the other has already, and a bait box that would run over.
    await expect(
      makeTrade(database.db, deal(gives(a, { bobbers: ['bath-duck'] }), gives(b, back))),
    ).rejects.toThrow();
    await expect(
      makeTrade(database.db, {
        ...deal(gives(a, { bait: { lugworm: 5 } }), gives(b, back)),
        mostBait: 32,
      }),
    ).rejects.toThrow('bait box');
    expect(await owned(a, b)).toEqual(before);
  });

  it('moves crafting parts from pouch to pouch, and never more than there are or fit', async () => {
    const [a, b] = [await trader(1), await trader(1)];
    await database.db.transaction((tx) => addStock(tx, a.playerId, { 'sea-oak': 9 }, 'test'));
    const back = { fish: b.fish };
    const give = (count: number) =>
      makeTrade(database.db, deal(gives(a, { parts: { 'sea-oak': count } }), gives(b, back)));
    await expect(give(10)).rejects.toThrow('part');
    await database.db.transaction((tx) => addStock(tx, b.playerId, { 'sea-oak': 995 }, 'test'));
    await expect(give(5)).rejects.toThrow('pouch');
    expect(await give(4)).toBe('made');
    const count = async (who: SeatKey) => (await store.load(who.playerId)).stock['sea-oak']?.count;
    expect([await count(a), await count(b)]).toEqual([5, 999]);
    expect((await store.load(a.playerId)).fish).toHaveLength(2);
  });

  it('does not pass on a fish that was just traded', async () => {
    const [a, b, c] = [await trader(1), await trader(1), await trader(1)];
    await makeTrade(database.db, deal(gives(a, { fish: a.fish }), gives(b, { fish: b.fish })));
    await expect(
      makeTrade(database.db, deal(gives(b, { fish: a.fish }), gives(c, { fish: c.fish }))),
    ).rejects.toThrow(Refused);
  });

  it('is made once, though it is sent twice, one after the other or at the same moment', async () => {
    const [a, b] = [await trader(1), await trader(1)];
    const once = deal(
      gives(a, { fish: a.fish, bait: { lugworm: 10 } }),
      gives(b, { fish: b.fish }),
    );
    const said = await Promise.all([
      makeTrade(database.db, once),
      makeTrade(there.db, once),
      makeTrade(database.db, once),
    ]);
    expect(said.sort()).toEqual(['again', 'again', 'made']);
    expect(await makeTrade(database.db, once)).toBe('again');
    expect((await store.load(b.playerId)).baits.lugworm).toBe(40);
    expect(await database.db.$count(trades, eq(trades.id, once.id))).toBe(1);
  });

  it('is refused whole when another server has one of the two', async () => {
    const [a, b] = [await trader(1), await trader(1)];
    const before = await owned(a, b);
    const elsewhere = await new PlayerStore(there.db).claim(b.playerId, { patience: 0 });
    const failed = await makeTrade(
      database.db,
      deal(gives(a, { fish: a.fish }), gives(b, { fish: b.fish })),
    ).catch((error: unknown) => error);
    expect(failed).toBeInstanceOf(LostSeat);
    expect((failed as LostSeat).playerId).toBe(b.playerId);
    expect(await owned(a, b)).toEqual(before);
    // Over there the player has everything still, and may trade it.
    await makeTrade(
      there.db,
      deal(gives({ ...b, ...elsewhere }, { fish: b.fish }), gives(a, { fish: a.fish })),
    );
  });

  it('leaves the database as it was when it fails after any one of its statements', async () => {
    const [a, b] = [await trader(1), await trader(1)];
    await store.buyItem(a, 'bobber', 'bath-duck', 10);
    const whole = () =>
      deal(
        gives(a, { fish: a.fish, bobbers: ['bath-duck'], bait: { lugworm: 3 } }),
        gives(b, { fish: b.fish, bait: { lugworm: 1 } }),
      );
    const before = await owned(a, b);
    let failedAt = 0;
    for (let at = 1; at < 40; at++) {
      const done = await makeTrade(breaking(database.db, at), whole()).then(
        () => true,
        () => false,
      );
      if (done) break;
      failedAt = at;
      expect(await owned(a, b)).toEqual(before);
    }
    // The lock, the log, two counts, fish, bobber and bait both ways: each was tried.
    expect(failedAt).toBeGreaterThan(8);
    expect((await owned(a, b)).map((one) => one.trades)).toEqual([1, 1]);
  });

  it('gives one fish to one of two who want it at the same moment', async () => {
    const [a, b, c] = [await trader(1), await trader(1), await trader(1)];
    const made = await Promise.allSettled([
      makeTrade(database.db, deal(gives(a, { fish: a.fish }), gives(b, { fish: b.fish }))),
      makeTrade(there.db, deal(gives(a, { fish: a.fish }), gives(c, { fish: c.fish }))),
    ]);
    expect(made.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
    expect(await database.db.$count(items, eq(items.id, a.fish[0] ?? ''))).toBe(1);
  });

  it('never waits for ever, with many trades of the same people crossing each other', async () => {
    const [a, b] = [await trader(12), await trader(12)];
    await Promise.all(
      a.fish.map((fish, i) => {
        const [x, y] = [gives(a, { fish: [fish] }), gives(b, { fish: [b.fish[i] ?? ''] })];
        const db = i % 3 === 0 ? there.db : database.db;
        return makeTrade(db, i % 2 ? deal(x, y) : deal(y, x));
      }),
    );
    const [ann, bob] = [await store.load(a.playerId), await store.load(b.playerId)];
    expect(ann.fish.map(({ id }) => id).sort()).toEqual([...b.fish].sort());
    expect(bob.fish.map(({ id }) => id).sort()).toEqual([...a.fish].sort());
  }, 20_000);

  it('cannot be crossed by a sale of what is in it', async () => {
    const [a, b] = [await trader(1), await trader(1)];
    const [sold, made] = await Promise.allSettled([
      store.sellFish(a, a.fish, 7),
      makeTrade(there.db, deal(gives(a, { fish: a.fish }), gives(b, { fish: b.fish }))),
    ]);
    expect([sold, made].filter(({ status }) => status === 'fulfilled')).toHaveLength(1);
    const { coins } = await store.load(a.playerId);
    expect(coins).toBe(sold.status === 'fulfilled' ? 97 : 90);
  });
});

/** A database that fails at the `at`-th statement of a transaction, as when it goes away in the middle. */
function breaking(db: Database, at: number): Database {
  let count = 0;
  const failing = <T extends object>(target: T): T =>
    new Proxy(target, {
      get(from, name) {
        const value = Reflect.get(from, name);
        if (typeof value !== 'function') return value;
        return (...given: unknown[]) => {
          if (
            ['select', 'insert', 'update', 'delete', 'execute', '$count'].includes(String(name))
          ) {
            count++;
            if (count === at) throw new Error('The database went away');
          }
          return value.apply(from, given);
        };
      },
    });
  return new Proxy(db, {
    get(from, name) {
      if (name !== 'transaction') return Reflect.get(from, name);
      return (run: (tx: object) => Promise<unknown>) => from.transaction((tx) => run(failing(tx)));
    },
  });
}

describe('the daily look for what cannot be', () => {
  let database: OpenDatabase;
  let store: PlayerStore;
  beforeAll(async () => {
    database = await openDatabase();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(() => database.close());

  it('finds each fault, and no other', async () => {
    const player = async () => (await store.devPlayer(randomUUID(), 'driftwood-rod')).id;
    const what = async () => (await audit(database.db)).map((found) => found.what);
    const names = Object.keys(IMPOSSIBLE);
    expect(await what()).toEqual([]);

    const rich = await player();
    await store.changeCoins(rich, 5, 'test');
    await database.db.update(players).set({ coins: 500 }).where(eq(players.id, rich));
    expect(await what()).toEqual([names[0]]);
    await database.db.update(players).set({ coins: 5 }).where(eq(players.id, rich));

    await store.changeCoins(rich, 5, 'test');
    await database.db
      .update(ledger)
      .set({ change: 6 })
      .where(sql`${ledger.playerId} = ${rich} and ${ledger.balance} = 10`);
    expect(await what()).toEqual([names[1]]);
    await database.db
      .update(ledger)
      .set({ change: 5 })
      .where(sql`${ledger.playerId} = ${rich} and ${ledger.balance} = 10`);

    // A copy of a traded fish, in the hands of the one who gave it away.
    const [a, b] = [await player(), await player()];
    const item = randomUUID();
    await store.recordCatch(a, SPRAT, item);
    await database.db.insert(trades).values({
      id: randomUUID(),
      aId: a,
      bId: b,
      gaveA: { fish: [{ id: item }], things: [] },
      gaveB: { fish: [], things: [] },
      itemIds: [item],
      worthA: 1,
      worthB: 1,
    });
    expect(await what()).toEqual([names[2]]);
    await database.db.update(items).set({ playerId: b }).where(eq(items.id, item));
    expect(await what()).toEqual([]);

    // Parts from nowhere.
    await database.db.transaction((tx) => addStock(tx, a, { 'sea-oak': 3 }, 'test'));
    expect(await what()).toEqual([]);
    await database.db.update(stock).set({ count: 9 }).where(eq(stock.playerId, a));
    expect(await what()).toEqual([names[3]]);
    await database.db.update(stock).set({ count: 3 }).where(eq(stock.playerId, a));

    await database.db.insert(trades).values(
      Array.from({ length: 30 }, () => ({
        id: randomUUID(),
        aId: a,
        bId: b,
        gaveA: { fish: [], things: [] },
        gaveB: { fish: [], things: [] },
        itemIds: [],
        worthA: 1,
        worthB: 1,
      })),
    );
    expect(await what()).toEqual([names[4]]);
  });
});
