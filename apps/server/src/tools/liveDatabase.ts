import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type OpenDatabase, openPostgres } from '../db/database.ts';

const ENV_FILE = fileURLToPath(new URL('../../.env.production', import.meta.url));

/**
 * The hosted game's database, for the owner's commands (`pnpm errors`,
 * `pnpm watch` and the like): the one at DATABASE_URL, which can be put in
 * `apps/server/.env.production` (git ignores it). No server need be running.
 */
export async function openLiveDatabase(): Promise<OpenDatabase> {
  if (!process.env.DATABASE_URL && existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error(
      'Set DATABASE_URL to the database to read, or put it in apps/server/.env.production',
    );
    process.exit(1);
  }
  return openPostgres(url);
}

/** A moment as the commands print it: "2026-12-22 21:40". */
export const stamp = (at: Date | number): string =>
  new Date(at).toISOString().replace('T', ' ').slice(0, 16);
