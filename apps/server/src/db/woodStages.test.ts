import { FLEETING, HALF_MADE } from '@fishly/content';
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

  it('counts the works of the island by themselves, and a finished one stays finished', async () => {
    let ahead = 0;
    const now = () => Date.now() + ahead;
    const { work } = HALF_MADE;
    const spilt: number[] = [];
    const island = (ends: number) =>
      new WoodStages(database.db, work, now, {
        of: 'half-works',
        ends,
        spill: (points) => spilt.push(points),
      });
    const wood = new WoodStages(database.db, rules, now);
    const [a, b] = [island(2), island(2)];
    expect(a.isKnown).toBe(false);
    a.give(work.needs.least);
    b.give(5);
    wood.give(3);
    await Promise.all([a.flush(), b.flush(), wood.flush()]);
    await a.flush();
    expect(a.isKnown).toBe(true);
    expect(a.stage).toMatchObject({ n: 0, given: work.needs.least + 5 });
    expect(wood.stage).toMatchObject({ n: 0, given: 3 });
    // Both see at once that the first is done, and it is done once.
    ahead += work.lasts.least * HOUR + 1000;
    await Promise.all([a.flush(), b.flush()]);
    await b.flush();
    expect(b.stage).toMatchObject({ n: 1, given: 0 });
    ahead += work.lasts.most * HOUR + 1000;
    await Promise.all([a.flush(), b.flush()]);
    await b.flush();
    expect(b.stage).toMatchObject({ n: 2, needs: 0 });
    // There is no third plan yet: however long it is, two stay finished, and gifts go elsewhere.
    ahead += 40 * work.lasts.most * HOUR;
    b.give(7);
    await b.flush();
    expect(b.stage).toMatchObject({ n: 2, given: 0 });
    expect(spilt).toEqual([7]);
    // A later version of the game has one. It begins on the day it comes, and not years ago.
    const [c, d] = [island(3), island(3)];
    ahead = 0;
    await Promise.all([c.flush(), d.flush()]);
    expect(c.stage).toMatchObject({ n: 2, given: 0, needs: work.needs.least });
    expect(Date.now() - d.stage.began).toBeLessThan(60_000);
    await d.flush();
    expect(d.stage.n).toBe(2);
  });
});
