import { INSIDE_ROOMS, INSIDES, MARKET, type MarketStall } from '@fishly/content';
import {
  type DoorMessage,
  insideAt,
  type MarketMessage,
  type MarketWord,
  ROOM,
  thresholdsOf,
  wallOf,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Page, TestPages, until } from './testPages.ts';
import type { Undersold } from './Undersold.ts';

/** The night market below the harbour, its word and its stalls, through a real room and a real database. */
const pages = new TestPages();
beforeAll(() => pages.open(), 30_000);
afterAll(() => pages.close());

const boat = thresholdsOf(INSIDES, INSIDE_ROOMS).find(
  ({ door, side }) => door.id === MARKET.door && side === 'a',
);
if (!boat) throw new Error('No boat');
const inside = (page: Page) =>
  page.server as unknown as { market: Undersold; state: { hour: number; night: number } };
const roomOf = (page: Page) =>
  insideAt(INSIDE_ROOMS, page.seat.placed.x, page.seat.placed.z)?.room.id;
const told = <T extends MarketMessage['type']>(page: Page, type: T) =>
  page.last(ROOM.market, type) as Extract<MarketMessage, { type: T }> | undefined;
const ask = <T extends MarketMessage['type']>(page: Page, request: object, type: T) =>
  page.ask<Extract<MarketMessage, { type: T }>>(ROOM.market, request, type);
const stall = (id: string): MarketStall => {
  const found = MARKET.stalls.find((one) => one.id === id);
  if (!found) throw new Error(id);
  return found;
};
/** Another word than this one. */
const not = ([first, second]: MarketWord): MarketWord => [(first + 1) % 8, second];

describe('the old boat', () => {
  it('opens by night to whoever has read the wall or been told, and to nobody else', async () => {
    const reader = await pages.join('reader');
    const friend = await pages.join('friend');
    const { market, state } = inside(reader);
    state.hour = 14;
    const wall = wallOf(MARKET, market.night);
    reader.stand(wall.x, wall.z);
    expect((await ask(reader, { type: 'read' }, 'refused')).problem).toBe('day');

    state.hour = 22;
    reader.stand(0, 34);
    expect((await ask(reader, { type: 'read' }, 'refused')).problem).toBe('away');
    // Nothing has been let out of the word so far.
    expect(told(reader, 'word')).toBeUndefined();
    reader.stand(boat.x, boat.z);
    const through = { type: 'through', door: MARKET.door, side: 'a' };
    const shut = await reader.ask<DoorMessage>(ROOM.door, through, 'refused');
    expect(shut.problem).toBe('shut');

    reader.stand(wall.x, wall.z);
    const { word } = await ask(reader, { type: 'read' }, 'word');
    expect(word).toEqual([...market.word]);
    reader.stand(boat.x, boat.z);
    reader.room.send(ROOM.door, through);
    await until(() => roomOf(reader) === 'undersold-upper', 'the market');

    // The friend was told, and says it.
    friend.stand(boat.x, boat.z);
    expect((await ask(friend, { type: 'say', word: not(word) }, 'refused')).problem).toBe('wrong');
    await ask(friend, { type: 'say', word }, 'word');
    friend.room.send(ROOM.door, through);
    await until(() => roomOf(friend) === 'undersold-upper', 'the market for a friend');
  });

  it('stops listening after three wrong words, also to the right one', async () => {
    const page = await pages.join('guesser');
    const { market, state } = inside(page);
    state.hour = 22;
    page.stand(boat.x, boat.z);
    const say = (word: MarketWord) => ask(page, { type: 'say', word }, 'refused');
    expect((await say(not(market.word))).problem).toBe('wrong');
    expect((await say(not(market.word))).problem).toBe('wrong');
    expect(await say(not(market.word))).toMatchObject({
      problem: 'wait',
      seconds: MARKET.wrong.seconds,
    });
    expect((await say(market.word)).problem).toBe('wait');
    expect(market.hasSaid(page.seat)).toBe(false);
  });

  it('forgets everybody with the night', async () => {
    const page = await pages.join('sleeper');
    const { market, state } = inside(page);
    state.hour = 22;
    market.tellOf(page.seat);
    expect(market.hasSaid(page.seat)).toBe(true);
    const { night } = market;
    state.hour = 11.99;
    market.tick();
    state.hour = 12.01;
    expect(market.tick()).toBe(true);
    expect(market.night).toBe(night + 1);
    expect(market.hasSaid(page.seat)).toBe(false);
  });
});

