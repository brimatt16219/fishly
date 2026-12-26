import { randomUUID } from 'node:crypto';
import type { CaughtFish } from '@fishly/shared';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import { LostSeat, moving } from './moving.ts';
import { PlayerStore } from './PlayerStore.ts';
import { items, ledger, players } from './schema.ts';

const FISH: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
};
const EMPTY = { coins: 0, xp: 0, bait: {}, hours: 0, at: 0, food: null, fedUntil: 0 };

/**
 * PGlite makes one transaction at a time, so it cannot show two that cross.
 * The checks on GitHub give the address of a real PostgreSQL to run these on
 * as well; left out, only the built-in one is tried.
 */
const REAL = process.env.FISHLY_TEST_DATABASE_URL;

describe.each([
  ['built-in', () => openDatabase()],
  ...(REAL ? ([['real', () => openPostgres(REAL)]] as const) : []),
] as const)('one player in one place, on the %s database', (kind, open) => {
  let database: OpenDatabase;
  let store: PlayerStore;
  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(() => database.close());

  const newPlayer = async () => (await store.devPlayer(randomUUID(), 'driftwood-rod')).id;

  it('waits for a page on another server to finish, and then has its last fish', async () => {
    const id = await newPlayer();
    const old = await store.claim(id);
    const next = store.claim(id);
    await store.recordCatch(old, FISH, randomUUID());
    await store.giveUp(old);
    const seat = await next;
    expect((await store.load(id)).fish).toHaveLength(1);
    await store.giveUp(seat);
  });

  it('takes the player from a page that never lets go, whose writes then change nothing', async () => {
    const id = await newPlayer();
    const old = await store.claim(id);
    const fishId = randomUUID();
    await store.recordCatch(old, FISH, fishId);
    const seat = await store.claim(id, { patience: 100 });
    const taken = { coins: 1000, xp: 5, bait: {} };
    for (const write of [
      () => store.collect(old, taken, EMPTY),
      () => store.sellFish(old, [fishId], 2),
      () => store.releaseFish(old, fishId),
      () => store.moveFish(old, fishId, 'first-light'),
      () => store.changeCoins(old, 10, 'test'),
      () => store.recordCatch(old, FISH, randomUUID()),
      () => store.give(old, [{ kind: 'charm', id: 'owl-feather' }]),
      () => store.buyItem(old, 'rod', 'quayside-rod', 0),
      () => store.setGear(old, { bait: null, bobber: 'cork', worn: [] }),
      () =>
        store.setQuest(
          old,
          { quest: 'q', step: 1, count: 0, found: [], done: true },
          {
            pay: { coins: 5, xp: 5 },
          },
        ),
    ]) {
      await expect(write()).rejects.toThrow(LostSeat);
    }
    const saved = await store.load(id);
    expect(saved).toMatchObject({ coins: 0, xp: 5, rods: [], charms: [], quests: [] });
    expect(saved.fish).toHaveLength(1);
    // The old page letting go at last does not free the new page's key.
    await store.giveUp(old);
    await store.collect(seat, taken, EMPTY);
    expect((await store.load(id)).coins).toBe(1000);
  });

  it('does not take the seat for a page that was told to go while it waited', async () => {
    const id = await newPlayer();
    const newer = await store.claim(id);
    let gone = false;
    const older = store.claim(id, { patience: 400, gone: () => gone });
    gone = true;
    await expect(older).rejects.toThrow(LostSeat);
    await store.collect(newer, { coins: 7, xp: 0, bait: {} }, EMPTY);
    expect((await store.load(id)).coins).toBe(7);
  });

  it('says when it took the player from a page that never let go, and only then', async () => {
    const id = await newPlayer();
    let forced = 0;
    const how = { patience: 100, forced: () => forced++ };
    await store.claim(id, how);
    expect(forced).toBe(0);
    await store.claim(id, how);
    expect(forced).toBe(1);
  });

  it('does not wait where nobody is left', async () => {
    const id = await newPlayer();
    await store.giveUp(await store.claim(id));
    const began = performance.now();
    await store.claim(id);
    expect(performance.now() - began).toBeLessThan(200);
  });

  it('refuses a second copy of a thing owned once, and keeps the coins', async () => {
    const id = await newPlayer();
    await store.changeCoins(id, 1000, 'test');
    await store.buyItem(id, 'rod', 'quayside-rod', 100);
    await expect(store.buyItem(id, 'rod', 'quayside-rod', 100)).rejects.toThrow();
    expect(await store.load(id)).toMatchObject({ coins: 900, rods: ['quayside-rod'] });
    // Earned twice, it is there once and nothing fails.
    await store.give(id, [{ kind: 'charm', id: 'owl-feather' }]);
    await store.give(id, [{ kind: 'charm', id: 'owl-feather' }]);
    expect((await store.load(id)).charms).toEqual(['owl-feather']);
    // Decorations may be bought many times over.
    await store.buyItem(id, 'decor', 'fern', 10);
    await store.buyItem(id, 'decor', 'fern', 10);
    expect((await store.load(id)).hall.decor).toHaveLength(2);
  });

  it('changes nothing at all when a write fails half-way', async () => {
    const id = await newPlayer();
    await expect(
      moving(database.db, [id], async (tx) => {
        await tx.update(players).set({ coins: 500 }).where(eq(players.id, id));
        await tx.insert(ledger).values({ playerId: id, change: 500, balance: 500, reason: 'x' });
        throw new Error('Stopped');
      }),
    ).rejects.toThrow('Stopped');
    expect((await store.load(id)).coins).toBe(0);
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, id));
    expect(lines).toEqual([]);
  });

  // Many at once, each wanting what another holds.
  it('never has two writes stop each other', async () => {
    const both = [await newPlayer(), await newPlayer()] as const;
    const fish = Array.from({ length: 24 }, () => randomUUID());
    await Promise.all(fish.map((item, i) => store.recordCatch(both[i % 2] ?? '', FISH, item)));
    await Promise.all(
      fish.map((item, i) => {
        const owner = both[i % 2] ?? '';
        return i % 3 === 0
          ? moving(database.db, i % 2 ? [...both] : [...both].reverse(), async (tx) => {
              await tx.delete(items).where(eq(items.id, item));
              await tx.execute(sql`select pg_sleep(0.005)`);
            })
          : store.sellFish(owner, [item], 1);
      }),
    );
    const saved = await Promise.all(both.map((id) => store.load(id)));
    expect(saved.flatMap((one) => one.fish)).toEqual([]);
    expect(saved.reduce((sum, one) => sum + one.coins, 0)).toBe(16);
  }, 20_000);

  it.runIf(kind === 'real')(
    'pays once when two sell the same fish at the same moment',
    async () => {
      const id = await newPlayer();
      const item = randomUUID();
      await store.recordCatch(id, FISH, item);
      const sold = await Promise.allSettled([
        store.sellFish(id, [item], 7),
        store.sellFish(id, [item], 7),
      ]);
      expect(sold.map(({ status }) => status).sort()).toEqual(['fulfilled', 'rejected']);
      expect((await store.load(id)).coins).toBe(7);
    },
  );
});
