import { randomUUID } from 'node:crypto';
import { FISH, QUESTS, RODS, SHOPS, TOWNSFOLK } from '@fishly/content';
import { type BagProblem, FINDINGS_RECORD, type QuestMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** What the shop asks for a rod: a level, a deed and the coins, and XP for finding things. */

const pages = new TestPages();
beforeAll(() => pages.open(), 60_000);
afterAll(() => pages.close());

const deed = QUESTS.find(({ opens }) => opens === 'lamplighter-rod');
const lamps = deed?.steps[0]?.task;
const amos = TOWNSFOLK.people.find(({ id }) => id === 'amos');
const [shop] = SHOPS.rodShops;
if (!deed || lamps?.by !== 'find' || !amos || !shop) throw new Error('No deed for the Lamplighter');

const ask = (page: Page, request: object, ...types: string[]) =>
  page.ask<QuestMessage>(ROOM.quest, request, ...types);
/** Tries to buy the rod, and says why not if it is not to be had. */
const buying = async (page: Page): Promise<BagProblem | undefined> => {
  page.stand(shop.x, shop.z + 1);
  const request = { type: 'buy', rodId: 'lamplighter-rod' };
  const { problem } = await page.ask<{ problem?: BagProblem }>(
    ROOM.bag,
    request,
    'bought',
    'refused',
  );
  return problem;
};

describe('the Lamplighter Rod', () => {
  it('asks for its level, then its deed, then its coins, and pays XP for a rod of their own', async () => {
    const playerId = await pages.player('deed-lamps', undefined, { xp: 100, coins: 2_500 });
    const page = await pages.join('deed-lamps');
    expect(await buying(page)).toBe('level');
    page.stand(amos.x + 1, amos.z);
    expect(await ask(page, { type: 'take', quest: deed.id }, 'refused', 'quests')).toMatchObject({
      problem: 'unknown',
    });
    page.seat.host.gainXp(5_000);
    expect(await buying(page)).toBe('deed');

    page.stand(amos.x + 1, amos.z);
    await ask(page, { type: 'take', quest: deed.id }, 'quests');
    for (const { id, x, z } of lamps.spots) {
      page.stand(x, z);
      await ask(page, { type: 'use', quest: deed.id, spot: id }, 'quests');
    }
    expect(await buying(page)).toBe('deed');
    page.stand(amos.x + 1, amos.z);
    await ask(page, { type: 'tell', quest: deed.id }, 'done');
    const { xp } = page.seat.host;
    expect(await buying(page)).toBeUndefined();
    await until(() => page.count(ROOM.quest, 'found') === 1, 'word of the rod');
    const { found } = page.last<{ found: { id: string; xp: number }[] }>(ROOM.quest, 'found') ?? {};
    expect(found).toMatchObject([{ kind: 'rod', id: 'lamplighter-rod' }]);
    expect(page.seat.host.xp).toBe(xp + (found?.[0]?.xp ?? 0));
    await page.server.saved();
    await page.leave();

    const saved = await pages.store.load(playerId);
    expect(saved.rods).toEqual(['lamplighter-rod']);
    // Back again, it is not paid for twice.
    const again = await pages.join('deed-lamps');
    expect(again.seat.host.xp).toBe(saved.xp);
    expect(again.count(ROOM.quest, 'found')).toBe(0);
  }, 60_000);

  it('stays with whoever has it, whatever their level and with no deed done', async () => {
    const playerId = await pages.player('deed-owner');
    await pages.store.give(playerId, [{ kind: 'rod', id: 'moonrake-rod' }] as never);
    const page = await pages.join('deed-owner');
    const asks = RODS.find(({ id }) => id === 'moonrake-rod')?.level ?? 0;
    expect(page.seat.host.level).toBeLessThan(asks);
    expect(page.seat.bag.owns('moonrake-rod')).toBe(true);
    page.room.send(ROOM.fishing, { type: 'equip', rodId: 'moonrake-rod' });
    await until(() => page.count(ROOM.fishing, 'equipped') === 1, 'the rod in hand');
  }, 60_000);
});

describe('XP for finding things', () => {
  it('comes quietly for what was found before, once, and at once for what is new', async () => {
    const playerId = await pages.player('deed-finder', undefined, { visited: ['coral-steps'] });
    for (const { id } of FISH.filter(({ area }) => area === 'near-isles')) {
      await pages.store.recordCatch(playerId, { ...SPRAT, fishId: id, xp: 0 }, randomUUID());
    }
    const page = await pages.join('deed-finder');
    const { xp } = page.seat.host;
    expect(xp).toBeGreaterThan(1_000);
    expect(page.count(ROOM.quest, 'found')).toBe(0);
    await page.server.saved();
    expect((await pages.store.load(playerId)).xp).toBe(xp);

    const { sight } = page.server as unknown as { sight: (seat: Page['seat'], id: string) => void };
    sight.call(page.server, page.seat, 'kettle-rock');
    sight.call(page.server, page.seat, 'kettle-rock');
    await until(() => page.count(ROOM.quest, 'found') === 1, 'word of the place');
    const now = page.seat.host.xp;
    expect(now).toBeGreaterThan(xp);
    await page.server.saved();
    await page.leave();
    const saved = await pages.store.load(playerId);
    expect(saved.xp).toBe(now);
    const kept = saved.quests.find(({ quest }) => quest === FINDINGS_RECORD);
    expect(kept?.found.sort()).toEqual([
      'page:near-isles',
      'place:coral-steps',
      'place:kettle-rock',
    ]);
    // The same record once more, as from a second window, is refused with its XP.
    if (!kept) throw new Error('Nothing kept');
    await expect(
      pages.store.setQuest(playerId, kept, { counted: true, pay: { coins: 0, xp: 500 } }),
    ).rejects.toThrow('already');
    expect((await pages.store.load(playerId)).xp).toBe(now);
  }, 60_000);
});
