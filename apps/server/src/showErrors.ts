import { ErrorLog } from './db/ErrorLog.ts';
import { openLiveDatabase, stamp } from './tools/liveDatabase.ts';

/**
 * `pnpm errors`: prints the errors the page and the game server have
 * reported, newest first, from the database at DATABASE_URL, which can be
 * put in `apps/server/.env.production` (git ignores it). Reading needs no
 * server running. `pnpm errors 100` prints more.
 */
const limit = Math.max(1, Math.min(500, Number(process.argv[2] ?? 30) || 30));
const database = await openLiveDatabase();
try {
  const rows = await new ErrorLog(database.db).recent(limit);
  if (rows.length === 0) console.log('No errors reported.');
  for (const row of rows) {
    const seen = stamp(row.lastSeen);
    console.log(`\n${seen}  ${row.source}  ${row.version}  x${row.count}`);
    console.log(`  ${row.message}`);
    for (const line of row.place.split('\n').filter(Boolean)) console.log(`    ${line.trim()}`);
  }
} finally {
  await database.close();
}
