import { DRINKS, FROM_THE_STRAW, RODS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { type CaughtFish, ROOM, type RodMessage } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import { type Copies, isCopyable } from './Copies.ts';
import { besideAt } from './company.ts';
import type { Drinks } from './Drinks.ts';
import type { RodWorks } from './RodWorks.ts';
import { type Page, SPRAT, TestPages, until } from './testPages.ts';

/** The rods that have to do with other people, and the one with the drinks, in a real room. */
const game = new TestPages();
beforeAll(() => game.open(), 60_000);
afterAll(() => game.close());

const ROD = 'likewise-rod';
const gives = RODS.find(({ id }) => id === ROD)?.gives;
const every = gives?.copies?.every ?? 0;
const inside = (page: Page) =>
  page.server as unknown as { copies: Copies; rodWorks: RodWorks; drinks: Drinks };
const plain: CaughtFish = { ...SPRAT, isNew: false };
const here = { area: 'lanternquay', habitat: 'shore' } as never;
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

describe('what may be copied', () => {
  const can = (over: Partial<CaughtFish>) => isCopyable(CONTENT, { ...plain, ...over }, 'epic');
  it('is an ordinary fish, and neither the first of its kind nor one of a kind', () => {
    expect(can({})).toBe(true);
    expect(can({ isNew: true })).toBe(false);
    expect(can({ back: true } as never)).toBe(false);
    expect(can({ letGo: 40 })).toBe(false);
    for (const { fish } of CONTENT.once.fish) expect(can({ fishId: fish })).toBe(false);
    for (const { id, rarity } of CONTENT.fish) {
      if (['legendary', 'mythical', 'secret'].includes(rarity)) {
        expect(can({ fishId: id }), id).toBe(false);
      }
    }
  });
});

describe('the rod that copies', () => {
  it('puts a plain fish into the bag alone, once it is full, and never a copy of a copy', async () => {
    const [copier, other] = [
      await joined('copier-one', 'CopyA', ROD),
      await joined('copier-two', 'CopyB'),
    ];
    const { copies, rodWorks } = inside(copier);
    const full = () =>
      rodWorks.keep(copier.seat.id, ROD, { ...rodWorks.of(copier.seat.id, ROD), turns: every });
    const held = () => copier.seat.bag.view().fish.length;
    other.seat.book.set(SPRAT.fishId, { heaviestGrams: 900 } as never);
    const lands = (over: Partial<CaughtFish> = {}, water = here) =>
      copies.landed(other.seat, { ...plain, ...over }, water);

    // It is not full yet, or its player does not fish here.
    lands();
    full();
    lands();
    expect(held()).toBe(0);
    copies.landed(copier.seat, plain, here);
    // A record, another water, somebody far off, somebody blocked.
    lands({ grams: 900 });
    lands({}, { area: 'lanternquay', habitat: 'harbour' } as never);
    other.stand(60, 0);
    lands();
    other.stand(0, 0);
    copier.seat.blocks.push({
      id: 'x',
      accountId: other.seat.accountId ?? '',
      playerIds: [other.playerId],
      name: 'CopyB',
    });
    lands();
    copier.seat.blocks.length = 0;
    expect(held()).toBe(0);

    const book = copier.seat.book.size;
    lands({ coat: 'mossback', shiny: true });
    expect(held()).toBe(1);
    expect(copier.seat.bag.view().fish[0]).toMatchObject({ fishId: SPRAT.fishId, grams: 55 });
    expect(copier.seat.bag.view().fish[0]?.coat).toBeUndefined();
    expect(copier.seat.bag.view().fish[0]?.shiny).toBeFalsy();
    expect(copier.seat.book.size).toBe(book);
    expect(rodWorks.of(copier.seat.id, ROD).turns).toBe(0);
    // The next has to be earned again.
    lands();
    expect(held()).toBe(1);
    await until(
      () => copier.last<RodMessage>(ROOM.rods, 'copied') !== undefined,
      'word of the copy',
    );
    await copier.seat.saving;
    const saved = await game.store.load(copier.playerId);
    expect(saved.fish).toHaveLength(1);
    expect(saved.book.some(({ fishId }) => fishId === SPRAT.fishId)).toBe(false);
    expect(await audit(game.database.db)).toEqual([]);
    await copier.leave();
    await other.leave();
  }, 60_000);
});

describe('who fishes beside a half', () => {
  const half = RODS.find(({ id }) => id === 'curtains-drawn-rod')?.gives?.half;
  if (!half) throw new Error('no half');
  const angler = (id: string, x: number, more: object = {}, idle = false) =>
    ({
      id,
      inside: undefined,
      placed: { x, z: 0 },
      host: { idle, working: { gives: more } },
    }) as never;
  const beside = (others: never[], apart = false) =>
    besideAt([angler('me', 0, { half }), ...others], 'me', half, () => apart);

  it('is anybody near with a line out, or the other half, but nobody across a block', () => {
    const day = { half: { ...half, of: 'day' } };
    expect(beside([])).toBeUndefined();
    expect(beside([angler('a', 5)])).toBe('near');
    expect(beside([angler('a', 5, { half })])).toBe('near');
    expect(beside([angler('a', 5), angler('b', 6, day)])).toBe('whole');
    expect(beside([angler('b', 6, day)], true)).toBeUndefined();
    expect(beside([angler('b', 60, day)])).toBeUndefined();
    expect(beside([angler('b', 6, day, true)])).toBeUndefined();
  });
});

describe('a drink after the catch', () => {
  it('comes with a fish, one at a time, helps under the cap and is never poured', async () => {
    const page = await joined('straw-drinker', 'StrawA', 'last-straw-rod');
    const { drinks } = inside(page);
    const rolls = drinks as unknown as { random: () => number };
    const straw = page.seat.host.working.gives;
    const comes = (n: number) => {
      const next = [0, (n + 0.5) / FROM_THE_STRAW.length];
      rolls.random = () => next.shift() ?? 0;
      return drinks.landed(page.seat, straw);
    };
    rolls.random = () => 0.99;
    expect(drinks.landed(page.seat, straw)).toBeUndefined();
    expect(drinks.water(page.seat.id, {})).toEqual({});
    FROM_THE_STRAW.forEach((id, n) => {
      expect(comes(n)).toBe(n);
      const drink = DRINKS.find((one) => one.id === id)?.gives as Record<string, number>;
      const { wait, luck, giants } = drinks.water(page.seat.id, {}) as Record<string, number>;
      const temporaryLuck = (drinks.water(page.seat.id, {}) as Record<string, number>)
        .temporaryLuck;
      // Only the last of them, whatever came before.
      expect({ wait, giants, luck: luck ?? temporaryLuck }).toEqual({
        wait: drink.wait,
        giants: drink.giants,
        luck: drink.luck,
      });
    });
    expect(drinks.landed(page.seat, undefined)).toBeUndefined();
    const drank = () => page.count(ROOM.drinks, 'drank');
    await until(() => drank() === FROM_THE_STRAW.length, 'all four');
    page.room.send(ROOM.drinks, { drink: FROM_THE_STRAW[0] });
    // Whatever the first brought would be here before the answer to the second.
    await page.ask(ROOM.drinks, { drink: DRINKS[0]?.id }, 'refused');
    expect(drank()).toBe(FROM_THE_STRAW.length);
    await page.leave();
  }, 60_000);
});
