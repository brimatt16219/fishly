import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import type { Database } from '../db/database.ts';
import * as schema from '../db/schema.ts';
import { checkSoundness } from '../db/soundness.ts';
import { liveUrl, stamp } from './liveDatabase.ts';

/**
 * `pnpm sound`: says whether the database at DATABASE_URL is whole, such as a
 * copy just restored from a backup, before a game server is pointed at it. It
 * only reads: unlike a server it does not even bring the tables up to date.
 * With `sums`, a number for each table, to compare two copies by.
 */
const sums = process.argv.includes('sums');
const client = postgres(liveUrl(), { max: 1, prepare: false, onnotice: () => {} });
try {
  const found = await checkSoundness(drizzle({ client, schema }) as unknown as Database, sums);
  for (const { name, rows, sum } of found.tables) {
    if (rows > 0 || sums)
      console.log(`${String(rows).padStart(9)}  ${name}${sum ? `  ${sum}` : ''}`);
  }
  const { done, known } = found.migrations;
  console.log(`\nChanges to the tables: ${done} of the ${known} this version knows.`);
  if (found.newest) console.log(`Coins last moved in it at ${stamp(found.newest)} UTC.`);
  if (found.problems.length === 0) console.log('Nothing is wrong with it.');
  for (const problem of found.problems) console.log(`WRONG: ${problem}`);
  if (found.problems.length > 0) process.exitCode = 1;
} finally {
  await client.end({ timeout: 5 });
}
