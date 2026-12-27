import { FLEETING } from '@fishly/content';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from './database.ts';
import { woodStages } from './schema.ts';
import { WoodStages } from './woodStages.ts';

const rules = FLEETING.wood;
const HOUR = 3_600_000;
let database: OpenDatabase;
beforeAll(async () => {
  database = await openDatabase();
}, 30_000);
beforeEach(() => database.db.delete(woodStages));
afterAll(() => database.close());

describe('the wood that every server grows', () => {
  it('is one wood, whichever server is given to, and goes on to its next age once', async () => {
    let ahead = 0;
    const now = () => Date.now() + ahead;
    const [a, b] = [
      new WoodStages(database.db, rules, now),
      new WoodStages(database.db, rules, now),
    ];
    a.give(12);
    expect(a.stage.given).toBe(12);
    await a.flush();
    b.give(20);
    await b.flush();
    expect(b.stage).toMatchObject({ n: 0, given: 32 });
    await a.flush();
    expect(a.stage.given).toBe(32);
    // It has enough, and stands for its first hour all the same.
    ahead = rules.lasts.least * HOUR + 1000;
    await Promise.all([a.flush(), b.flush()]);
    await Promise.all([a.flush(), b.flush()]);
    expect(a.stage).toMatchObject({ n: 1, given: 0 });
    expect(b.stage).toEqual(a.stage);
    // It was given to fast, so the next needs more.
    expect(a.stage.needs).toBeGreaterThan(rules.needs.least);
    expect(await database.db.$count(woodStages)).toBe(2);
  });

  it('grows by itself, and loses nothing given while it could not be written', async () => {
    let ahead = 0;
    const alone = new WoodStages(database.db, rules, () => Date.now() + ahead);
    await alone.flush();
    ahead = rules.lasts.most * HOUR + 1000;
    await alone.flush();
    expect(alone.stage).toMatchObject({ n: 1, needs: rules.needs.least });
    const broken = {
      select: database.db.select.bind(database.db),
      update: () => {
        throw new Error('The line is down');
      },
    } as never;
    const cut = new WoodStages(broken, rules);
    cut.give(7);
    await expect(cut.flush()).rejects.toThrow('The line is down');
    expect(cut.stage.given).toBe(7);
  });
});
