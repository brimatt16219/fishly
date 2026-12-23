import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sayFault } from '../edge/faults.ts';
import { serverReport } from '../gameServer.ts';
import { type OpenDatabase, openDatabase } from './database.ts';
import { cleanReport, ErrorLog, KEEP_DAYS } from './ErrorLog.ts';

let database: OpenDatabase;
let log: ErrorLog;

beforeAll(async () => {
  database = await openDatabase();
  log = new ErrorLog(database.db);
}, 30_000);
afterAll(async () => {
  await database.close();
});

describe('cleaning an error report', () => {
  it('takes out email addresses, query strings and long numbers', () => {
    const clean = cleanReport({
      source: 'page',
      message: 'No player for tester1@example.test with key 12345678',
      place: 'at start (https://fishly.example/assets/main.js?player=secret#top:10:5)',
      version: 'abc123',
    });
    expect(clean.message).toBe('No player for [email] with key [number]');
    expect(clean.place).toBe('at start (https://fishly.example/assets/main.js)');
    expect(clean.message + clean.place).not.toContain('secret');
  });

  it('says nothing of what was asked of the database, nor of whom', async () => {
    const id = '0b9f1c52-6d0e-4b53-9a0a-3f1f6f0b7f11';
    const { db } = database;
    // One of the database's own errors, with the values of the query in it.
    const failed = await db
      .execute(sql`select * from players where id = ${'Meet me at the old pier'}::uuid`)
      .then(
        () => undefined,
        (error: unknown) => error,
      );
    const { message } = cleanReport(serverReport(failed, 'a test'));
    expect(message).toContain('invalid input syntax for type uuid');
    expect(message).not.toContain('old pier');
    const mine = cleanReport({
      source: 'server',
      message: `Player ${id} cannot sell 1 of those fish`,
      place: 'at a',
      version: 'v',
    });
    expect(mine.message).toBe('Player [id] cannot sell 1 of those fish');
  });

  it("writes neither into the host's log", () => {
    const said: unknown[] = [];
    const real = console.error;
    console.error = (...all: unknown[]) => said.push(...all);
    const cause = new Error(
      'duplicate key value violates unique constraint "auth_user_email_unique"',
    );
    const error = new Error('Failed query: insert into auth_user\nparams: 1,somebody@example.test');
    Object.assign(error, { cause, query: 'insert' });
    try {
      sayFault('Signing in failed:', error);
    } finally {
      console.error = real;
    }
    expect(said.join('\n')).toContain('auth_user_email_unique');
    expect(said.join('\n')).not.toContain('somebody');
  });

  it('keeps only the top of the stack and cuts everything to length', () => {
    const clean = cleanReport({
      source: 'server',
      message: 'x'.repeat(1000),
      place: Array.from({ length: 30 }, (_, i) => `at line ${i}`).join('\n'),
      version: 'v1 <script>',
    });
    expect(clean.message).toHaveLength(300);
    expect(clean.place.split('\n')).toHaveLength(8);
    expect(clean.version).toBe('v1script');
  });
});

describe('the error log', () => {
  it('folds the same error into one row with a count', async () => {
    const report = { source: 'page', message: 'Boom', place: 'at a', version: 'v1' } as const;
    await log.record(report);
    await log.record(report);
    await log.record({ ...report, version: 'v2' });
    const kept = (await log.recent()).filter((row) => row.message === 'Boom');
    expect(kept.map((row) => [row.version, row.count]).sort()).toEqual([
      ['v1', 2],
      ['v2', 1],
    ]);
  });

  it(`deletes errors not seen for ${KEEP_DAYS} days`, async () => {
    const long = new Date('2026-01-01T00:00:00Z');
    await log.record({ source: 'server', message: 'Old', place: '', version: 'v0' }, long);
    const later = new Date(long.getTime() + (KEEP_DAYS + 1) * 24 * 60 * 60 * 1000);
    await log.record({ source: 'server', message: 'Fresh', place: '', version: 'v0' }, later);
    expect(await log.prune(later)).toBe(1);
    const left = (await log.recent()).map((row) => row.message);
    expect(left).toContain('Fresh');
    expect(left).not.toContain('Old');
  });
});
