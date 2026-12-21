import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { openPostgres } from './db/database.ts';
import { ErrorLog } from './db/ErrorLog.ts';

/**
 * `pnpm errors`: prints the errors the page and the game server have
 * reported, newest first, from the database at DATABASE_URL, which can be
 * put in `apps/server/.env.production` (git ignores it). Reading needs no
 * server running. `pnpm errors 100` prints more.
 */
const ENV_FILE = fileURLToPath(new URL('../.env.production', import.meta.url));
if (!process.env.DATABASE_URL && existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    'Set DATABASE_URL to the database to read, or put it in apps/server/.env.production',
  );
  process.exit(1);
}
const limit = Math.max(1, Math.min(500, Number(process.argv[2] ?? 30) || 30));
const database = await openPostgres(url);
try {
  const rows = await new ErrorLog(database.db).recent(limit);
  if (rows.length === 0) console.log('No errors reported.');
  for (const row of rows) {
    const seen = row.lastSeen.toISOString().replace('T', ' ').slice(0, 16);
    console.log(`\n${seen}  ${row.source}  ${row.version}  x${row.count}`);
    console.log(`  ${row.message}`);
    for (const line of row.place.split('\n').filter(Boolean)) console.log(`    ${line.trim()}`);
  }
} finally {
  await database.close();
}
