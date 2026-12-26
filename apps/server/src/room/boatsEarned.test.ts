import { FIRSTS, FISH, HUNTS, MORE_BOATS, POD, pageOf } from '@fishly/content';
import { FIRSTS_RECORD, POD_RECORD, ROOM } from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '../db/database.ts';
import { huntRecords, players, quests, speciesProgress } from '../db/schema.ts';
import { TestPages, until } from './testPages.ts';

/** The boats that are earned (`moreBoats.ts`), a way at a time, through a real database. */
const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

type Did = (db: Database, playerId: string) => Promise<unknown>;

const record = (db: Database, playerId: string, questId: string, count: number, found: string[]) =>
  db
    .insert(quests)
    .values({ playerId, questId, count, found })
    .onConflictDoUpdate({ target: [quests.playerId, quests.questId], set: { count, found } });

/** So much of each way as is wanted, or one less. */
const DOES: Readonly<Record<string, (less: number) => Did>> = {
  'sea-chest': (less) => (db, id) =>
    db
      .update(players)
      .set({ chests: 60 - less })
      .where(eq(players.id, id)),
  'big-mouth': (less) => (db, playerId) =>
    db.insert(huntRecords).values(
      HUNTS.hunts.slice(0, 8 - less).map(({ id: huntId }) => ({
        ...{ playerId, huntId, met: 1, landings: 1, lastVisit: 'long ago' },
      })),
    ),
  'layer-cake': (less) => (db, id) =>
    record(
      db,
      id,
      FIRSTS_RECORD,
      0,
      FIRSTS.slice(0, 80 - less).map((first) => `${first.id}:0`),
    ),
  'little-niece': (less) => (db, id) => record(db, id, POD_RECORD, 10 - less, []),
  scallop: (less) => (db, playerId) => {
    const page = pageOf(FISH, 'coral-steps');
    const enough = Math.ceil(page.length * 0.7);
    return db.insert(speciesProgress).values(
      page.slice(0, enough - less).map(({ id: fishId, weight }) => ({
        ...{ playerId, fishId, catches: 1, heaviestGrams: weight.min * 1000 },
      })),
    );
  },
};

describe('the boats that are earned', () => {
  it.each(Object.keys(DOES))('gives the %s for what it asks, and not before', async (boat) => {
    const before = await pages.join(`${boat}-less`);
    const { playerId } = before;
    await before.leave();
    await DOES[boat]?.(1)(pages.database.db, playerId);
    const short = await pages.join(`${boat}-less`);
    expect(short.seat.bag.view().boats).not.toContain(boat);
    await short.leave();

    const page = await pages.join(`${boat}-all`);
    expect(page.seat.bag.view().boats).not.toContain(boat);
    const { playerId: who } = page;
    await page.leave();
    await DOES[boat]?.(0)(pages.database.db, who);
    const again = await pages.join(`${boat}-all`);
    expect(again.seat.bag.view().boats).toContain(boat);
    await again.leave();
    // It is kept, and there is one of it.
    const later = await pages.join(`${boat}-all`);
    expect(later.seat.bag.view().boats.filter((id) => id === boat)).toHaveLength(1);
    await later.leave();
  });

  it('gives the boat of the whales beside them, once, and says so', async () => {
    const page = await pages.join('beside-the-whales');
    const { road } = (page.server as unknown as { pod: { road: import('@fishly/shared').PodRoad } })
      .pod;
    page.room.send(ROOM.clock, { pod: { crossing: 0, into: 600 } });
    const at = road.whales({ crossing: 0, metres: road.at(road.into(0, 600))?.metres ?? 0 })[0];
    if (!at) throw new Error('No whale');
    page.room.send(ROOM.clock, { afloat: { boat: 'rowboat', x: at.x + 14, z: at.z } });
    await until(() => page.seat.aboard !== undefined, 'the boat');
    expect(page.seat.bag.view().boats).not.toContain('little-niece');
    page.room.send(ROOM.clock, { pod: { minutes: 10 } });
    await until(
      () => page.seat.bag.view().boats.includes('little-niece'),
      'ten minutes beside them',
      15_000,
    );
    await until(() => page.heard[ROOM.pod]?.at(-1)?.passed === true, 'the word of it');
    expect(page.heard[ROOM.pod]?.at(-1)).toEqual({ minutes: 10, passed: true });
    const { playerId } = page;
    await page.leave();
    const kept = await pages.database.db
      .select()
      .from(quests)
      .where(and(eq(quests.questId, POD_RECORD), eq(quests.playerId, playerId)));
    expect(kept.map(({ count }) => count)).toEqual([10]);
  }, 20_000);

  it('asks for nothing that nobody can do', () => {
    for (const { id, earn } of MORE_BOATS) {
      if (earn?.by === 'firsts') expect(earn.count, id).toBeLessThan(FIRSTS.length);
      if (earn?.by === 'hunts') expect(earn.kinds, id).toBeLessThan(HUNTS.hunts.length);
      // No more than two crossings of the whales.
      if (earn?.by === 'pod') expect(earn.minutes * 60).toBeLessThan(POD.comes * 2);
    }
  });
});
