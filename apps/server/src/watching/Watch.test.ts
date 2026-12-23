import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { watch as table } from '../db/schema.ts';
import { flip, switchedOff } from '../db/switches.ts';
import { decide, listWatched, loadWatch, pruneWatch, saveWatch, standings } from '../db/watch.ts';
import { FIGHTS_KEPT, type KeptFight, Watch } from './Watch.ts';

const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

let database: OpenDatabase;
let store: PlayerStore;
beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
}, 30_000);
afterAll(() => database.close());

const newPlayer = async () => (await store.devPlayer(randomUUID(), 'driftwood-rod')).id;

const FIGHT: Omit<KeptFight, 'at'> = {
  fishId: 'dock-sprat',
  seed: 1,
  rod: { luck: 0, lure: 0, control: 0, calm: 0, strength: 10 },
  toggles: [1, 2],
  strike: 20,
  landed: true,
};
const NO_TRACE = { fish: [], bar: [], speed: [], held: [], setup: {} } as never;

/** An evening of a script: strikes far too fast, and all the same. */
function script(watch: Watch): void {
  for (let i = 0; i < 60; i++) {
    watch.cast(0.8, 1000);
    watch.strike(20);
    watch.fight(NO_TRACE, FIGHT);
  }
}

describe('the watch over a player', () => {
  it('limits after two evenings, carried through the database from seat to seat', async () => {
    const id = await newPlayer();
    let now = Date.now();
    const sit = async () => new Watch(await loadWatch(database.db, id), () => now);
    const leave = async (watch: Watch) => {
      const was = watch.standing;
      await saveWatch(database.db, id, was, watch.takeStock());
    };

    const first = await sit();
    script(first);
    await leave(first);
    expect(await loadWatch(database.db, id)).toMatchObject({
      standing: { state: 'watched' },
      signs: ['fast', 'even', 'power', 'pause'],
      // It began again at nothing.
      numbers: { strikes: [], fights: 0 },
    });
    expect((await loadWatch(database.db, id))?.fights).toHaveLength(FIGHTS_KEPT);

    // One cast the next day does not make a second flag.
    now += 20 * HOUR;
    const second = await sit();
    second.cast(0.8, 1000);
    second.strike(20);
    await leave(second);
    expect((await sit()).standing.state).toBe('watched');

    const third = await sit();
    script(third);
    await leave(third);
    const limited = await sit();
    expect(limited.limited).toBe(true);
    now += 15 * DAY;
    expect((await sit()).limited).toBe(false);
  });

  it('keeps no fights of somebody who was never flagged', async () => {
    const id = await newPlayer();
    const watch = new Watch();
    watch.cast(0.5);
    watch.fight(NO_TRACE, FIGHT);
    await saveWatch(database.db, id, watch.standing, watch.takeStock());
    expect((await loadWatch(database.db, id))?.fights).toEqual([]);
  });

  it('lets a person’s word stand, though the player still sits', async () => {
    const id = await newPlayer();
    const watch = new Watch(await loadWatch(database.db, id));
    const was = watch.standing;
    await saveWatch(database.db, id, was, watch.takeStock());
    await decide(database.db, id, 'cleared', 90);
    script(watch);
    const decided = await saveWatch(database.db, id, watch.standing, watch.takeStock());
    expect(decided?.state).toBe('cleared');
    if (decided) watch.told(decided);
    script(watch);
    expect(watch.takeStock()).toMatchObject({
      standing: { state: 'cleared' },
      signs: [],
      fights: [],
    });
    expect((await standings(database.db, [id])).get(id)?.state).toBe('cleared');
    // A limit by a person has no end of its own.
    await decide(database.db, id, 'limited');
    const later = new Watch(await loadWatch(database.db, id), () => Date.now() + 400 * DAY);
    expect(later.limited).toBe(true);
  });

  it('forgets the fights after 30 days, and the numbers of who stays away', async () => {
    const id = await newPlayer();
    const watch = new Watch();
    const was = watch.standing;
    script(watch);
    await saveWatch(database.db, id, was, watch.takeStock());
    expect((await listWatched(database.db)).map(({ playerId }) => playerId)).toContain(id);
    await pruneWatch(database.db);
    expect((await loadWatch(database.db, id))?.fights).toHaveLength(FIGHTS_KEPT);
    await pruneWatch(database.db, new Date(Date.now() + 31 * DAY));
    expect(await loadWatch(database.db, id)).toMatchObject({
      standing: { state: 'none' },
      fights: [],
      signs: [],
      numbers: undefined,
      found: undefined,
    });
    const [row] = await database.db.select().from(table).where(eq(table.playerId, id));
    expect(row?.fightsFrom).toBeNull();
  });
});

describe('the owner’s switches', () => {
  it('start with the limits off and trading on, and flip', async () => {
    expect([...(await switchedOff(database.db))]).toEqual(['limits']);
    await flip(database.db, 'trading', true);
    await flip(database.db, 'limits', false);
    expect([...(await switchedOff(database.db))]).toEqual(['trading']);
    await flip(database.db, 'trading', false);
    await flip(database.db, 'limits', true);
  });
});
