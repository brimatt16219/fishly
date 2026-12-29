import { CLAMS, onQuay, SCHOOL_NET } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type CaughtFish,
  PEARLS_RECORD,
  ROOM,
  SCHOOLS_RECORD,
  type ShoreMessage,
} from '@fishly/shared';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { items, players, quests, speciesProgress } from '../db/schema.ts';
import type { Passers } from './Passers.ts';
import { type Page, TestPages, until } from './testPages.ts';

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

/** At the end of the old quay, over the harbour. */
const QUAY = onQuay('pier', 0, 18.6);

type Inner = {
  passers: Passers;
  changeClock: (client: object, raw: object) => void;
  clients: { getById: (id: string) => object };
  save: (id: string, change: object) => void;
};
const inner = (page: Page): Inner => page.server as unknown as Inner;
const develop = (page: Page, raw: object): void => {
  const room = inner(page);
  room.changeClock(room.clients.getById(page.id), raw);
};
const refusals = (page: Page) => page.count(ROOM.shore, 'refused');
async function refused(page: Page, type: 'clam' | 'school'): Promise<string | undefined> {
  const before = refusals(page);
  page.room.send(ROOM.shore, { type });
  await until(() => refusals(page) > before, 'a no');
  return page.last<{ problem: string }>(ROOM.shore, 'refused')?.problem;
}
const recordOf = async (page: Page, questId: string) => {
  await page.seat.saving;
  const { db } = pages.database;
  const [row] = await db
    .select()
    .from(quests)
    .where(and(eq(quests.playerId, page.playerId), eq(quests.questId, questId)));
  return row;
};

describe('the clams', () => {
  it('give a pearl once, into the pouch, and it is written with the count', async () => {
    const page = await pages.join('pearls-a');
    expect(await refused(page, 'clam')).toBe('away');
    const [clam] = CLAMS.clams;
    if (!clam) throw new Error('No clams');
    page.stand(clam.x, clam.z);
    // It may be shut just now.
    let asked = 0;
    await until(
      () => {
        if (performance.now() - asked > 500) {
          asked = performance.now();
          page.room.send(ROOM.shore, { type: 'clam' });
        }
        return page.count(ROOM.shore, 'pearl') > 0;
      },
      'a pearl',
      CLAMS.every * 1000,
    );
    const told = page.last<Extract<ShoreMessage, { type: 'pearl' }>>(ROOM.shore, 'pearl');
    expect(told).toMatchObject({ clam: clam.id, first: true });
    expect(await refused(page, 'clam')).toBe('had');
    expect(page.count(ROOM.shore, 'pearl')).toBe(1);
    const row = await recordOf(page, PEARLS_RECORD);
    expect(row?.count).toBe(1);
    expect(row?.found).toContain(clam.id);
    await page.leave();
  }, 60_000);
});

describe('a net thrown over a school', () => {
  it('brings the whole of it, once, and has to dry', async () => {
    const page = await pages.join('schools-a');
    page.stand(QUAY.x, QUAY.z);
    expect(await refused(page, 'school')).toBe('net');
    const [net] = CONTENT.nets.kinds;
    page.seat.bag.made('net', net?.id ?? '', 1);
    inner(page).passers.scare(QUAY.x, QUAY.z, 40, performance.now() / 1000);
    expect(await refused(page, 'school')).toBe('none');
    develop(page, { weather: 'clear', shore: 'school' });
    const held = page.seat.bag.view().fish.length;
    page.room.send(ROOM.shore, { type: 'school' });
    await until(() => page.count(ROOM.shore, 'netted') === 1, 'the net');
    const { fish = [] } =
      page.last<Extract<ShoreMessage, { type: 'netted' }>>(ROOM.shore, 'netted') ?? {};
    expect(fish.length).toBeGreaterThanOrEqual(SCHOOL_NET.least);
    expect(new Set(fish.map(({ fishId }) => fishId)).size).toBe(1);
    expect(page.seat.bag.view().fish).toHaveLength(held + fish.length);
    expect(await refused(page, 'school')).toBe('wet');
    expect(await recordOf(page, SCHOOLS_RECORD)).toMatchObject({ count: 1 });
    const { db } = pages.database;
    const saved = await db.select().from(items).where(eq(items.playerId, page.playerId));
    expect(saved.filter(({ by }) => by === 'net')).toHaveLength(fish.length);
    await page.leave();
    // As wet after a reload as before it.
    const again = await pages.join('schools-a');
    again.stand(QUAY.x, QUAY.z);
    again.seat.bag.made('net', net?.id ?? '', 1);
    expect(await refused(again, 'school')).toBe('wet');
    await again.leave();
  }, 40_000);
});

describe('an animal of the sea', () => {
  it('is in the book and in no bag, and leaves its coins once', async () => {
    const page = await pages.join('animals-a');
    const fish = {
      fishId: 'drift-seal',
      grams: 90_000,
      size: 'normal',
      value: 0,
      letGo: 700,
      xp: 40,
      clean: true,
    } as unknown as CaughtFish;
    const before = page.seat.bag.view();
    inner(page).save(page.id, { type: 'catch', fish });
    const after = page.seat.bag.view();
    expect(after.fish).toHaveLength(before.fish.length);
    expect(after.coins).toBe(before.coins + 700);
    expect(page.seat.book.get(fish.fishId)?.catches).toBe(1);
    await page.seat.saving;
    const { db } = pages.database;
    const [row] = await db.select().from(players).where(eq(players.id, page.playerId));
    expect(row?.coins).toBe(after.coins);
    const its = and(eq(items.playerId, page.playerId), eq(items.contentId, fish.fishId));
    expect(await db.select().from(items).where(its)).toHaveLength(0);
    const known = await db
      .select()
      .from(speciesProgress)
      .where(
        and(eq(speciesProgress.playerId, page.playerId), eq(speciesProgress.fishId, fish.fishId)),
      );
    expect(known).toHaveLength(1);
    await page.leave();
  }, 40_000);
});
