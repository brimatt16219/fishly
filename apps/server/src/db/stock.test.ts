import { randomUUID } from 'node:crypto';
import { PARTS, RELICS } from '@fishly/content';
import { type CaughtFish, createRandom, type DropRoll } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from './database.ts';
import { PlayerStore } from './PlayerStore.ts';
import { items, speciesProgress, stock, stockLog } from './schema.ts';
import { addStock, takeStock } from './stock.ts';

/** The pouch in the database: what comes in, what goes out, and that it always adds up. */
let database: OpenDatabase;
let store: PlayerStore;
beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
}, 30_000);
afterAll(() => database.close());

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 20,
  size: 'normal',
  value: 3,
  xp: 5,
  clean: true,
  isNew: false,
};
const drop = (id: string, now: number, found = false): DropRoll => ({ id, since: 0, now, found });
const land = (playerId: string, drops: DropRoll[], second?: CaughtFish) =>
  store.recordCatch(playerId, sprat, randomUUID(), {
    drops,
    second: second && { fish: second, itemId: randomUUID() },
  });

/** For every row of a player's pouch: the count is what its history adds up to. */
async function audit(playerId: string): Promise<void> {
  const rows = await database.db.select().from(stock).where(eq(stock.playerId, playerId));
  const log = await database.db.select().from(stockLog).where(eq(stockLog.playerId, playerId));
  for (const { contentId, count, fished } of rows) {
    const changes = log.filter((line) => line.contentId === contentId);
    expect(
      changes.reduce((sum, { change }) => sum + change, fished),
      contentId,
    ).toBe(count);
  }
}

describe('the pouch as saved', () => {
  it('keeps what came up beside a fish, and how far the rest have come', async () => {
    const { id } = await store.devPlayer('pouch-drops', 'driftwood-rod');
    await land(id, [drop('sea-oak', 1), drop('tarred-twine', 0, true)]);
    await land(id, [drop('sea-oak', 2), drop('tarred-twine', 1)]);
    const saved = await store.load(id);
    expect(saved.stock).toEqual({
      'sea-oak': { count: 0, since: 2, known: false },
      'tarred-twine': { count: 1, since: 1, known: true },
    });
    await audit(id);
  });

  it('counts one that finds the pouch full as left behind', async () => {
    const { id } = await store.devPlayer('pouch-full', 'driftwood-rod');
    await store.pay(id, { coins: 0, xp: 0, stock: { 'sea-oak': 999 } }, 'test');
    await land(id, [drop('sea-oak', 0, true)]);
    expect((await store.load(id)).stock['sea-oak']?.count).toBe(999);
    const log = await database.db.select().from(stockLog).where(eq(stockLog.playerId, id));
    expect(log.map(({ change, reason }) => [change, reason])).toEqual([
      [999, 'test'],
      [-1, 'full'],
    ]);
    await audit(id);
  });

  it('saves a second fish with the first, each in the bag and the book', async () => {
    const { id } = await store.devPlayer('pouch-second', 'driftwood-rod');
    await land(id, [], { ...sprat, grams: 33, xp: 7 });
    const saved = await store.load(id);
    expect(saved.fish.map(({ grams }) => grams).sort()).toEqual([20, 33]);
    expect(saved.xp).toBe(12);
    const [record] = await database.db
      .select()
      .from(speciesProgress)
      .where(eq(speciesProgress.playerId, id));
    expect(record).toMatchObject({ catches: 2, heaviestGrams: 33, lineGrams: 33, sinceShiny: 2 });
    const kept = await database.db.select().from(items).where(eq(items.playerId, id));
    expect(new Set(kept.map(({ by }) => by))).toEqual(new Set(['rod']));
  });

  it('refuses to take what is not there, and changes nothing', async () => {
    const { id } = await store.devPlayer('pouch-take', 'driftwood-rod');
    await store.pay(id, { coins: 0, xp: 0, stock: { 'sea-oak': 3, 'tarred-twine': 1 } }, 'test');
    const take = (things: Record<string, number>) =>
      database.db.transaction((tx) => takeStock(tx, id, things, 'made something'));
    await expect(take({ 'sea-oak': 2, 'tarred-twine': 2 })).rejects.toMatchObject({ why: 'parts' });
    expect((await store.load(id)).stock['sea-oak']?.count).toBe(3);
    await take({ 'sea-oak': 3 });
    // Used up, but still one they know.
    expect((await store.load(id)).stock['sea-oak']).toMatchObject({ count: 0, known: true });
    await audit(id);
  });

  it('puts what a chest held in with its coins', async () => {
    const { id } = await store.devPlayer('pouch-chest', 'driftwood-rod');
    const sea = { count: { hour: 1, finds: 1 }, burial: null, chests: 10 };
    const held = { coins: 50, bait: { id: 'lugworm', count: 2 }, reason: 'found a chest' };
    await store.found(id, sea, { ...held, stock: { 'copper-nail': 2, 'clay-relic': 1 } });
    const saved = await store.load(id);
    expect(saved.coins).toBe(50);
    expect(saved.stock['clay-relic']?.count).toBe(1);
    expect(saved.stock['copper-nail']?.count).toBe(2);
    await audit(id);
  });

  it('adds up after hundreds of changes in any order', async () => {
    const { id } = await store.devPlayer('pouch-audit', 'driftwood-rod');
    const ids = [...PARTS, ...RELICS].map((thing) => thing.id).slice(0, 6);
    const random = createRandom(11);
    const one = (): string => ids[Math.floor(random() * ids.length)] ?? 'sea-oak';
    let refused = 0;
    for (let i = 0; i < 250; i++) {
      const roll = random();
      if (roll < 0.5) await land(id, [drop(one(), 0, true)]);
      else if (roll < 0.65) {
        await database.db
          .transaction((tx) => addStock(tx, id, { [one()]: 400 }, 'gift'))
          .catch(() => refused++);
      } else {
        const things = { [one()]: Math.ceil(random() * 300) };
        await database.db
          .transaction((tx) => takeStock(tx, id, things, 'used'))
          .catch(() => refused++);
      }
    }
    expect(refused).toBeGreaterThan(5);
    await audit(id);
  }, 30_000);
});
