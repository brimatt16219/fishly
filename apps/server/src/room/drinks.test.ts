import { DRINKS, drinkPrice, SPELLS, TOWNSFOLK } from '@fishly/content';
import { type DrinkMessage, ROOM } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { audit } from '../db/audit.ts';
import type { Drinks } from './Drinks.ts';
import type { School } from './School.ts';
import { type Page, TestPages, until } from './testPages.ts';

/** The drinks, through a real room and a database in memory. */
const game = new TestPages();
beforeAll(() => game.open(), 30_000);
afterAll(() => game.close());

type Told<T extends DrinkMessage['type']> = Extract<DrinkMessage, { type: T }>;
const nell = TOWNSFOLK.people.find(({ id }) => id === 'nell');
const [fizz] = DRINKS;
if (!nell || !fizz) throw new Error('No Nell, or nothing to pour');
const drinksOf = (page: Page): Drinks => (page.server as unknown as { drinks: Drinks }).drinks;
const ask = (page: Page, request: object, type: DrinkMessage['type']) =>
  page.ask(ROOM.drinks, request, type);
/** Somebody new with coins, and with parts to brew from. */
async function rich(key: string, name: string, coins: number, stock = {}): Promise<string> {
  const id = await game.player(key, name);
  await game.store.pay(id, { coins, xp: 0, stock }, 'test');
  return id;
}
const beside = (page: Page): void => page.stand(nell.x, nell.z + 1);

describe('a potion', () => {
  it('costs coins, counts under the cap, does not add up and outlasts leaving', async () => {
    const id = await rich('drinker-a', 'DrinkA', 1_000);
    const page = await game.join('drinker-a');
    page.stand(nell.x + 30, nell.z);
    expect(await ask(page, { drink: fizz.id }, 'refused')).toMatchObject({ problem: 'away' });
    beside(page);
    await ask(page, { drink: fizz.id }, 'drank');
    const price = drinkPrice(fizz, page.seat.host.level);
    expect(page.seat.bag.coins).toBe(1_000 - price);
    const drinks = drinksOf(page);
    expect(drinks.water(page.seat.id, { temporaryLuck: 1.2 })).toEqual({ temporaryLuck: 1.5 });
    // The second only begins the time anew.
    await ask(page, { drink: fizz.id }, 'drank');
    expect(drinks.water(page.seat.id, {})).toEqual({ temporaryLuck: 1.25 });
    await page.seat.saving;
    expect((await game.store.load(id)).coins).toBe(1_000 - price * 2);
    await page.leave();

    const again = await game.join('drinker-a');
    const on = () => again.last<Told<'on'>>(ROOM.drinks, 'on')?.helps ?? [];
    await until(() => on().length === 1, 'what still helps');
    expect(drinksOf(again).water(again.seat.id, {})).toEqual({ temporaryLuck: 1.25 });
    await again.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);

  it('is refused without the coins or the parts, and takes nothing then', async () => {
    await rich('drinker-b', 'DrinkB', 3);
    const page = await game.join('drinker-b');
    beside(page);
    const refused = (request: object) => ask(page, request, 'refused');
    expect(await refused({ drink: 'jig-juice' })).toMatchObject({ problem: 'coins' });
    expect(await refused({ drink: fizz.id, brew: true })).toMatchObject({ problem: 'parts' });
    expect(await refused({ drink: 'jig-juice', brew: true })).toMatchObject({ problem: 'parts' });
    expect(page.seat.bag.coins).toBe(3);
    await page.leave();
  }, 60_000);

  it('is brewed from parts, which are gone from the save too', async () => {
    const parts = Object.keys(fizz.brew ?? {});
    const [part = ''] = parts;
    const two = Object.fromEntries(parts.map((one) => [one, 2]));
    const id = await rich('drinker-d', 'DrinkD', 7, two);
    const page = await game.join('drinker-d');
    beside(page);
    const coins = page.seat.bag.coins;
    await ask(page, { drink: fizz.id, brew: true }, 'drank');
    await page.seat.saving;
    expect(page.seat.bag.coins).toBe(coins);
    expect((await game.store.load(id)).stock?.[part]?.count).toBe(1);
    await page.leave();
    expect(await audit(game.database.db)).toEqual([]);
  }, 60_000);
});

describe('a daft drink', () => {
  it('sets them dancing or turns them to stone until they walk, and helps nobody', async () => {
    await rich('drinker-c', 'DrinkC', 100);
    const page = await game.join('drinker-c');
    beside(page);
    const player = page.server.state.players.get(page.seat.id);
    await ask(page, { drink: 'jig-juice' }, 'drank');
    expect(player?.pose).toBe('dance');
    expect(drinksOf(page).water(page.seat.id, {})).toEqual({});
    await ask(page, { drink: 'statue-squash' }, 'drank');
    expect(player?.pose).toBe('stone');
    if (player) player.pose = '';
    drinksOf(page).tick();
    expect(player?.pose).toBe('');
    await page.leave();
  }, 60_000);
});

describe('a small spell of the castle school', () => {
  const [spell] = SPELLS;
  if (!spell?.spell) throw new Error('No spell');
  const lesson = spell.spell;

  it('is for whoever passed its lesson, costs nothing, and has to rest', async () => {
    await rich('speller', 'Speller', 50);
    const page = await game.join('speller');
    const { school } = page.server as unknown as { school: School };
    expect(await ask(page, { drink: spell.id }, 'refused')).toMatchObject({ problem: 'lesson' });
    await until(() => page.seat.bag.coins === 50, 'their save');
    school.force(page.seat, [lesson]);
    await ask(page, { drink: spell.id }, 'drank');
    expect(page.seat.bag.coins).toBe(50);
    expect(drinksOf(page).water(page.seat.id, {})).toEqual({ wait: 0.92 });
    expect(await ask(page, { drink: spell.id }, 'refused')).toMatchObject({ problem: 'rests' });
    await page.seat.saving;
    await page.leave();
    // Leaving and coming back gains nothing.
    const again = await game.join('speller');
    (again.server as unknown as { school: School }).school.force(again.seat, [lesson]);
    expect(await ask(again, { drink: spell.id }, 'refused')).toMatchObject({ problem: 'rests' });
    await again.leave();
  }, 60_000);

  it('helps less than any potion, and does not add up with one', () => {
    for (const { gives, price } of SPELLS) {
      expect(price).toEqual({ base: 0, level: 0 });
      if ('daft' in gives) continue;
      expect(gives.luck ?? 1).toBeLessThan(1.25);
      expect(gives.wait ?? 1).toBeGreaterThan(0.85);
      expect(gives.giants ?? 1).toBeLessThan(1.5);
    }
  });
});
