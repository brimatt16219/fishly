import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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
