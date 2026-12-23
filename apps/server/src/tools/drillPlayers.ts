import { randomUUID } from 'node:crypto';
import { openPostgres } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';

/**
 * Puts a few made-up players into the database of the tests, for the restore
 * drill that GitHub runs with every change (`.github/workflows/checks.yml`).
 * It reads FISHLY_TEST_DATABASE_URL and nothing else, so that it can never
 * reach the players' own.
 */
const url = process.env.FISHLY_TEST_DATABASE_URL;
if (!url) throw new Error('Set FISHLY_TEST_DATABASE_URL to a database for tests');
const database = await openPostgres(url);
const store = new PlayerStore(database.db);
for (let i = 0; i < 25; i++) {
  const { id } = await store.devPlayer(randomUUID(), 'driftwood-rod');
  await store.pay(id, { coins: 100 * i + 1, xp: 40 * i, stock: { 'sea-oak': 1 + i } }, 'drill');
  for (let n = 0; n <= i % 4; n++) {
    await store.recordCatch(
      id,
      {
        fishId: 'dock-sprat',
        grams: 90 + n,
        size: 'normal',
        value: 3,
        xp: 2,
        clean: true,
        isNew: n === 0,
      },
      randomUUID(),
    );
  }
}
await database.close();
