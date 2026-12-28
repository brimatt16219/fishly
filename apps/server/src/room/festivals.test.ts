import { FESTIVALS, type Festival, type FestivalDeed } from '@fishly/content';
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
/** The one with a thing to do of this kind. */
const fairWith = <K extends FestivalDeed['kind']>(kind: K) => {
  const fair = FESTIVALS.find(({ deed }) => deed?.kind === kind) as Festival;
  return { fair, deed: fair.deed as Extract<FestivalDeed, { kind: K }> };
};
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

  it('opens a door of the cupboard for each day so far, and pays each once', async () => {
    const { fair, deed } = fairWith('doors');
    const id = await game.player('festival-f', 'FestivalF');
    const page = await game.join('festival-f');
    const open = (door: string) => ask(page, { type: 'do', id: door }, 'did', 'refused');
    await setDate(page, '2027-12-19');
    page.stand(deed.x, deed.z + 1.4);
    expect(await open('door-9')).toMatchObject({ problem: 'over' });
    await setDate(page, '2027-12-21');
    page.stand(deed.x + 9, deed.z + 1.4);
    expect(await open('door-9')).toMatchObject({ problem: 'away' });
    page.stand(deed.x, deed.z + 1.4);
    const bait = deed.doors.find((door) => door.id === 'door-9')?.bait;
    expect(await open('door-9')).toMatchObject({ id: 'door-9', bait });
    expect(await open('door-9')).toMatchObject({ problem: 'opened' });
    expect(await open('door-2')).toMatchObject({ id: 'door-2' });
    expect(await open('door-3')).toMatchObject({ problem: 'tomorrow' });
    await page.seat.saving;
    await page.leave();
    const again = await game.join('festival-f');
    await setDate(again, '2028-01-04');
    await until(() => last(again, 'deed')?.done.length === 2, 'the doors of the old year');
    again.stand(deed.x, deed.z + 1.4);
    expect(await ask(again, { type: 'do', id: 'door-9' }, 'did', 'refused')).toMatchObject({
      problem: 'opened',
    });
    await setDate(again, '2028-12-20');
    await until(() => last(again, 'deed')?.done.length === 0, 'the doors of the year after');
    await again.seat.saving;
    await again.leave();
    const saved = await game.store.load(id);
    expect(saved.quests.find(({ quest }) => quest === `feast-${fair.id}`)?.count).toBe(2);
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('opens a door that knocked to whoever answers with as many, and to nobody who guesses', async () => {
    const { deed } = fairWith('knocks');
    await game.player('festival-g', 'FestivalG');
    const page = await game.join('festival-g');
    await setDate(page, '2027-10-20');
    const [door, other] = deed.doors as [(typeof deed.doors)[0], (typeof deed.doors)[0]];
    const answer = (id: string, times: number) =>
      ask(page, { type: 'do', id, times }, 'did', 'refused');
    page.stand(door.x, door.z + 1.2);
    // An answer to no knock at all.
    expect(await answer(door.id, 3)).toMatchObject({ problem: 'miscounted' });
    const knock = async (id: string): Promise<number> => {
      const said = (await ask(page, { type: 'do', id }, 'knocked')) as Told<'knocked'>;
      expect(said.times).toBeGreaterThanOrEqual(deed.least);
      expect(said.times).toBeLessThanOrEqual(deed.most);
      return said.times;
    };
    const times = await knock(door.id);
    expect(await answer(door.id, times + 1)).toMatchObject({ problem: 'miscounted' });
    // One answer to one knock.
    expect(await answer(door.id, times)).toMatchObject({ problem: 'miscounted' });
    const second = await knock(door.id);
    page.stand(other.x, other.z + 1.2);
    expect(await answer(other.id, second)).toMatchObject({ problem: 'miscounted' });
    page.stand(door.x, door.z + 1.2);
    expect(await answer(door.id, await knock(door.id))).toMatchObject({ bait: deed.bait });
    const again = await ask(page, { type: 'do', id: door.id }, 'knocked', 'refused');
    expect(again).toMatchObject({ problem: 'opened' });
    await page.seat.saving;
    await page.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('passes the salt from guest to guest, once a day, and pays at the last', async () => {
    const { deed } = fairWith('pass');
    await game.player('festival-h', 'FestivalH');
    const page = await game.join('festival-h');
    await setDate(page, '2027-11-16');
    const round = async (): Promise<unknown[]> => {
      const heard: unknown[] = [];
      for (const { id, x, z } of deed.seats) {
        page.stand(x > 15 ? x - 1 : x, x > 15 ? z : z - 1);
        heard.push(await ask(page, { type: 'do', id }, 'did', 'refused'));
      }
      return heard;
    };
    const lastSeat = deed.seats.at(-1);
    page.stand(lastSeat?.x ?? 0, (lastSeat?.z ?? 0) - 1);
    expect(await ask(page, { type: 'do', id: lastSeat?.id }, 'did', 'refused')).toMatchObject({
      problem: 'other',
    });
    const heard = await round();
    expect(heard.filter((one) => 'bait' in (one as object))).toHaveLength(1);
    expect(heard.at(-1)).toMatchObject({ bait: deed.bait });
    expect((await round())[0]).toMatchObject({ problem: 'passed' });
    await setDate(page, '2027-11-17');
    expect((await round()).at(-1)).toMatchObject({ bait: deed.bait });
    await page.seat.saving;
    await page.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it.each(FESTIVALS.slice(1).map((one) => [one.name, one] as const))(
    'of %s sells all it has, and thanks for a day',
    async (_, fair) => {
      const key = `fair-${fair.id}`;
      const id = await game.player(key, `Fair${fair.stall.name.replace(/[^A-Za-z]/g, '')}`);
      await game.store.changeCoins(id, 10_000, 'test');
      const page = await game.join(key);
      const { month, day } = fair.from;
      await setDate(page, `2027-${month}-${day + 1}`);
      page.stand(fair.stall.x, fair.stall.z + 1.6);
      for (const { id: ware } of fair.stall.wares) {
        expect(await ask(page, { type: 'buy', ware }, 'bought', 'refused')).toMatchObject({ ware });
      }
      page.stand(fair.together.x, fair.together.z + 2.4);
      page.room.send(ROOM.clock, { castle: 1 });
      await until(() => (last(page, 'together')?.view.mine ?? 0) > 0, 'something to put to it');
      expect(await ask(page, { type: 'build' }, 'stood')).toMatchObject({ paid: { day: 1 } });
      await page.seat.saving;
      await page.leave();
      expect(await audit(game.database.db)).toEqual([]);
    },
    60_000,
  );
});
