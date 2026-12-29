import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { rowsOf } from './boards.ts';
import { type OpenDatabase, openDatabase } from './database.ts';
import { authUser } from './schema.ts';

let database: OpenDatabase;
beforeAll(async () => {
  database = await openDatabase();
}, 60_000);
afterAll(() => database.close());

it('locks every table there is', async () => {
  const tables = await rowsOf<{ name: string; locked: boolean }>(
    database.db,
    sql`
      select c.relname as name, c.relrowsecurity as locked
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r', 'p')`,
  );
  expect(tables.length).toBeGreaterThan(60);
  expect(tables.filter((one) => !one.locked).map((one) => one.name)).toEqual([]);
});

it('shows a stranger nothing, even one who was given every right to the tables', async () => {
  const { db } = database;
  await db
    .insert(authUser)
    .values({ id: 'somebody', name: 'player', email: 'a@example.test', emailVerified: true });
  await db.execute(sql`create role stranger`);
  await db.execute(sql`grant usage on schema public to stranger`);
  await db.execute(sql`grant all on all tables in schema public to stranger`);
  await db.transaction(async (tx) => {
    await tx.execute(sql`set local role stranger`);
    expect(await tx.select().from(authUser)).toEqual([]);
    expect(await tx.delete(authUser).returning()).toEqual([]);
  });
  await expect(
    db.transaction(async (tx) => {
      await tx.execute(sql`set local role stranger`);
      await tx
        .insert(authUser)
        .values({ id: 'stranger', name: 'player', email: 'b@example.test', emailVerified: true });
    }),
  ).rejects.toThrow();
  expect((await db.select().from(authUser)).map((one) => one.id)).toEqual(['somebody']);
});
