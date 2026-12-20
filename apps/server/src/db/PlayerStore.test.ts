import type { CaughtFish } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from './database.ts';
import { NotEnoughCoins, PlayerStore } from './PlayerStore.ts';
import { authUser, items, ledger, players, speciesProgress } from './schema.ts';

/** A fresh database in memory, with every migration applied, as the server starts one. */
let database: OpenDatabase;
let store: PlayerStore;

beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
}, 30_000);
afterAll(async () => {
  await database.close();
});

const fish = (fishId: string, grams: number, xp = 5): CaughtFish => ({
  fishId,
  grams,
  size: 'normal',
  value: 3,
  xp,
  clean: true,
  isNew: false,
});

describe('a saved player', () => {
  it('is made on first use, with the first rod, and found again by the same key', async () => {
    const made = await store.devPlayer('key-first-use', 'driftwood-rod');
    expect(made).toMatchObject({
      name: null,
      xp: 0,
      coins: 0,
      rodId: 'driftwood-rod',
      species: [],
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
    expect(await database.db.select().from(authUser).where(eq(authUser.id, 'user-young'))).toEqual(
      [],
    );
    expect(await store.signedIn('user-young')).toEqual({ state: 'new' });
  });
});

describe('a catch', () => {
  it('goes into the items, the species book and the XP all together', async () => {
    const player = await store.devPlayer('key-catch', 'driftwood-rod');
    await store.recordCatch(player.id, fish('dock-sprat', 40, 5));
    await store.recordCatch(player.id, fish('dock-sprat', 90, 5));
    await store.recordCatch(player.id, fish('dock-sprat', 60, 5));
    await store.recordCatch(player.id, fish('pier-darter', 300, 12));

    const saved = await store.load(player.id);
    expect(saved.xp).toBe(27);
    expect(saved.species).toEqual(['dock-sprat', 'pier-darter']);
    const owned = await database.db.select().from(items).where(eq(items.playerId, player.id));
    expect(owned).toHaveLength(4);
    expect(new Set(owned.map((item) => item.id)).size).toBe(4);
    const [sprats] = await database.db
      .select()
      .from(speciesProgress)
      .where(eq(speciesProgress.fishId, 'dock-sprat'));
    expect(sprats).toMatchObject({ catches: 3, heaviestGrams: 90 });
  });

  it('saves nothing at all when any part of it fails', async () => {
    const before = await database.db.select().from(items);
    await expect(
      store.recordCatch('00000000-0000-0000-0000-000000000000', fish('dock-sprat', 40)),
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
