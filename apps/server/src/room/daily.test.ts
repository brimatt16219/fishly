import { DAILY } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type DailyMessage, ROOM, type TradeMessage, xpToReach } from '@fishly/shared';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { pairOf } from '../db/friends.ts';
import { friends } from '../db/schema.ts';
import { islandSettings } from './IslandRoom.ts';
import { type Page, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(async () => {
  await game.open();
}, 30_000);
afterAll(async () => {
  await game.close();
});

type Told<T extends DailyMessage['type']> = Extract<DailyMessage, { type: T }>;
const last = <T extends DailyMessage['type']>(page: Page, type: T) =>
  page.last<Told<T>>(ROOM.daily, type);
const ask = (page: Page, request: object, ...types: string[]) =>
  page.ask<DailyMessage>(ROOM.daily, request, ...types);
const setDate = async (page: Page, date: string): Promise<void> => {
  const before = page.count(ROOM.festival, 'time');
  page.room.send(ROOM.clock, { date });
  await until(() => page.count(ROOM.festival, 'time') > before, `the ${date}`);
};
const take = (page: Page) => ask(page, { type: 'take' }, 'took', 'refused');

/** Two of level 20 in one sea, who have been friends for so many days. */
async function two(word: string, days: number, level = 20): Promise<[Page, Page, string]> {
  const pages: Page[] = [];
  const ids: string[] = [];
  for (const who of ['a', 'b']) {
    const key = `daily-${word}-${who}`;
    const id = await game.player(key, `Daily${word}${who}`, {
      xp: xpToReach(level, CONTENT.levels),
    });
    await game.store.changeCoins(id, 200, 'test');
    await game.store.buyBait(id, 'lugworm', 40, 1);
    ids.push(id);
  }
  const pair = await pairOf(game.database.db, ids[0] ?? '', ids[1] ?? '');
  if (!pair) throw new Error('They are one');
  const [row] = await game.database.db
    .insert(friends)
    .values({
      lowId: pair.lowId,
      highId: pair.highId,
      askedBy: pair.first,
      state: 'friends',
      since: sql`now() - make_interval(days => ${days})`,
    })
    .returning({ id: friends.id });
  for (const who of ['a', 'b']) pages.push(await game.join(`daily-${word}-${who}`));
  return [...pages, row?.id ?? ''] as unknown as [Page, Page, string];
}

describe('the seven gifts', () => {
  it('come one a day, wait over a missed day, and begin again', async () => {
    const id = await game.player('daily-week', 'DailyWeek');
    const page = await game.join('daily-week');
    const took: number[] = [];
    let coins = 0;
    // The 4th is missed, and so is a whole month after the fifth gift.
    for (const day of ['02-01', '02-02', '02-03', '02-05', '02-06', '03-20', '03-21', '03-22']) {
      await setDate(page, `2027-${day}`);
      const answer = (await take(page)) as Told<'took'>;
      took.push(answer.gift);
      coins += answer.coins;
      expect(await take(page)).toMatchObject({ type: 'refused', problem: 'had' });
    }
    expect(took).toEqual([0, 1, 2, 3, 4, 5, 6, 0]);
    await setDate(page, '2027-03-21');
    expect(await take(page)).toMatchObject({ problem: 'had' });
    await page.seat.saving;
    const saved = await game.store.load(id);
    expect(saved.coins).toBe(coins);
    expect(saved.quests.find(({ quest }) => quest === 'seven-gifts')).toMatchObject({
      count: 8,
      found: ['2027-03-22'],
    });
    await page.leave();
    const again = await game.join('daily-week');
    await until(() => last(again, 'gifts')?.count === 8, 'what was had');
    await again.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});

describe('something for a friend', () => {
  const bait = (count = 5) => ({ kind: 'bait', id: 'lugworm', count });
  const give = (page: Page, friend: string, gift: object) =>
    ask(page, { type: 'give', friend, gift }, 'gave', 'refused');

  it('is one thing a day, across the sea, and in the log of trades', async () => {
    const [a, b, friend] = await two('Give', 8);
    b.stand(a.seat.placed.x + 60, a.seat.placed.z);
    const fish = a.land();
    await a.seat.saving;
    expect(await give(a, friend, bait(11))).toMatchObject({ problem: 'unknown' });
    expect(await give(a, friend, { kind: 'fish', id: fish })).toMatchObject({
      type: 'gave',
      kind: 'fish',
      what: 'dock-sprat',
    });
    expect(a.seat.bag.fishOf(fish)).toBeUndefined();
    expect(b.seat.bag.fishOf(fish)?.catcher).toBe('DailyGivea');
    await until(() => last(b, 'given')?.name === 'DailyGivea', 'the gift');
    expect(await give(a, friend, bait())).toMatchObject({ problem: 'given' });
    // A traded fish rests a day, so it cannot be handed on.
    expect(await give(b, friend, { kind: 'fish', id: fish })).toMatchObject({ problem: 'fresh' });
    expect(await give(b, friend, bait())).toMatchObject({ type: 'gave', count: 5 });
    const { trades } = (await a.ask(ROOM.trade, { type: 'past' }, 'past')) as Extract<
      TradeMessage,
      { type: 'past' }
    >;
    expect(trades).toHaveLength(2);
    expect(trades.some(({ gave }) => gave.gift && gave.fish[0]?.id === fish)).toBe(true);
    // Leaving and coming back gives nobody a second one.
    await a.leave();
    const again = await game.join('daily-Give-a');
    await until(() => last(again, 'gifts')?.given === true, 'that it was given');
    expect(await give(again, friend, bait())).toMatchObject({ problem: 'given' });
    await Promise.all([again.leave(), b.leave()]);
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('is only for friends of a week, never past a block, and never for the young', async () => {
    const [a, b, friend] = await two('New', 6);
    expect(await give(a, friend, bait())).toMatchObject({ problem: 'friend' });
    const nobody = '0b1f2a3c-0000-4000-8000-00000000000a';
    expect(await give(a, nobody, bait())).toMatchObject({ problem: 'friend' });
    a.room.send(ROOM.clock, { oldFriends: true });
    b.seat.blocks.push({
      id: 'x',
      accountId: a.seat.accountId ?? '',
      playerIds: [a.playerId],
      name: 'x',
    });
    const blocked = (await give(a, friend, bait())) as Told<'refused'>;
    expect(blocked.problem).toBe('asks');
    b.seat.blocks.length = 0;
    const favourite = a.land();
    a.seat.bag.favourite(favourite, true);
    expect(await give(a, friend, { kind: 'fish', id: favourite })).toMatchObject({
      problem: 'favourite',
    });
    expect(await give(a, friend, bait())).toMatchObject({ type: 'gave' });
    await Promise.all([a.leave(), b.leave()]);

    const [c, d, other] = await two('Low', 30, 5);
    expect(await give(c, other, bait())).toMatchObject({ problem: 'level' });
    await Promise.all([c.leave(), d.leave()]);
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('takes nothing from anybody when the friend has left', async () => {
    const [a, b, friend] = await two('Gone', 9);
    const before = a.seat.bag.baitCount('lugworm');
    await b.leave();
    const { seats } = a.server as unknown as { seats: Map<string, unknown> };
    await until(() => !seats.has(b.id), 'them to be gone');
    expect(await give(a, friend, bait())).toMatchObject({ problem: 'theirs' });
    expect(a.seat.bag.baitCount('lugworm')).toBe(before);
    await a.leave();
  }, 60_000);
});

describe('a treat for two', () => {
  it('is there for each of two at one bench, once a day', async () => {
    await game.player('daily-treat-a', 'TreatA');
    await game.player('daily-treat-b', 'TreatB');
    const a = await game.join('daily-treat-a');
    const b = await game.join('daily-treat-b');
    const [spot] = DAILY.treats.spots;
    const place = islandSettings.content.sea.places.find(({ id }) => id === spot?.place);
    if (!spot || !place) throw new Error('No bench');
    const at = { x: place.x + spot.x, z: place.z + spot.z };
    const treat = (page: Page) => ask(page, { type: 'treat', spot: spot.id }, 'treated', 'refused');
    expect(await treat(a)).toMatchObject({ problem: 'away' });
    a.stand(at.x, at.z);
    expect(await treat(a)).toMatchObject({ problem: 'alone' });
    b.stand(at.x + 1, at.z);
    expect(await treat(a)).toMatchObject({ type: 'treated', name: 'TreatB' });
    expect(await treat(a)).toMatchObject({ problem: 'had' });
    expect(await treat(b)).toMatchObject({ type: 'treated', name: 'TreatA' });
    await Promise.all([a.leave(), b.leave()]);
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});
