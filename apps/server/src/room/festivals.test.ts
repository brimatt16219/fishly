import { FESTIVALS, type Festival } from '@fishly/content';
import { type FestivalMessage, ROOM, type WalkMap } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { type Page, TestPages, until } from './testPages.ts';

const game = new TestPages();
beforeAll(async () => {
  await game.open();
}, 30_000);
afterAll(async () => {
  await game.close();
});

const [june] = FESTIVALS as readonly [Festival];
const { together, stall } = june;
type Told<T extends FestivalMessage['type']> = Extract<FestivalMessage, { type: T }>;
const last = <T extends FestivalMessage['type']>(page: Page, type: T) =>
  page.last<Told<T>>(ROOM.festival, type);
const ask = (page: Page, request: object, ...types: string[]) =>
  page.ask<FestivalMessage>(ROOM.festival, request, ...types);
const setDate = async (page: Page, date: string): Promise<void> => {
  const before = page.count(ROOM.festival, 'time');
  page.room.send(ROOM.clock, { date });
  await until(() => page.count(ROOM.festival, 'time') > before, `the ${date}`);
};
/** As the room does once a fish is landed: at home, unless another water is named. */
const landAt = (page: Page, area = 'lanternquay'): void => {
  const { festivals } = page.server as unknown as {
    festivals: { landed(seat: unknown, area: string): void };
  };
  festivals.landed(page.seat, area);
};
const finish = async (page: Page): Promise<Told<'stood'>> => {
  page.stand(together.x, together.z + 2.4);
  page.room.send(ROOM.clock, { castle: 1 });
  await until(() => (last(page, 'together')?.view.mine ?? 0) > 0, 'the sand');
  return (await ask(page, { type: 'build' }, 'stood')) as Told<'stood'>;
};

