import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import type { CaughtFish } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase, openPostgres } from './database.ts';
import { NotEnoughCoins, PlayerStore } from './PlayerStore.ts';
import { authUser, items, ledger, players, speciesProgress } from './schema.ts';

/**
 * A PostgreSQL server on this computer, as the public game uses: PGlite
 * answering over a real connection, reached with the same driver and
 * settings as Supabase.
 */
async function openServed(): Promise<OpenDatabase> {
  const served = new PGlite();
  await served.waitReady;
  const socket = new PGLiteSocketServer({ db: served, port: 0, host: '127.0.0.1' });
  await socket.start();
  const opened = await openPostgres(`postgres://postgres@${socket.getServerConn()}/postgres`);
  return {
    ...opened,
    close: async () => {
      await opened.close();
      await socket.stop();
      await served.close();
    },
  };
}

const fish = (fishId: string, grams: number, xp = 5): CaughtFish => ({
  fishId,
  grams,
  size: 'normal',
  value: 3,
  xp,
  clean: true,
  isNew: false,
});

describe.each([
  ['the built-in database', () => openDatabase()],
  ['a PostgreSQL server', openServed],
])('on %s', (_name, open) => {
  /** A fresh database, with every migration applied, as the server starts one. */
  let database: OpenDatabase;
  let store: PlayerStore;

  beforeAll(async () => {
    database = await open();
    store = new PlayerStore(database.db);
  }, 30_000);
  afterAll(async () => {
    await database.close();
  });

  describe('the count of a rod', () => {
    it('grows with each catch, in the same write, and is another for each rod', async () => {
      const { id } = await store.devPlayer('key-rod-count', 'driftwood-rod');
      const land = (one: CaughtFish, rodId: string | undefined, second?: CaughtFish) =>
        store.recordCatch(id, one, randomUUID(), {
          rodId,
          ...(second && { second: { fish: second, itemId: randomUUID() } }),
        });
      await land(fish('dock-sprat', 40), 'driftwood-rod');
      await land(
        { ...fish('pier-darter', 300), shiny: true },
        'driftwood-rod',
        fish('dock-sprat', 50),
      );
      await land(fish('dock-sprat', 300), 'driftwood-rod');
      await land(fish('dock-sprat', 20), 'quayside-rod');
      // Whatever came in on no rod counts for none.
      await land(fish('dock-sprat', 900), undefined);
      expect((await store.load(id)).landedWith).toEqual({
        'driftwood-rod': { landed: 4, special: 1, grams: 300, fishId: 'pier-darter' },
        'quayside-rod': { landed: 1, special: 0, grams: 20, fishId: 'dock-sprat' },
      });
      // A catch that is refused is counted nowhere.
      const itemId = randomUUID();
      await store.recordCatch(id, fish('dock-sprat', 5), itemId, { rodId: 'quayside-rod' });
      await expect(
        store.recordCatch(id, fish('dock-sprat', 5), itemId, { rodId: 'quayside-rod' }),
      ).rejects.toThrow();
      expect((await store.load(id)).landedWith['quayside-rod']?.landed).toBe(2);
    });
  });

  describe('a saved player', () => {
    it('is made on first use, with the first rod, and found again by the same key', async () => {
      const made = await store.devPlayer('key-first-use', 'driftwood-rod');
      expect(made).toMatchObject({
        name: null,
        xp: 0,
        coins: 0,
        rodId: 'driftwood-rod',
        book: [],
        title: null,
      });
      const again = await store.devPlayer('key-first-use', 'a-different-first-rod');
      expect(again.id).toBe(made.id);
      expect(again.rodId).toBe('driftwood-rod');
    });

    it('is a different player for a different key, or for a signed-in person with the same id', async () => {
      const one = await store.devPlayer('key-one', 'driftwood-rod');
      const two = await store.devPlayer('key-two', 'driftwood-rod');
      const made = await store.setUp('key-one', 'Same_Id', 'driftwood-rod');
      if (!made.ok) throw new Error('Expected a player');
      expect(new Set([one.id, two.id, made.player.id]).size).toBe(3);
    });

    it('keeps a rod', async () => {
      const player = await store.devPlayer('key-rod', 'driftwood-rod');
      await store.setRod(player.id, 'quayside-rod');
      expect(await store.load(player.id)).toMatchObject({ rodId: 'quayside-rod' });
    });
  });

  describe('a signed-in person', () => {
    it('is new until set up, then a player with their name', async () => {
      expect(await store.signedIn('user-new')).toEqual({ state: 'new' });
      const made = await store.setUp('user-new', 'Tide_Runner', 'driftwood-rod');
      expect(made).toMatchObject({ ok: true, player: { name: 'Tide_Runner', xp: 0 } });
      expect(await store.signedIn('user-new')).toMatchObject({
        state: 'ready',
        player: { name: 'Tide_Runner' },
      });
    });

    it('cannot take a name someone has, whatever the capitals', async () => {
      await store.setUp('user-first', 'Reef_Runner', 'driftwood-rod');
      expect(await store.setUp('user-second', 'reef_RUNNER', 'driftwood-rod')).toEqual({
        ok: false,
        problem: 'taken',
      });
      // Turned away, they are still new and can pick another.
      expect(await store.signedIn('user-second')).toEqual({ state: 'new' });
      expect(await store.setUp('user-second', 'Reef_Walker', 'driftwood-rod')).toMatchObject({
        ok: true,
      });
    });

    it('changes name once for free, then waits 30 days between changes', async () => {
      const made = await store.setUp('user-rename', 'First_Name', 'driftwood-rod');
      if (!made.ok) throw new Error('Expected a player');
      const id = made.player.id;
      const start = new Date('2027-01-01T00:00:00Z');
      expect(await store.nextNameChange(id)).toBeUndefined();
      expect(await store.changeName(id, 'Second_Name', start)).toEqual({ ok: true });
      const soon = new Date('2027-01-20T00:00:00Z');
      expect(await store.changeName(id, 'Third_Name', soon)).toEqual({
        ok: false,
        problem: 'wait',
        until: new Date('2027-01-31T00:00:00Z'),
      });
      expect((await store.load(id)).name).toBe('Second_Name');
      const later = new Date('2027-01-31T00:00:01Z');
      expect(await store.changeName(id, 'Third_Name', later)).toEqual({ ok: true });
    });

    it('cannot change to a name someone has, and keeps the change it had', async () => {
      await store.setUp('user-holder', 'Kept_Name', 'driftwood-rod');
      const made = await store.setUp('user-wants', 'Wants_Name', 'driftwood-rod');
      if (!made.ok) throw new Error('Expected a player');
      expect(await store.changeName(made.player.id, 'KEPT_name', new Date())).toEqual({
        ok: false,
        problem: 'taken',
      });
      expect(await store.nextNameChange(made.player.id)).toBeUndefined();
    });

    it('is forgotten entirely when turned away by the age check', async () => {
      await database.db.insert(authUser).values({
        id: 'user-young',
        name: 'player',
        email: 'young@example.test',
        emailVerified: true,
      });
      await store.forgetSignIn('user-young');
      expect(
        await database.db.select().from(authUser).where(eq(authUser.id, 'user-young')),
      ).toEqual([]);
      expect(await store.signedIn('user-young')).toEqual({ state: 'new' });
    });
  });

  describe('a catch', () => {
    it('goes into the items, the species book and the XP all together', async () => {
      const player = await store.devPlayer('key-catch', 'driftwood-rod');
      await store.recordCatch(player.id, fish('dock-sprat', 40, 5), randomUUID());
      await store.recordCatch(player.id, fish('dock-sprat', 90, 5), randomUUID());
      await store.recordCatch(player.id, fish('dock-sprat', 60, 5), randomUUID());
      await store.recordCatch(player.id, fish('pier-darter', 300, 12), randomUUID());

      const saved = await store.load(player.id);
      expect(saved.xp).toBe(27);
      expect(saved.book.map((record) => [record.fishId, record.catches])).toEqual([
        ['dock-sprat', 3],
        ['pier-darter', 1],
      ]);
      const owned = await database.db.select().from(items).where(eq(items.playerId, player.id));
      expect(owned).toHaveLength(4);
      expect(new Set(owned.map((item) => item.id)).size).toBe(4);
      const [sprats] = await database.db
        .select()
        .from(speciesProgress)
        .where(
          and(eq(speciesProgress.playerId, player.id), eq(speciesProgress.fishId, 'dock-sprat')),
        );
      expect(sprats).toMatchObject({ catches: 3, heaviestGrams: 90 });
    });

    it('keeps the book: catches, the heaviest, and whether a Giant or a Tiny came', async () => {
      const player = await store.devPlayer('key-book', 'driftwood-rod');
      await store.recordCatch(
        player.id,
        { ...fish('dock-sprat', 70, 5), size: 'giant' },
        randomUUID(),
      );
      await store.recordCatch(player.id, fish('dock-sprat', 40, 5), randomUUID());
      await store.recordCatch(
        player.id,
        { ...fish('pier-darter', 90, 5), size: 'tiny' },
        randomUUID(),
      );
      expect((await store.load(player.id)).book).toEqual([
        {
          fishId: 'dock-sprat',
          catches: 2,
          firstAt: expect.any(Number),
          heaviestGrams: 70,
          giant: true,
          tiny: false,
          shiny: false,
          blessed: false,
          coats: [],
          sinceShiny: 2,
        },
        {
          fishId: 'pier-darter',
          catches: 1,
          firstAt: expect.any(Number),
          heaviestGrams: 90,
          giant: false,
          tiny: true,
          shiny: false,
          blessed: false,
          coats: [],
          sinceShiny: 1,
        },
      ]);
    });

    it('keeps what is special about a fish, in the bag and in the book', async () => {
      const player = await store.devPlayer('key-variants', 'driftwood-rod');
      const sprat = fish('dock-sprat', 70, 5);
      await store.recordCatch(player.id, { ...sprat, coat: 'glass' }, randomUUID());
      await store.recordCatch(player.id, { ...sprat, shiny: true, coat: 'mossback' }, randomUUID());
      await store.recordCatch(player.id, { ...sprat, blessed: true, coat: 'glass' }, randomUUID());
      const saved = await store.load(player.id);
      expect(saved.book).toMatchObject([
        { catches: 3, shiny: true, blessed: true, coats: ['glass', 'mossback'], sinceShiny: 1 },
      ]);
      expect(saved.fish.map(({ shiny, blessed, coat }) => ({ shiny, blessed, coat }))).toEqual([
        { coat: 'glass' },
        { shiny: true, coat: 'mossback' },
        { blessed: true, coat: 'glass' },
      ]);
    });

    it('saves nothing at all when any part of it fails', async () => {
      const before = await database.db.select().from(items);
      await expect(
        store.recordCatch(
          '00000000-0000-0000-0000-000000000000',
          fish('dock-sprat', 40),
          randomUUID(),
        ),
      ).rejects.toThrow();
      expect(await database.db.select().from(items)).toHaveLength(before.length);
      const progress = await database.db
        .select()
        .from(speciesProgress)
        .where(eq(speciesProgress.playerId, '00000000-0000-0000-0000-000000000000'));
      expect(progress).toHaveLength(0);
    });
  });

  describe('coins', () => {
    it('change only with a ledger line giving the reason and the balance after', async () => {
      const player = await store.devPlayer('key-coins', 'driftwood-rod');
      expect(await store.changeCoins(player.id, 50, 'sold fish')).toBe(50);
      expect(await store.changeCoins(player.id, -20, 'bought bait')).toBe(30);
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines.map(({ change, balance, reason }) => ({ change, balance, reason }))).toEqual([
        { change: 50, balance: 50, reason: 'sold fish' },
        { change: -20, balance: 30, reason: 'bought bait' },
      ]);
    });

    it('never go below nothing, and a refused change leaves no trace', async () => {
      const player = await store.devPlayer('key-broke', 'driftwood-rod');
      await store.changeCoins(player.id, 10, 'sold fish');
      await expect(store.changeCoins(player.id, -11, 'bought bait')).rejects.toBeInstanceOf(
        NotEnoughCoins,
      );
      expect((await store.load(player.id)).coins).toBe(10);
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines).toHaveLength(1);
    });

    it('refuse a change of nothing or of part of a coin', async () => {
      const player = await store.devPlayer('key-odd', 'driftwood-rod');
      await expect(store.changeCoins(player.id, 0, 'nothing')).rejects.toThrow();
      await expect(store.changeCoins(player.id, 1.5, 'half')).rejects.toThrow();
    });

    it('cannot be set below nothing even by hand, as the table refuses it', async () => {
      const player = await store.devPlayer('key-hand', 'driftwood-rod');
      await expect(
        database.db.update(players).set({ coins: -1 }).where(eq(players.id, player.id)),
      ).rejects.toThrow();
    });
  });

  describe('the bag', () => {
    it('comes back with the fish in it, oldest first, and the rods bought', async () => {
      const player = await store.devPlayer('key-bag', 'driftwood-rod');
      const first = randomUUID();
      const second = randomUUID();
      await store.recordCatch(player.id, fish('dock-sprat', 40), first);
      await store.recordCatch(player.id, fish('pier-darter', 300), second);
      await store.setFavourite(player.id, second, true);
      await store.changeCoins(player.id, 500, 'test');
      await store.buyItem(player.id, 'rod', 'quayside-rod', 500);
      const saved = await store.load(player.id);
      expect(saved.fish.map((one) => [one.id, one.fishId, one.favourite])).toEqual([
        [first, 'dock-sprat', false],
        [second, 'pier-darter', true],
      ]);
      expect(saved.rods).toEqual(['quayside-rod']);
      expect(saved.coins).toBe(0);
    });

    it('sells fish for coins with a ledger line, all at once, and never a favourite', async () => {
      const player = await store.devPlayer('key-sell', 'driftwood-rod');
      const ids = [randomUUID(), randomUUID(), randomUUID()];
      for (const itemId of ids) await store.recordCatch(player.id, fish('dock-sprat', 40), itemId);
      const kept = ids[2] ?? '';
      await store.setFavourite(player.id, kept, true);

      expect(await store.sellFish(player.id, ids.slice(0, 2), 7)).toBe(7);
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines).toMatchObject([{ change: 7, balance: 7, reason: 'sold 2 fish' }]);

      // Asking to sell a favourite sells nothing at all.
      await expect(store.sellFish(player.id, [kept], 3)).rejects.toThrow();
      await expect(store.releaseFish(player.id, kept)).rejects.toThrow();
      const saved = await store.load(player.id);
      expect(saved.fish.map((one) => one.id)).toEqual([kept]);
      expect(saved.coins).toBe(7);
    });

    it('lets a fish go for nothing', async () => {
      const player = await store.devPlayer('key-release', 'driftwood-rod');
      const itemId = randomUUID();
      await store.recordCatch(player.id, fish('dock-sprat', 40), itemId);
      await store.releaseFish(player.id, itemId);
      expect((await store.load(player.id)).fish).toEqual([]);
      expect(await database.db.select().from(ledger).where(eq(ledger.playerId, player.id))).toEqual(
        [],
      );
    });

    it('counts bait, and never below nothing', async () => {
      const player = await store.devPlayer('key-bait', 'driftwood-rod');
      await store.changeCoins(player.id, 30, 'test');
      expect(await store.buyBait(player.id, 'lugworm', 1, 2)).toBe(28);
      expect(await store.buyBait(player.id, 'lugworm', 10, 20)).toBe(8);
      await expect(store.buyBait(player.id, 'lugworm', 10, 20)).rejects.toThrow(NotEnoughCoins);
      expect((await store.load(player.id)).baits).toEqual({ lugworm: 11 });
      for (let i = 0; i < 11; i++) await store.useBait(player.id, 'lugworm');
      await expect(store.useBait(player.id, 'lugworm')).rejects.toThrow();
      expect((await store.load(player.id)).baits).toEqual({ lugworm: 0 });
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines.map((line) => line.reason)).toEqual([
        'test',
        'bought 1 lugworm',
        'bought 10 lugworm',
      ]);
    });

    it('keeps what was earned and what is in use', async () => {
      const player = await store.devPlayer('key-gear', 'driftwood-rod');
      expect(player).toMatchObject({ bait: null, bobber: null, worn: [], bobbers: [], charms: [] });
      await store.give(player.id, []);
      await store.give(player.id, [
        { kind: 'charm', id: 'moth-jar' },
        { kind: 'bobber', id: 'quay-lantern' },
      ]);
      const gear = { bait: 'lugworm', bobber: 'quay-lantern', worn: ['moth-jar'] };
      await store.setGear(player.id, gear);
      expect(await store.load(player.id)).toMatchObject({
        ...gear,
        bobbers: ['quay-lantern'],
        charms: ['moth-jar'],
        rods: [],
      });
    });

    it('buys a rod only with the coins for it, writing the ledger', async () => {
      const player = await store.devPlayer('key-buy', 'driftwood-rod');
      await store.changeCoins(player.id, 400, 'test');
      await expect(store.buyItem(player.id, 'rod', 'quayside-rod', 500)).rejects.toThrow(
        NotEnoughCoins,
      );
      expect((await store.load(player.id)).rods).toEqual([]);
      await store.changeCoins(player.id, 100, 'test');
      expect(await store.buyItem(player.id, 'rod', 'quayside-rod', 500)).toBe(0);
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines.at(-1)).toMatchObject({
        change: -500,
        balance: 0,
        reason: 'bought quayside-rod',
      });
    });
  });

  describe('a quest', () => {
    const ended = { quest: 'supper-for-six', step: 1, count: 0, found: [], done: true };

    it('is kept as it goes on, and paid once when it ends', async () => {
      const player = await store.devPlayer('key-quest', 'driftwood-rod');
      const itemId = randomUUID();
      await store.recordCatch(player.id, fish('dock-sprat', 40), itemId);
      const begun = { quest: 'supper-for-six', step: 0, count: 0, found: [], done: false };
      await store.setQuest(player.id, begun);
      expect((await store.load(player.id)).quests).toEqual([begun]);
      const pay = { coins: 60, xp: 40, bait: { id: 'lugworm', count: 3 } };
      await store.setQuest(player.id, ended, { given: [itemId], pay });
      // Two pages that had both read the save before it ended.
      await expect(store.setQuest(player.id, ended, { pay })).rejects.toThrow('already');
      const saved = await store.load(player.id);
      expect(saved).toMatchObject({ quests: [ended], fish: [], coins: 60, xp: 45 });
      expect(saved.baits).toEqual({ lugworm: 3 });
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines).toMatchObject([{ change: 60, balance: 60, reason: 'quest supper-for-six' }]);
    });
  });

  describe('a fish somebody asked for', () => {
    const wants = (fishId: string, done: number) => ({
      person: 'petra',
      wants: [fishId, 'kelp-wrasse', 'pebble-perch'],
      done,
      since: Date.parse('2027-01-01T00:00:00Z'),
    });
    const rests = (done: number) => ({
      person: 'petra',
      wants: [],
      done,
      since: Date.parse('2027-01-01T00:00:00Z'),
    });
    const pay = { coins: 45, xp: 10 };

    it('is paid for once, though two pages that read the same save both bring it', async () => {
      const player = await store.devPlayer('key-request', 'driftwood-rod');
      const first = randomUUID();
      const second = randomUUID();
      for (const id of [first, second])
        await store.recordCatch(player.id, fish('dock-sprat', 40), id);
      await store.setRequest(player.id, wants('dock-sprat', 0));
      await store.setRequest(player.id, rests(1), { given: [first], pay });
      await expect(store.setRequest(player.id, rests(1), { given: [second], pay })).rejects.toThrow(
        'already',
      );
      const saved = await store.load(player.id);
      expect(saved.coins).toBe(45);
      expect(saved.xp).toBe(20);
      expect(saved.fish.map(({ id }) => id)).toEqual([second]);
      expect(saved.requests).toEqual([rests(1)]);
      const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, player.id));
      expect(lines).toHaveLength(1);
    });

    it('still counts after an old page says no to it', async () => {
      const player = await store.devPlayer('key-stale', 'driftwood-rod');
      await store.setRequest(player.id, wants('dock-sprat', 4));
      await store.setRequest(player.id, rests(5), { pay });
      await expect(store.setRequest(player.id, rests(4))).rejects.toThrow('already');
      expect((await store.load(player.id)).requests).toEqual([rests(5)]);
    });

    it('is followed by the next, each paid for, and one turned down counts for nothing', async () => {
      const player = await store.devPlayer('key-requests', 'driftwood-rod');
      await store.setRequest(player.id, wants('dock-sprat', 0));
      await store.setRequest(player.id, rests(1), { pay });
      await store.setRequest(player.id, wants('dock-sprat', 1));
      await store.setRequest(player.id, rests(1));
      await store.setRequest(player.id, wants('pier-darter', 1));
      await store.setRequest(player.id, rests(2), { pay });
      const saved = await store.load(player.id);
      expect(saved.coins).toBe(90);
      expect(saved.requests).toEqual([rests(2)]);
    });
  });

  it('pays for a fight against a boss once, with all it brought in one write', async () => {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    const pay = { coins: 600, xp: 500, stock: { 'mask-shard': 2 } };
    const won = { boss: 'ithmere', won: true, coated: 1, pay } as const;
    const fight = randomUUID();
    await store.bossFought(id, { ...won, fight, hits: 3 }, [{ kind: 'decor', id: 'statue' }]);
    await expect(store.bossFought(id, { ...won, fight, hits: 0 })).rejects.toThrow(/already/);
    await store.bossFought(id, { ...won, fight: randomUUID(), hits: 1 });
    const lost = { ...won, won: false, coated: 0, pay: { coins: 90, xp: 90 } };
    await store.bossFought(id, { ...lost, fight: randomUUID(), hits: 0 });
    let saved = await store.load(id);
    expect(saved).toMatchObject({ coins: 1290, xp: 1090 });
    expect(saved.hall.decor).toEqual(['statue']);
    // A lost fight without a hit is no record.
    expect(saved.bosses).toMatchObject([{ wins: 2, coated: 2, fewestHits: 1 }]);
    // Its shards lie in the pouch, two for each win.
    expect(saved.stock['mask-shard']).toMatchObject({ count: 4, known: true });
    expect(saved.bosses[0]?.firstWon).toBeGreaterThan(0);
    // The fish it owes in its coat are counted off as they are landed.
    await store.recordCatch(id, { ...fish('dock-sprat', 40), coat: 'x' }, randomUUID(), {
      owedBy: 'ithmere',
    });
    saved = await store.load(id);
    expect(saved.bosses[0]?.coated).toBe(1);
  });

  it('keeps what a player did in a hunt, one part of each visit', async () => {
    const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
    const part = { hunt: 'yawnshell', visit: 'clock-1', landed: true, company: 3 };
    const land = (visit: string, company: number) =>
      store.recordCatch(id, fish('yawnshell', 300_000, 840), randomUUID(), {
        hunt: { ...part, visit, company },
      });
    await land('clock-1', 3);
    // The same visit again, as from a second server: refused, with nothing given.
    await expect(land('clock-1', 3)).rejects.toThrow(/already/);
    await expect(
      store.huntHelped(id, { ...part, landed: false }, { coins: 50, xp: 50 }),
    ).rejects.toThrow(/already/);
    await store.huntHelped(
      id,
      { ...part, visit: 'clock-2', landed: false },
      { coins: 120, xp: 110 },
    );
    await land('clock-3', 9);
    const saved = await store.load(id);
    expect(saved).toMatchObject({ coins: 120, xp: 840 * 2 + 110 });
    expect(saved.fish).toHaveLength(2);
    // The company is that of the first one landed.
    expect(saved.hunts).toMatchObject([
      { hunt: 'yawnshell', met: 3, landings: 2, company: 3, lastVisit: 'clock-3' },
    ]);
    expect(saved.hunts[0]?.firstLanded).toBeGreaterThan(0);
  });
});
