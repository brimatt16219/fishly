import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from './database.ts';
import { PlayerStore } from './PlayerStore.ts';
import { checkSoundness, TABLES } from './soundness.ts';

let database: OpenDatabase;
beforeAll(async () => {
  database = await openDatabase();
}, 30_000);
afterAll(() => database.close());

const problems = async () => (await checkSoundness(database.db)).problems;

it('says that an empty database has no players', async () => {
  const found = await checkSoundness(database.db);
  expect(found.problems).toEqual(['There are no players in it.']);
  expect(found.migrations.done).toBe(found.migrations.known);
  expect(found.tables.map(({ name }) => name)).toEqual(TABLES);
  expect(found.newest).toBeUndefined();
});

it('finds nothing wrong with one that was played in, and finds each thing that is broken in it', async () => {
  const { db } = database;
  const store = new PlayerStore(db);
  const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
  await store.pay(id, { coins: 500, xp: 10, stock: { 'sea-oak': 4 } }, 'test');
  const sound = await checkSoundness(db, true);
  expect(sound.problems).toEqual([]);
  expect(sound.newest).toBeInstanceOf(Date);
  expect((await checkSoundness(db, true)).tables).toEqual(sound.tables);

  await db.execute(sql`update players set coins = coins + 1`);
  await db.execute(sql`update stock set count = count + 1`);
  await db.execute(sql`alter sequence ledger_id_seq restart with 1`);
  await db.execute(sql`drop table notes`);
  expect(await problems()).toEqual([
    'The table notes is missing.',
    'Players with other coins than the log says: 1.',
    'Parts in pouches that are not as the log says: 1.',
    'The counter of ledger is behind the rows it has.',
  ]);
  expect((await checkSoundness(db, true)).tables).not.toEqual(sound.tables);
});
