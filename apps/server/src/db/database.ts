import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle, type PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import * as schema from './schema.ts';

/** The SQL migrations written by `pnpm db:generate`, applied in order on start. */
const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

export type Database = PgliteDatabase<typeof schema>;
/** A transaction on the database, as `db.transaction` hands it to its callback. */
export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export interface OpenDatabase {
  db: Database;
  close(): Promise<void>;
}

/**
 * Opens the development database and brings its tables up to date. It is
 * PGlite, PostgreSQL built into the server process, keeping its files in
 * `dataDir`; with no folder it lives in memory and is gone when closed, as
 * the tests use it. The public game will use a managed PostgreSQL server
 * with the same migrations (task 1.16).
 */
export async function openDatabase(dataDir?: string): Promise<OpenDatabase> {
  if (dataDir !== undefined) mkdirSync(dataDir, { recursive: true });
  const client = dataDir === undefined ? new PGlite() : new PGlite(dataDir);
  await client.waitReady;
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return { db, close: () => client.close() };
}
