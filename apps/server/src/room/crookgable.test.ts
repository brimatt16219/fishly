import { INSIDE_ROOMS, INSIDES, THIEVES_MARK as MARK, MARKET } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type DoorMessage,
  insideAt,
  type MarketMessage,
  ROOM,
  thresholdsOf,
  waresOn,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';
import type { Undersold } from './Undersold.ts';

/** The thieves' city through a real room: its two shut doors, and its market of five nights. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const JOBS = ['a-fish-for-nobody', 'nobody-asks', MARK];
const doors = thresholdsOf(INSIDES, INSIDE_ROOMS);
const outside = (id: string) => {
  // Where one stands who has just come out.
  const back = doors.find((one) => one.door.id === id && one.side === 'b');
  if (!back) throw new Error(id);
  return back.to;
};
const roomOf = (page: Page) =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
const have = (page: Page, quest: string, step: number, done: boolean): void => {
  const { records } = page.seat.quests as unknown as { records: Map<string, object> };
  records.set(quest, { quest, step, count: 0, found: [], done });
};
const marketOf = (page: Page) => (page.server as unknown as { market: Undersold }).market;
const ask = <T extends MarketMessage['type']>(page: Page, request: object, type: T) =>
  page.ask<Extract<MarketMessage, { type: T }>>(ROOM.market, request, type);

describe('the mark of the Quiet Hands', () => {
  it('is three jobs, each of which wants the one before it', () => {
    const jobs = JOBS.map((id) => CONTENT.quests.find((quest) => quest.id === id));
    expect(jobs.map((job) => job?.needs?.quests ?? [])).toEqual([[], [JOBS[0]], [JOBS[1]]]);
    for (const job of jobs) expect(job?.giver).toBe('whist');
  });

  it('opens the Blind Gate and the Tall Story for good, and nothing less does', async () => {
    const page = await pages.join('thumb');
    const { room, seat } = page;
    for (const id of ['blind-gate', 'tall-story-door']) {
      const { x, z } = outside(id);
      const through = { type: 'through', door: id, side: 'a' };
      page.stand(x, z);
      (seat.quests as unknown as { records: Map<string, object> }).records.clear();
      expect(await page.ask<DoorMessage>(ROOM.door, through, 'refused')).toMatchObject({
        problem: 'shut',
      });
      // Two jobs done and the third in hand is not a mark.
      have(page, JOBS[0] ?? '', 0, true);
      have(page, JOBS[1] ?? '', 0, true);
      have(page, MARK, 0, false);
      expect((await page.ask<DoorMessage>(ROOM.door, through, 'refused')).problem).toBe('shut');
      expect(roomOf(page)).toBeUndefined();
      have(page, MARK, 0, true);
      room.send(ROOM.door, through);
      await until(() => roomOf(page) !== undefined, id);
    }
  });

  it('is not asked for at the tavern', async () => {
    const page = await pages.join('soup');
    const { x, z } = outside('snug-door');
    page.stand(x, z);
    page.room.send(ROOM.door, { type: 'through', door: 'snug-door', side: 'a' });
    await until(() => roomOf(page) === 'crookgable-snug', 'the Snug');
  });
});

describe('the Blind Market', () => {
  const stalls = MARKET.stalls.filter(({ town }) => town === 'crookgable');

  it('has everything out within a round, and never two nights the same behind the gate', () => {
    expect(stalls).toHaveLength(4);
    for (const stall of stalls) {
      const round = stall.round ?? 2;
      const nights = Array.from({ length: round }, (_, i) =>
        waresOn(stall, 300 + i).map(({ id }) => id),
      );
      expect(new Set(nights.flat()).size, stall.id).toBe(stall.wares.length);
      expect(new Set(nights.map(String)).size, stall.id).toBe(round);
      // Coins, and a price that is on the board: nothing is drawn by lot.
      for (const { price } of stall.wares) expect(price, stall.id).toBeGreaterThan(0);
    }
  });

  it('sells what the night has put out, at its stall, and nothing of another night', async () => {
    const page = await pages.join('customer');
    const market = marketOf(page);
    page.room.send(ROOM.clock, { give: { level: 100, coins: 400_000 } });
    await until(() => page.seat.bag.coins >= 400_000, 'the coins');
    const stall = stalls.find(({ id }) => id === 'somebody-else');
    if (!stall) throw new Error('No stall');
    const out = waresOn(stall, market.night).map(({ id }) => id);
    const other = stall.wares.find(({ id }) => !out.includes(id));
    const [ware] = out;
    if (!other || !ware) throw new Error('No ware');
    const buy = (id: string) => ({
      type: 'buy',
      stall: stall.id,
      ware: id,
      count: 1,
      night: market.night,
    });
    page.stand(stall.x + 8, stall.z);
    expect((await ask(page, buy(ware), 'refused')).problem).toBe('away');
    page.stand(stall.x, stall.z);
    expect((await ask(page, buy(other.id), 'refused')).problem).toBe('changed');
    const before = page.seat.bag.coins;
    await ask(page, buy(ware), 'bought');
    const price = stall.wares.find(({ id }) => id === ware)?.price ?? 0;
    expect(page.seat.bag.coins).toBe(before - price);
    expect(page.seat.guildThings.has(ware)).toBe(true);
  });
});
