import { randomUUID } from 'node:crypto';
import { NOTHING_KEPT, RODS } from '@fishly/content';
import { RODS_RECORD, ROOM, type RodMessage, readKept } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { RodWorks } from './RodWorks.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** What rods do besides catching fish, in a real room with a real database. */

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

/** What the room keeps to itself, for a test to look at. */
const insideOf = (page: Page) =>
  page.server as unknown as { rodWorks: RodWorks; gotAway(id: string): void };

const owner = async (key: string, rodId: string): Promise<string> => {
  const playerId = await pages.player(key);
  await pages.store.give(playerId, [{ kind: 'rod', id: rodId }]);
  return playerId;
};
const takeUp = async (page: Page, rodId: string): Promise<void> => {
  page.room.send(ROOM.fishing, { type: 'equip', rodId });
  await until(() => page.count(ROOM.fishing, 'kept') > 0, 'what the rod remembers');
};
const feed = (page: Page, fish: string) =>
  page.ask<RodMessage>(ROOM.rods, { type: 'feed', fish }, 'fed', 'refused');
const keptOf = async (playerId: string) => {
  const { quests } = await pages.store.load(playerId);
  return readKept(quests.find(({ quest }) => quest === RODS_RECORD)?.found ?? []);
};

describe('the rod that eats', () => {
  it('takes fish that wear its coat out of the bag, grows, and remembers it', async () => {
    const playerId = await owner('rod-eats', 'reefheart-rod');
    for (const coat of ['reefgrown', 'reefgrown', 'reefgrown', 'mossback']) {
      await pages.store.recordCatch(playerId, { ...SPRAT, coat }, randomUUID());
    }
    const dearest = { ...SPRAT, coat: 'reefgrown', shiny: true as const };
    await pages.store.recordCatch(playerId, dearest, randomUUID());
    const page = await pages.join('rod-eats');
    const held = page.seat.bag.view().fish;
    const [first, second, third] = held.filter((fish) => fish.coat === 'reefgrown' && !fish.shiny);
    const other = held.find(({ coat }) => coat === 'mossback');
    const dear = held.find(({ shiny }) => shiny);
    if (!first || !second || !third || !other || !dear) throw new Error('No fish');

    // Another rod in hand does not eat.
    expect(await feed(page, first.id)).toMatchObject({ problem: 'rod' });
    await takeUp(page, 'reefheart-rod');
    expect(await feed(page, other.id)).toMatchObject({ problem: 'fish' });
    expect(await feed(page, dear.id)).toMatchObject({ problem: 'kept' });
    expect(await feed(page, first.id)).toEqual({ type: 'fed', rodId: 'reefheart-rod', meals: 1 });
    // The same fish is not eaten twice.
    expect(await feed(page, first.id)).toMatchObject({ problem: 'fish' });
    await feed(page, second.id);
    expect(await feed(page, third.id)).toMatchObject({ meals: 3, grew: 'A first bud' });
    const { luck } = page.seat.host.gearIn({
      area: 'coral-steps',
      time: 'day',
      weather: 'clear',
    }).stats;
    expect(luck).toBe(64);
    await page.server.saved();
    await page.leave();
    const saved = await pages.store.load(playerId);
    expect(saved.fish.map(({ id }) => id).sort()).toEqual([other.id, dear.id].sort());
    expect((await keptOf(playerId)).get('reefheart-rod')).toEqual({ ...NOTHING_KEPT, meals: 3 });

    const again = await pages.join('rod-eats');
    expect(insideOf(again).rodWorks.of(again.seat.id, 'reefheart-rod').meals).toBe(3);
    await again.leave();
  }, 60_000);
});

describe('the rod that is a cup', () => {
  it('takes plain fish alone, until it is full', async () => {
    const playerId = await owner('rod-drinks', 'eighth-cup-rod');
    for (let i = 0; i < 9; i++) await pages.store.recordCatch(playerId, SPRAT, randomUUID());
    await pages.store.recordCatch(playerId, { ...SPRAT, coat: 'mossback' }, randomUUID());
    const page = await pages.join('rod-drinks');
    const held = page.seat.bag.view().fish;
    const plain = held.filter(({ coat }) => !coat).map(({ id }) => id);
    const coated = held.find(({ coat }) => coat)?.id ?? '';
    expect(await feed(page, plain[0] ?? '')).toMatchObject({ problem: 'rod' });
    await takeUp(page, 'eighth-cup-rod');
    expect(await feed(page, coated)).toMatchObject({ problem: 'fish' });
    for (const id of plain.slice(0, 7)) {
      expect(await feed(page, id)).not.toHaveProperty('full');
    }
    expect(await feed(page, plain[7] ?? '')).toMatchObject({ meals: 8, full: true });
    expect(await feed(page, plain[8] ?? '')).toMatchObject({ problem: 'full' });
    await page.server.saved();
    await page.leave();
    expect((await pages.store.load(playerId)).fish).toHaveLength(2);
    expect((await keptOf(playerId)).get('eighth-cup-rod')).toMatchObject({ meals: 8 });
  }, 60_000);
});

describe('what a rod leaves in the water', () => {
  it('lies there for everybody for a while, one for each player', async () => {
    await owner('rod-leaves', 'moonrake-rod');
    await pages.player('rod-guest');
    const page = await pages.join('rod-leaves');
    const guest = await pages.join('rod-guest');
    const leaves = RODS.find(({ id }) => id === 'moonrake-rod')?.gives?.leaves;
    if (!leaves) throw new Error('It leaves nothing');
    const { rodWorks } = insideOf(page);
    rodWorks.leave(page.seat.id, 'moonrake-rod', leaves, { x: -60, z: 170 });
    for (const one of [page, guest]) {
      await until(() => one.count(ROOM.rods, 'left') === 1, 'word of the light');
    }
    const told = guest.last<Extract<RodMessage, { type: 'left' }>>(ROOM.rods, 'left');
    expect(told?.all).toMatchObject([{ rodId: 'moonrake-rod', x: -60, z: 170 }]);
    expect(rodWorks.at(-60 + leaves.radius - 0.1, 170)).toMatchObject({ wait: leaves.wait });
    expect(rodWorks.at(-60 + leaves.radius + 0.1, 170)).toBeUndefined();
    rodWorks.leave(page.seat.id, 'moonrake-rod', leaves, { x: -40, z: 170 });
    expect(rodWorks.at(-60, 170)).toBeUndefined();
    expect(rodWorks.at(-40, 170)).toBeDefined();
    await page.leave();
    await guest.leave();
  }, 60_000);
});

describe('the rod for the clumsy', () => {
  it('comes by itself with the twenty-fifth fish that gets away, and once', async () => {
    const playerId = await pages.player('rod-clumsy');
    const page = await pages.join('rod-clumsy');
    const lose = () => insideOf(page).gotAway(page.seat.id);
    for (let i = 0; i < 24; i++) lose();
    expect(page.seat.bag.owns('all-thumbs-rod')).toBe(false);
    lose();
    expect(page.seat.bag.owns('all-thumbs-rod')).toBe(true);
    lose();
    await until(() => page.count(ROOM.bag, 'earned') === 1, 'word of the rod');
    expect(page.last(ROOM.bag, 'earned')).toMatchObject({
      things: [{ kind: 'rod', id: 'all-thumbs-rod' }],
    });
    await page.server.saved();
    await page.leave();
    expect((await pages.store.load(playerId)).rods).toEqual(['all-thumbs-rod']);
  }, 60_000);
});
