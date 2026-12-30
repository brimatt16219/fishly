import { RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type CaughtFish, ROOM, type RodMessage } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import type { Copies } from './Copies.ts';
import type { RodWorks } from './RodWorks.ts';
import { isShot, SHOT_GRAMS, type Shots } from './Shots.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** The rods of Rosewater that give, find and fire (task 5.137), in a real room. */
const game = new TestPages();
beforeAll(() => game.open(), 60_000);
afterAll(() => game.close());

const plain: CaughtFish = { ...SPRAT, isNew: false };
const here = { area: 'lanternquay', habitat: 'shore' } as never;
const inside = (page: Page) =>
  page.server as unknown as {
    copies: Copies;
    rodWorks: RodWorks;
    shots: Shots;
    haul(seat: Page['seat'], at: { x: number; z: number }): void;
  };
const joined = async (key: string, name: string, rodId?: string): Promise<Page> => {
  const id = await game.player(key, name);
  if (rodId) await game.store.give(id, [{ kind: 'rod', id: rodId }]);
  const page = await game.join(key);
  if (rodId) {
    page.room.send(ROOM.fishing, { type: 'equip', rodId });
    await until(() => page.seat.host.working.id === rodId, 'the rod in hand');
  }
  page.stand(0, 0);
  return page;
};
const held = (page: Page) => page.seat.bag.view().fish;

describe('the rod that hands round', () => {
  const ROD = 'one-for-each-rod';
  const gifts = RODS.find(({ id }) => id === ROD)?.gives?.gifts;
  if (!gifts) throw new Error('no gifts');

  it('gives everybody who fishes near a plain one, and nothing to whoever does not', async () => {
    const giver = await joined('giver-one', 'GiveA', ROD);
    const near = await joined('giver-two', 'GiveB');
    const idle = await joined('giver-three', 'GiveC');
    const blocked = await joined('giver-four', 'GiveD');
    const { copies, rodWorks } = inside(giver);
    const turns = () => rodWorks.of(giver.seat.id, ROD).turns;
    const full = () =>
      rodWorks.keep(giver.seat.id, ROD, {
        ...rodWorks.of(giver.seat.id, ROD),
        turns: gifts.every,
      });
    const lands = (over: Partial<CaughtFish> = {}) =>
      copies.landed(giver.seat, { ...plain, ...over }, here);
    copies.landed(near.seat, plain, here);
    copies.landed(blocked.seat, plain, here);
    giver.seat.blocks.push({
      id: 'x',
      accountId: blocked.seat.accountId ?? '',
      playerIds: [blocked.playerId],
      name: 'GiveD',
    });

    // It has not counted enough yet.
    lands();
    expect(held(near)).toHaveLength(0);
    full();
    // The first of a kind is the giver's alone, and the gift waits for the next.
    lands({ isNew: true });
    expect(held(near)).toHaveLength(0);
    expect(turns()).toBe(gifts.every);

    lands({ coat: 'mossback', shiny: true });
    expect(held(near)).toHaveLength(1);
    expect(held(near)[0]).toMatchObject({ fishId: SPRAT.fishId });
    expect(held(near)[0]?.coat).toBeUndefined();
    expect(held(near)[0]?.shiny).toBeFalsy();
    expect(held(idle)).toHaveLength(0);
    expect(held(blocked)).toHaveLength(0);
    expect(turns()).toBe(0);
    lands();
    expect(held(near)).toHaveLength(1);
    await until(() => near.last<RodMessage>(ROOM.rods, 'gifted') !== undefined, 'word of it');
    await near.seat.saving;
    expect(await audit(game.database.db)).toEqual([]);
    for (const page of [giver, near, idle, blocked]) await page.leave();
  }, 60_000);
});

describe('the rod that finds things', () => {
  const ROD = 'finders-keepers-rod';
  const finds = RODS.find(({ id }) => id === ROD)?.gives?.finds;
  if (!finds) throw new Error('no finds');

  it('finds something once it is full, and no more in an hour than floats by a boat', async () => {
    const page = await joined('finder-one', 'FindA', ROD);
    const { rodWorks } = inside(page);
    const room = inside(page);
    const kept = () => rodWorks.of(page.seat.id, ROD);
    let found = 0;
    room.haul(page.seat, { x: 0, z: 0 });
    for (let i = 0; i < CONTENT.flotsam.hourly + 5; i++) {
      rodWorks.keep(page.seat.id, ROD, { ...kept(), turns: finds.every });
      room.haul(page.seat, { x: 0, z: 0 });
      if (kept().turns === 0) found++;
    }
    expect(found).toBe(CONTENT.flotsam.hourly);
    await page.seat.saving;
    expect(await audit(game.database.db)).toEqual([]);
    await page.leave();
  }, 60_000);
});

describe('the rod that fires small fish', () => {
  const ROD = 'evening-gun-rod';
  const fish = { ...plain, favourite: false } as never as Parameters<typeof isShot>[1];
  const can = (over: object, wanted: string[] = []) =>
    isShot(CONTENT, { ...fish, ...over }, wanted);

  it('never takes one that anybody would miss', () => {
    expect(can({})).toBe(true);
    expect(can({ favourite: true })).toBe(false);
    expect(can({ shiny: true })).toBe(false);
    expect(can({ blessed: true })).toBe(false);
    expect(can({ coat: 'mossback' })).toBe(false);
    expect(can({ size: 'giant' })).toBe(false);
    expect(can({ grams: SHOT_GRAMS + 1 })).toBe(false);
    expect(can({}, [SPRAT.fishId])).toBe(false);
    for (const { fish: once } of CONTENT.once.fish) expect(can({ fishId: once })).toBe(false);
    for (const { id, rarity } of CONTENT.fish) {
      if (!['common', 'uncommon'].includes(rarity)) expect(can({ fishId: id }), id).toBe(false);
    }
  });

  it('loads what there is, takes what was fired, and spares one marked meanwhile', async () => {
    const page = await joined('gunner-one', 'GunA', ROD);
    const { shots } = inside(page);
    expect(shots.load(page.seat, 3)).toBe(0);
    for (const grams of [40, 50, 60, 70]) page.land({ grams });
    await page.seat.saving;
    expect(shots.load(page.seat, 3)).toBe(3);
    const [first] = held(page).filter(({ grams }) => grams === 40);
    if (!first) throw new Error('no fish');
    page.seat.bag.fishOf(first.id);
    const marked = page.seat.bag.fishOf(first.id);
    if (marked) marked.favourite = true;
    shots.fired(page.seat, 2);
    expect(
      held(page)
        .map(({ grams }) => grams)
        .sort((a, b) => a - b),
    ).toEqual([40, 70]);
    // What is over is over: nothing more goes without a new load.
    await page.seat.saving;
    const saved = await game.store.load(page.playerId);
    expect(saved.fish).toHaveLength(2);
    expect(await audit(game.database.db)).toEqual([]);
    await page.leave();
  }, 60_000);
});