describe('a stall', () => {
  const at = async (name: string, id: string, coins: number, level = 300) => {
    const page = await pages.join(name);
    const { market } = inside(page);
    page.room.send(ROOM.clock, { give: { level, coins } });
    await until(() => page.seat.bag.coins >= coins, 'the coins');
    const { x, z } = stall(id);
    page.stand(x, z);
    const buy = (ware: string, count = 1, night = market.night) => ({
      type: 'buy',
      stall: id,
      ware,
      count,
      night,
    });
    return { page, market, buy };
  };

  it('sells what is out tonight, once, and saves it with a line in the ledger', async () => {
    const { page, market, buy } = await at('hat-buyer', 'hats', 50_000);
    if (market.night % 2 !== 0) market.goOn();
    const before = page.seat.bag.coins;
    expect((await ask(page, buy('awning'), 'refused')).problem).toBe('changed');
    // Two presses at once are one hat.
    page.room.send(ROOM.market, buy('hatonhat'));
    page.room.send(ROOM.market, buy('hatonhat'));
    await until(() => told(page, 'refused')?.problem === 'owned', 'a no to the second');
    expect(told(page, 'bought')).toMatchObject({ ware: 'hatonhat', count: 1 });
    expect(page.seat.bag.coins).toBe(before - 3_500);
    expect(told(page, 'worn')?.looks).toContain('hatonhat');
    await page.seat.saving;

    // It is still theirs after coming back, and so are the coins gone.
    await page.leave();
    const again = await pages.join('hat-buyer');
    expect(again.seat.guildThings.has('hatonhat')).toBe(true);
    expect(again.seat.bag.coins).toBe(before - 3_500);
  });

  it('asks for the level, the coins, and to be stood at', async () => {
    const { page, buy } = await at('young-buyer', 'hooks', 200_000, 20);
    expect((await ask(page, buy('nightjar-rod'), 'refused')).problem).toBe('level');
    page.room.send(ROOM.clock, { give: { level: 100 } });
    await until(() => page.seat.host.level >= 100, 'the level');
    expect((await ask(page, buy('second-knock-rod'), 'refused')).problem).toBe('coins');
    expect((await ask(page, buy('nightjar-rod', 2), 'refused')).problem).toBe('unknown');
    const { x, z } = stall('hooks');
    page.stand(x + 6, z);
    expect((await ask(page, buy('nightjar-rod'), 'refused')).problem).toBe('away');
    page.stand(x, z);
    await ask(page, buy('nightjar-rod'), 'bought');
    expect(page.seat.bag.owns('nightjar-rod')).toBe(true);
    // Nor does the tackle shop's own way of buying sell what is only sold here.
    page.room.send(ROOM.bag, { type: 'buy', rodId: 'say-again-rod' });
    await until(() => page.last(ROOM.bag, 'refused') !== undefined, 'a no from the shop');
    expect(page.seat.bag.owns('say-again-rod')).toBe(false);
  });

  it('sells bait by the pack and a relic into the pouch', async () => {
    const { page, market, buy } = await at('bait-buyer', 'worms', 100_000);
    if (market.night % 2 !== 0) market.goOn();
    const before = page.seat.bag.coins;
    await ask(page, buy('loud-cheese', 10), 'bought');
    expect(page.seat.bag.baitCount('loud-cheese')).toBe(10);
    expect(page.seat.bag.coins).toBe(before - 90);
    const { x, z } = stall('hooks');
    page.stand(x, z);
    await ask(page, { ...buy('two-faced-relic'), stall: 'hooks' }, 'bought');
    expect(page.seat.bag.pouch.count('two-faced-relic')).toBe(1);
    expect(page.seat.bag.coins).toBe(before - 90 - 30_000);
  });
});
