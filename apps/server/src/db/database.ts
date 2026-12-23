import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import { migrate as migratePostgres } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from './schema.ts';

/** The SQL migrations written by `pnpm db:generate`, applied in order on start. */
const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** The game's database, whichever PostgreSQL it is: built in for development, or a server. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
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
 * the tests use it.
 */
export async function openDatabase(dataDir?: string): Promise<OpenDatabase> {
  if (dataDir !== undefined) mkdirSync(dataDir, { recursive: true });
  const client = dataDir === undefined ? new PGlite() : new PGlite(dataDir);
  await client.waitReady;
  const db = drizzlePglite({ client, schema });
  await migratePglite(db, { migrationsFolder: MIGRATIONS });
  return { db, close: () => client.close() };
}

/** Connections the game server keeps open to a database server. One room needs few. */
const POOL = 5;

/**
 * Opens a PostgreSQL server at `url`, such as Supabase's, and brings its
 * tables up to date with the same migrations as the development database.
 * Prepared statements are off, so the address may be a connection pooler's.
 * A test that stands PGlite behind the address says one connection: it has no more.
 */
export async function openPostgres(url: string, max = POOL): Promise<OpenDatabase> {
  const client = postgres(url, {
    max,
    prepare: false,
    // Migrations announce what they skip; the server's log does not need it.
    onnotice: () => {},
  });
  const db = drizzlePostgres({ client, schema });
  await migratePostgres(db, { migrationsFolder: MIGRATIONS });
  return { db, close: () => client.end({ timeout: 5 }) };
}
