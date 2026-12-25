import {
  BOAT_DOCKS,
  CAMPS,
  INNS,
  INSIDE_ROOMS,
  type Inn,
  innOf,
  SEA,
  TOWNSFOLK,
} from '@fishly/content';
import { ROOM, type TownMessage } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { items, players } from '../db/schema.ts';
import { readWhereabouts } from '../db/whereabouts.ts';
import { SPAWN } from './movement.ts';
import { BACK_WITHIN_MS } from './Returning.ts';
import { type Page, TestPages } from './testPages.ts';

/** Beds in the inns of the large towns, through real rooms and a database in memory. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const inn = (town: string): Inn => {
  const found = innOf(town);
  if (!found) throw new Error(`No inn in ${town}`);
  return found;
};
const isAt = (page: Page, { x, z }: { x: number; z: number }): void => {
  const at = page.seat.placed;
  expect(Math.hypot(at.x - x, at.z - z), `${at.x}, ${at.z} is not ${x}, ${z}`).toBeLessThan(0.01);
};
const everywhere = SEA.places.map(({ id }) => id);
const sleep = (page: Page, town: string, answer: 'slept' | 'refused') =>
  page.ask<TownMessage>(ROOM.town, { type: 'sleep', town }, answer);

/** Goes, and comes back so many milliseconds after. */
const backAfter = async (page: Page, ms: number): Promise<Page> => {
  const id = page.playerId;
  await page.leave();
  const [row] = await pages.database.db.select().from(players).where(eq(players.id, id));
  const was = readWhereabouts(row?.whereabouts);
  await pages.database.db
    .update(players)
    .set({ whereabouts: { ...was, at: Date.now() - ms } })
    .where(eq(players.id, id));
  return pages.join(page.key);
};
/** The tale that gives the lantern the mist asks for, told to its end. */
const LANTERN = { quest: 'a-light-that-answers', step: 9, count: 0, found: [], done: true };
const LONG = BACK_WITHIN_MS + 60_000;

describe('a bed in an inn', () => {
  it('is where the next visit begins, after a long break and not after a short one', async () => {
    const home = inn('lanternquay');
    await pages.player('sleeps-at-home');
    let page = await pages.join('sleeps-at-home');
    expect(page.last<TownMessage>(ROOM.town, 'bed')).toEqual({ type: 'bed', town: null });
    page.stand(home.bed.x, home.bed.z + 1.2);
    expect(await sleep(page, 'lanternquay', 'slept')).toMatchObject({ isNew: true });
    expect(await sleep(page, 'lanternquay', 'slept')).toMatchObject({ isNew: false });
    const quay = BOAT_DOCKS[0] ?? SPAWN;
    page.stand(quay.x, quay.z);

    page = await backAfter(page, 60_000);
    isAt(page, quay);
    expect(page.last<TownMessage>(ROOM.town, 'woke')).toBeUndefined();
    page = await backAfter(page, LONG);
    isAt(page, home.wakes);
    expect(page.last<TownMessage>(ROOM.town, 'bed')).toEqual({ type: 'bed', town: 'lanternquay' });
    expect(page.last<TownMessage>(ROOM.town, 'woke')).toBeDefined();
    await page.leave();
  }, 30_000);

  it('may be asked for of whoever keeps it, and moves with them to another town', async () => {
    const steps = inn('coral-steps');
    await pages.player('sleeps-around', undefined, { visited: everywhere });
    let page = await pages.join('sleeps-around');
    const keeper = TOWNSFOLK.people.find(({ id }) => id === steps.person);
    if (!keeper) throw new Error('Nobody keeps it');
    page.stand(keeper.x + 1, keeper.z);
    await sleep(page, 'coral-steps', 'slept');
    page = await backAfter(page, LONG);
    isAt(page, steps.wakes);
    // Across the sea from every other bed, none of them can be had.
    for (const { town } of INNS) {
      if (town === 'coral-steps') continue;
      expect(await sleep(page, town, 'refused')).toMatchObject({ problem: 'away' });
    }
    expect(await sleep(page, 'atlantis', 'refused')).toMatchObject({ problem: 'unknown' });
    await page.leave();
  }, 30_000);

  it('does not bring anybody where they could not land', async () => {
    await pages.player('sleeps-far', undefined, { visited: everywhere });
    let page = await pages.join('sleeps-far');
    // A friend's boat brought them into the mist, and they have no lantern of their own.
    page.stand(inn('mistmere-fen').wakes.x, inn('mistmere-fen').wakes.z);
    await sleep(page, 'mistmere-fen', 'slept');
    page = await backAfter(page, LONG);
    isAt(page, SPAWN);
    // It waits for them all the same.
    expect(page.last<TownMessage>(ROOM.town, 'bed')).toMatchObject({ town: 'mistmere-fen' });
    const id = page.playerId;
    await page.leave();
    await pages.store.setQuest(id, LANTERN);
    page = await backAfter(await pages.join('sleeps-far'), LONG);
    isAt(page, inn('mistmere-fen').wakes);
    await page.leave();
  }, 30_000);

  it('can be woken in, in every town, by whoever has been there and may be', async () => {
    const beds = [...INNS, ...CAMPS];
    for (const { town, wakes } of beds) {
      // The Captains' Cabins are down in the city, in a room of the Choir's own.
      const room = INSIDE_ROOMS.find(
        ({ inside, sea }) =>
          inside.of === town && Math.hypot(wakes.x - sea.x, wakes.z - sea.z) < sea.radius,
      );
      const place = room?.sea ?? SEA.places.find(({ id }) => id === town);
      expect(Math.hypot(wakes.x - (place?.x ?? 0), wakes.z - (place?.z ?? 0))).toBeLessThan(
        place?.radius ?? 0,
      );
    }
    const key = 'sleeps-everywhere';
    const id = await pages.player(key, undefined, { visited: everywhere });
    await pages.store.setQuest(id, LANTERN);
    // The huts of the Frostspire lie in the cold, and nobody gets to one without a coat, nor to the Choir without a suit.
    await pages.database.db
      .insert(items)
      .values(
        ['down-suit', 'canvas-suit'].map((contentId) => ({ playerId: id, kind: 'key', contentId })),
      );
    for (const { id: bed, wakes } of beds) {
      await pages.database.db.update(players).set({ inn: bed }).where(eq(players.id, id));
      const page = await backAfter(await pages.join(key), LONG);
      isAt(page, wakes);
      await page.leave();
    }
  }, 60_000);

  it('waits for whoever cannot go down to it without a suit', async () => {
    const key = 'sleeps-below';
    const id = await pages.player(key, undefined, { visited: everywhere });
    await pages.database.db.update(players).set({ inn: 'sunken-choir' }).where(eq(players.id, id));
    const page = await backAfter(await pages.join(key), LONG);
    isAt(page, SPAWN);
    await page.leave();
  }, 20_000);
});
