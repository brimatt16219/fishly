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

/** Hears a channel of the database (LISTEN) until what it gives back is called. */
export type Listen = (
  channel: string,
  hear: (text: string) => void,
) => Promise<() => Promise<void>>;

export interface OpenDatabase {
  db: Database;
  listen: Listen;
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
  return {
    db,
    listen: (channel, hear) => client.listen(channel, hear),
    close: () => client.close(),
  };
}

/** Connections the game server keeps open to a database server. One room needs few. */
const POOL = 5;
/** Whoever holds this lock brings the tables up to date. Any number that nothing else uses. */
const MIGRATING = 5_370_040;

/**
 * Opens a PostgreSQL server at `url`, such as Supabase's, and brings its
 * tables up to date with the same migrations as the development database.
 * Prepared statements are off, so the address may be a connection pooler's.
 * A test that stands PGlite behind the address says one connection: it has no more.
 */
export async function openPostgres(url: string, max = POOL): Promise<OpenDatabase> {
  // Migrations announce what they skip; the server's log does not need it.
  const settings = { prepare: false, onnotice: () => {} } as const;
  // Of several servers that start at once, one does it and the others wait. The lock goes
  // with its connection, so it is one of its own, and gone before the others open.
  const first = postgres(url, { ...settings, max: 1 });
  try {
    await first`select pg_advisory_lock(${MIGRATING})`;
    await migratePostgres(drizzlePostgres({ client: first, schema }), {
      migrationsFolder: MIGRATIONS,
    });
    await first`select pg_advisory_unlock(${MIGRATING})`;
  } finally {
    await first.end({ timeout: 5 });
  }
  const client = postgres(url, { ...settings, max });
  return {
    db: drizzlePostgres({ client, schema }),
    // On a connection of its own, which the driver opens again and listens on again if it breaks.
    listen: async (channel, hear) => (await client.listen(channel, hear)).unlisten,
    close: () => client.end({ timeout: 5 }),
  };
}
