import { readFileSync } from 'node:fs';
import { getTableName, is, sql } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';
import { rowsOf } from './boards.ts';
import type { Database, Transaction } from './database.ts';
import * as schema from './schema.ts';

/**
 * Whether a database is whole, such as one just restored from a backup: every
 * table is there, the sums agree that the game keeps twice, and new rows will
 * get ids nobody has. It only reads, and names no player.
 */

export interface Soundness {
  /** What is wrong, in plain words. Empty for a sound one. */
  problems: string[];
  migrations: { done: number; known: number };
  /** Rows in each table, and with `sums` a number made of all of them, to compare two copies by. */
  tables: { name: string; rows: number; sum?: string }[];
  /** When anything was last earned or spent in it: how old the copy is. */
  newest?: Date;
}

export const TABLES: readonly string[] = Object.values(schema)
  .filter((one) => is(one, PgTable))
  .map((one) => getTableName(one as PgTable))
  .sort();

const JOURNAL = new URL('../../drizzle/meta/_journal.json', import.meta.url);

export async function checkSoundness(db: Database, sums = false): Promise<Soundness> {
  // One look at everything, so that a server that is running does not change it in between.
  return db.transaction((tx) => look(tx, sums), {
    accessMode: 'read only',
    isolationLevel: 'repeatable read',
  });
}

async function look(tx: Transaction, sums: boolean): Promise<Soundness> {
  const read = <T>(query: ReturnType<typeof sql>): Promise<T[]> =>
    rowsOf<T>(tx as unknown as Database, query);
  const problems: string[] = [];
  const there = new Set(
    (
      await read<{ name: string }>(
        sql`select table_name as name from information_schema.tables where table_schema = 'public'`,
      )
    ).map(({ name }) => name),
  );
  const { entries } = JSON.parse(readFileSync(JOURNAL, 'utf8')) as { entries: unknown[] };
  const [kept] = await read<{ kept: boolean }>(
    sql`select to_regclass('drizzle.__drizzle_migrations') is not null as kept`,
  );
  const [done] = kept?.kept
    ? await read<{ count: number }>(
        sql`select count(*)::int as count from drizzle.__drizzle_migrations`,
      )
    : [];
  const migrations = { done: done?.count ?? 0, known: entries.length };
  if (migrations.done === 0) {
    problems.push(
      'It does not say which changes to its tables were made, so a server would make them all again.',
    );
  }
  if (migrations.done > migrations.known) {
    problems.push('It is from a newer version of the game than this one.');
  }
  // A copy from before a table was added is sound: the server adds it as it starts.
  if (migrations.done === migrations.known) {
    for (const name of TABLES) if (!there.has(name)) problems.push(`The table ${name} is missing.`);
  }

  const tables: Soundness['tables'] = [];
  for (const name of TABLES.filter((one) => there.has(one))) {
    const table = sql.identifier(name);
    const [row] = await read<{ rows: number; sum: string | null }>(
      sums
        ? sql`select count(*)::int as rows, md5(coalesce(string_agg(t::text, '|' order by t::text collate "C"), '')) as sum from ${table} t`
        : sql`select count(*)::int as rows, null as sum from ${table}`,
    );
    tables.push({ name, rows: row?.rows ?? 0, ...(row?.sum && { sum: row.sum }) });
  }
  if ((tables.find(({ name }) => name === 'players')?.rows ?? 0) === 0) {
    problems.push('There are no players in it.');
  }

  if (there.has('players') && there.has('ledger')) {
    const [coins] = await read<{ wrong: number }>(sql`
      select count(*)::int as wrong from players p
      left join (select player_id, sum(change) as sum from ledger group by player_id) l on l.player_id = p.id
      where p.coins <> coalesce(l.sum, 0)`);
    if (coins?.wrong) problems.push(`Players with other coins than the log says: ${coins.wrong}.`);
  }
  if (there.has('stock') && there.has('stock_log')) {
    const [parts] = await read<{ wrong: number }>(sql`
      select count(*)::int as wrong from stock s
      left join (select player_id, content_id, sum(change) as sum from stock_log group by 1, 2) l
        on l.player_id = s.player_id and l.content_id = s.content_id
      where s.count <> s.fished + coalesce(l.sum, 0)`);
    if (parts?.wrong)
      problems.push(`Parts in pouches that are not as the log says: ${parts.wrong}.`);
  }

  // Counters that lag behind would give a new row the id of an old one: the usual fault of a copy made by hand.
  const counters = await read<{ name: string; column: string; counter: string }>(sql`
    select c.table_name as name, c.column_name as "column",
      pg_get_serial_sequence(format('%I.%I', c.table_schema, c.table_name), c.column_name) as counter
    from information_schema.columns c
    where c.table_schema = 'public' and c.is_identity = 'YES' order by 1`);
  for (const { name, column, counter } of counters) {
    if (!TABLES.includes(name)) continue;
    const [row] = await read<{ behind: boolean }>(sql`
      select coalesce(max(${sql.identifier(column)}), 0) >
        (select case when is_called then last_value else last_value - 1 end from ${sql.raw(counter)}) as behind
      from ${sql.identifier(name)}`);
    if (row?.behind) problems.push(`The counter of ${name} is behind the rows it has.`);
  }

  const [last] = there.has('ledger')
    ? await read<{ at: string | Date | null }>(sql`select max(created_at) as at from ledger`)
    : [];
  return { problems, migrations, tables, ...(last?.at && { newest: new Date(last.at) }) };
}
