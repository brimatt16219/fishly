import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { type Database, type OpenDatabase, openDatabase } from './database.ts';
import {
  NOTE_DAYS,
  NOTE_MOST_DAYS,
  pruneModeration,
  REPORT_DAYS,
  TALLY_DAYS,
} from './moderation.ts';
import { PlayerStore } from './PlayerStore.ts';
import { notes, reports, tallies } from './schema.ts';
import { bandOf, Tallies, visitOf } from './tallies.ts';

const DAY = 24 * 60 * 60_000;
let database: OpenDatabase;
beforeAll(async () => {
  database = await openDatabase();
}, 30_000);
beforeEach(() => database.db.delete(tallies));
afterAll(() => database.close());

describe('counting what happens', () => {
  it('adds up by the day, also over two servers and what comes later', async () => {
    let now = Date.parse('2026-12-23T23:59:00Z');
    const [a, b] = [new Tallies(database.db, () => now), new Tallies(database.db, () => now)];
    a.add('landed', 'dock-sprat');
    a.add('landed', 'dock-sprat');
    a.add('lost', 'dock-sprat');
    b.add('landed', 'dock-sprat', 3);
    await Promise.all([a.flush(), b.flush()]);
    now += 2 * 60_000;
    a.add('landed', 'dock-sprat');
    await a.flush();
    await a.flush();
    const rows = await database.db.select().from(tallies).orderBy(tallies.day, tallies.kind);
    expect(rows).toEqual([
      { day: '2026-12-23', kind: 'landed', about: 'dock-sprat', count: 5 },
      { day: '2026-12-23', kind: 'lost', about: 'dock-sprat', count: 1 },
      { day: '2026-12-24', kind: 'landed', about: 'dock-sprat', count: 1 },
    ]);
  });

  it('keeps what could not be written for the next time', async () => {
    let fails = true;
    const flaky = {
      insert: (...args: Parameters<Database['insert']>) => {
        if (fails) throw new Error('away');
        return database.db.insert(...args);
      },
    } as unknown as Database;
    const counts = new Tallies(flaky);
    counts.add('missed');
    await expect(counts.flush()).rejects.toThrow('away');
    counts.add('missed');
    fails = false;
    await counts.stop();
    expect((await database.db.select().from(tallies))[0]?.count).toBe(2);
  });

  it('puts levels and visits in ranges', () => {
    expect([1, 4, 5, 10, 19, 299, 300].map(bandOf)).toEqual([
      '1 to 4',
      '1 to 4',
      '5 to 9',
      '10 to 19',
      '10 to 19',
      '200 to 299',
      '300',
    ]);
    expect([0, 5, 59, 60].map(visitOf)).toEqual([
      'under 5 min',
      '5 to 15 min',
      '15 to 60 min',
      'over an hour',
    ]);
  });
});

it('deletes reports, notes and counts once they have been kept long enough, and nothing open', async () => {
  const { db } = database;
  const store = new PlayerStore(db);
  const { id: a } = await store.devPlayer('prune-a', 'driftwood-rod');
  const { id: b } = await store.devPlayer('prune-b', 'driftwood-rod');
  const now = new Date();
  const ago = (days: number): Date => new Date(now.getTime() - days * DAY);
  const report = (said: string, status: string, closedAt: Date | null) => ({
    reporterId: a,
    reportedId: b,
    reason: 'rude',
    said,
    shown: said,
    context: [],
    status,
    closedAt,
    createdAt: ago(500),
  });
  await db
    .insert(reports)
    .values([
      report('open', 'open', null),
      report('lately', 'acted', ago(REPORT_DAYS - 1)),
      report('long ago', 'dismissed', ago(REPORT_DAYS + 1)),
    ]);
  const note = (text: string, createdAt: Date, readAt: Date | null) => ({
    text,
    createdAt,
    readAt,
    place: 'sea',
    x: 0,
    z: 0,
    level: 1,
    device: 'phone',
  });
  await db
    .insert(notes)
    .values([
      note('new', ago(100), null),
      note('read lately', ago(100), ago(NOTE_DAYS - 1)),
      note('read long ago', ago(200), ago(NOTE_DAYS + 1)),
      note('never read', ago(NOTE_MOST_DAYS + 1), null),
    ]);
  const day = (days: number): string => ago(days).toISOString().slice(0, 10);
  await db.insert(tallies).values([
    { day: day(TALLY_DAYS - 2), kind: 'level', about: '2', count: 1 },
    { day: day(TALLY_DAYS + 2), kind: 'level', about: '3', count: 1 },
  ]);
  await pruneModeration(db, now);
  expect((await db.select().from(reports)).map(({ said }) => said).sort()).toEqual([
    'lately',
    'open',
  ]);
  expect((await db.select().from(notes)).map(({ text }) => text).sort()).toEqual([
    'new',
    'read lately',
  ]);
  expect((await db.select().from(tallies)).map(({ about }) => about)).toEqual(['2']);
});