describe('a festival', () => {
  it('begins, builds, thanks once a day and ends by its dates', async () => {
    const id = await game.player('festival-a', 'FestivalA');
    const page = await game.join('festival-a');
    await setDate(page, '2027-06-11');
    expect(await ask(page, { type: 'build' }, 'refused')).toMatchObject({ problem: 'over' });
    landAt(page);
    expect(page.count(ROOM.festival, 'sand')).toBe(0);

    await setDate(page, '2027-06-12');
    await until(() => last(page, 'together') !== undefined, 'the castle');
    expect(last(page, 'together')?.view).toMatchObject({ loads: 0, needs: 10, mine: 0, days: 0 });
    page.stand(together.x, together.z + 2.4);
    expect(await ask(page, { type: 'build' }, 'refused')).toMatchObject({ problem: 'sand' });
    // A fish of another water brings no sand, and nobody carries more than their fill.
    landAt(page, 'coral-steps');
    for (let i = 0; i < together.carries + 3; i++) landAt(page);
    await until(() => last(page, 'sand')?.mine === together.carries, 'the sand');
    page.stand(together.x + 30, together.z + 2.4);
    expect(await ask(page, { type: 'build' }, 'refused')).toMatchObject({ problem: 'away' });
    page.stand(together.x, together.z + 2.4);
    expect(await ask(page, { type: 'build' }, 'together')).toMatchObject({
      view: { loads: together.carries, mine: 0, helped: true },
    });

    const first = await finish(page);
    expect(first).toMatchObject({ helpers: 1, paid: { bait: together.thanks.bait, day: 1 } });
    expect(await ask(page, { type: 'build' }, 'refused')).toMatchObject({ problem: 'stands' });
    // The next one of the same day is for the fun of it.
    expect((await finish(page)).paid).toBeUndefined();

    await setDate(page, '2027-06-14');
    const second = await finish(page);
    expect(second.paid).toMatchObject({ day: 2, step: { kind: 'decor', id: 'small-castle' } });
    await page.seat.saving;
    await page.leave();

    // What was done is kept, and the year after goes on from there.
    const again = await game.join('festival-a');
    await setDate(again, '2028-06-20');
    await until(() => last(again, 'together')?.view.days === 2, 'the days of the year before');
    expect((await finish(again)).paid?.day).toBe(3);
    expect((await finish(again)).paid).toBeUndefined();
    await setDate(again, '2028-06-21');
    expect((await finish(again)).paid?.step).toEqual({ kind: 'bobber', id: 'castle-flag' });
    await setDate(again, '2028-06-22');
    await finish(again);
    await setDate(again, '2028-06-23');
    expect((await finish(again)).paid?.step).toEqual({ kind: 'look', id: 'rubberring' });
    expect(again.seat.guildThings.has('rubberring')).toBe(true);

    await setDate(again, '2028-06-28');
    expect(await ask(again, { type: 'build' }, 'refused')).toMatchObject({ problem: 'over' });
    await again.seat.saving;
    await again.leave();
    const saved = await game.store.load(id);
    expect(saved.quests.find(({ quest }) => quest === 'festival-shut-till-june')?.count).toBe(6);
    expect(saved.baits[together.thanks.bait.id]).toBe(6 * together.thanks.bait.count);
    expect(await audit(game.database.db)).toEqual([]);
  }, 90_000);

  it('sells only while it lasts and at its stall, and each thing to wear once', async () => {
    const id = await game.player('festival-b', 'FestivalB');
    await game.store.changeCoins(id, 10_000, 'test');
    const page = await game.join('festival-b');
    const buy = (ware: string) => ask(page, { type: 'buy', ware }, 'bought', 'refused');
    await setDate(page, '2027-06-28');
    page.stand(stall.x, stall.z + 1.6);
    expect(await buy('beach-ball')).toMatchObject({ problem: 'over' });
    await setDate(page, '2027-06-27');
    page.stand(stall.x + 20, stall.z + 1.6);
    expect(await buy('beach-ball')).toMatchObject({ problem: 'away' });
    page.stand(stall.x, stall.z + 1.6);
    for (const { id: ware } of stall.wares) expect(await buy(ware)).toMatchObject({ ware });
    expect(await buy('beach-ball')).toMatchObject({ problem: 'owned' });
    expect(await buy('hanky')).toMatchObject({ problem: 'owned' });
    // What is given for days of help is never sold.
    expect(await buy('rubberring')).toMatchObject({ problem: 'unknown' });
    await page.seat.saving;
    const spent = stall.wares.reduce((sum, { price }) => sum + price, 0);
    expect((await game.store.load(id)).coins).toBe(page.seat.bag.coins);
    expect(page.seat.bag.coins).toBeGreaterThanOrEqual(10_000 - spent);
    await page.leave();
    const again = await game.join('festival-b');
    expect(again.seat.guildThings.has('hanky')).toBe(true);
    expect(again.seat.bag.ownsMade('bobber', 'beach-ball')).toBe(true);
    await again.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('moves whoever stands where its dress is laid out', async () => {
    await game.player('festival-c', 'FestivalC');
    const page = await game.join('festival-c');
    await setDate(page, '2027-06-10');
    const { walk } = page.server as unknown as { walk: WalkMap };
    const dressed = walk.with([]);
    for (const wall of june.walls) {
      const [x, z] = [0, 1].map((axis) => {
        const at = wall.map((corner) => corner[axis as 0 | 1]);
        return (Math.min(...at) + Math.max(...at)) / 2;
      }) as [number, number];
      await setDate(page, '2027-06-10');
      page.stand(x, z);
      await setDate(page, '2027-06-12');
      const { placed } = page.seat;
      expect(Math.hypot(placed.x - x, placed.z - z)).toBeGreaterThan(0.6);
      expect(dressed.fits(placed.x, placed.z)).toBe(true);
    }
    await page.leave();
  }, 30_000);

  it('asks no more than those who are left can bring, and thanks whoever left once they are back', async () => {
    await game.player('festival-d', 'FestivalD');
    await game.player('festival-e', 'FestivalE');
    const [one, two] = [await game.join('festival-d'), await game.join('festival-e')];
    await setDate(one, '2027-06-10');
    await setDate(one, '2027-06-15');
    await until(() => last(one, 'together')?.view.needs === 16, 'the castle of two');
    landAt(two);
    two.stand(together.x, together.z + 2.4);
    await ask(two, { type: 'build' }, 'together');
    await two.leave();
    await until(() => last(one, 'together')?.view.needs === 10, 'fewer loads for one');
    expect((await finish(one)).helpers).toBe(2);
    const back = await game.join('festival-e');
    await until(() => last(back, 'stood')?.paid?.day === 1, 'the thanks');
    await Promise.all([one.leave(), back.leave()]);
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});
