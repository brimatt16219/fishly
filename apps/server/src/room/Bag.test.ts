import { CONTENT } from '@fishly/content/secret';
import { type CaughtFish, saleValue } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { Bag } from './Bag.ts';

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 500,
  size: 'normal',
  value: 0,
  xp: 5,
  clean: true,
  isNew: false,
};

/** An item id in the shape the room gives one. */
const id = (n: number): string => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const spratPrice = (): number => {
  const species = CONTENT.fish.find((fish) => fish.id === 'dock-sprat');
  if (!species) throw new Error('No sprat');
  return saleValue(species.pricePerKg, 500, CONTENT.rules);
};

describe('the fish bag', () => {
  it('holds the game data’s number of fish, and is full at that many', () => {
    const bag = new Bag(CONTENT);
    expect(bag.capacity).toBe(CONTENT.shops.bagSize);
    for (let n = 0; n < bag.capacity - 1; n++) bag.add(id(n), sprat);
    expect(bag.full).toBe(false);
    bag.add(id(999), sprat);
    expect(bag.full).toBe(true);
    expect(bag.release(id(0))).toEqual({ ok: true });
    expect(bag.full).toBe(false);
  });

  it('sells a fish for what the game data says it is worth, whatever the catch said', () => {
    const bag = new Bag(CONTENT, { coins: 10, fish: [], rods: [] });
    bag.add(id(1), { ...sprat, value: 99999 });
    expect(bag.view().fish[0]?.value).toBe(spratPrice());
    expect(bag.sell(id(1))).toEqual({ ok: true, itemIds: [id(1)], coins: spratPrice() });
    expect(bag.coins).toBe(10 + spratPrice());
    expect(bag.view().fish).toEqual([]);
    expect(bag.sell(id(1))).toEqual({ ok: false, problem: 'unknown' });
  });

  it('sells a mastered species for 5% more, and others for the same', () => {
    const catches = { 'dock-sprat': 199 };
    const bag = new Bag(CONTENT, undefined, (id) => (id === 'dock-sprat' ? catches[id] : 0));
    bag.add(id(1), { ...sprat, grams: 100_000 });
    bag.add(id(2), { ...sprat, fishId: 'pier-darter', grams: 100_000 });
    const [plain, other] = bag.view().fish.map((fish) => fish.value);
    // Fish already in the bag gain too, the moment the tier is reached.
    catches['dock-sprat'] = 200;
    const [more, same] = bag.view().fish.map((fish) => fish.value);
    expect(more).toBe(Math.round((plain ?? 0) * 1.05));
    expect(same).toBe(other);
    expect(bag.sell(id(1))).toMatchObject({ ok: true, coins: more });
  });

  it('pays more for a special fish, up to the limit, and says what is special in the view', () => {
    const bag = new Bag(CONTENT, undefined, () => 200);
    bag.add(id(1), { ...sprat, grams: 100_000 });
    bag.add(id(2), { ...sprat, grams: 100_000, shiny: true });
    bag.add(id(3), { ...sprat, grams: 100_000, shiny: true, blessed: true, coat: 'glass' });
    const [plain, shiny, all] = bag.view().fish;
    const species = CONTENT.fish.find((fish) => fish.id === 'dock-sprat');
    const price = (times: number[]) =>
      saleValue(species?.pricePerKg ?? 0, 100_000, CONTENT.rules, times);
    expect(plain?.value).toBe(price([1.05]));
    expect(shiny).toMatchObject({ value: price([5, 1.05]), shiny: true });
    // Mastery's 5% does not go past the limit either.
    expect(all).toMatchObject({ value: price([25]), shiny: true, blessed: true, coat: 'glass' });
    expect(plain).not.toHaveProperty('shiny');
    expect(bag.sell(id(2))).toMatchObject({ ok: true, coins: price([5, 1.05]) });
  });

  it('keeps favourites from being sold or let go, and leaves them out of Sell all', () => {
    const bag = new Bag(CONTENT);
    bag.add(id(1), sprat);
    bag.add(id(2), sprat);
    bag.add(id(3), sprat);
    expect(bag.favourite(id(2), true)).toEqual({ ok: true });
    expect(bag.sell(id(2))).toEqual({ ok: false, problem: 'favourite' });
    expect(bag.release(id(2))).toEqual({ ok: false, problem: 'favourite' });
    expect(bag.sellAll()).toEqual({ ok: true, itemIds: [id(1), id(3)], coins: spratPrice() * 2 });
    expect(bag.view().fish.map((fish) => fish.id)).toEqual([id(2)]);
    expect(bag.sellAll()).toEqual({ ok: false, problem: 'empty' });
    bag.favourite(id(2), false);
    expect(bag.sell(id(2)).ok).toBe(true);
  });

  it('sells a rod for its price, once, and only one the shop sells', () => {
    const bag = new Bag(CONTENT, { coins: 600, fish: [], rods: [] });
    expect(bag.view().rods).toEqual(['driftwood-rod']);
    expect(bag.buy('driftwood-rod', 1)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.buy('golden-rod', 1)).toEqual({ ok: false, problem: 'unknown' });
    expect(bag.buy('lamplighter-rod', 1)).toEqual({ ok: false, problem: 'coins' });
    expect(bag.owns('quayside-rod')).toBe(false);
    expect(bag.buy('quayside-rod', 1)).toEqual({ ok: true, rodId: 'quayside-rod', price: 500 });
    expect(bag.coins).toBe(100);
    expect(bag.owns('quayside-rod')).toBe(true);
    expect(bag.buy('quayside-rod', 1)).toEqual({ ok: false, problem: 'owned' });
    expect(bag.view().rods).toEqual(['driftwood-rod', 'quayside-rod']);
  });

  it('asks for the rod’s level', () => {
    const levelled = {
      ...CONTENT,
      rods: CONTENT.rods.map((rod) => (rod.id === 'quayside-rod' ? { ...rod, level: 5 } : rod)),
    };
    const bag = new Bag(levelled, { coins: 600, fish: [], rods: [] });
    expect(bag.buy('quayside-rod', 4)).toEqual({ ok: false, problem: 'level' });
    expect(bag.coins).toBe(600);
    expect(bag.buy('quayside-rod', 5).ok).toBe(true);
  });

  it('starts from what the player carried in', () => {
    const bag = new Bag(CONTENT, {
      coins: 42,
      fish: [
        {
          id: id(7),
          fishId: 'dock-sprat',
          grams: 500,
          size: 'normal',
          clean: true,
          favourite: true,
        },
      ],
      rods: ['lamplighter-rod'],
    });
    expect(bag.view()).toEqual({
      coins: 42,
      capacity: CONTENT.shops.bagSize,
      fish: [
        {
          id: id(7),
          fishId: 'dock-sprat',
          grams: 500,
          size: 'normal',
          value: spratPrice(),
          favourite: true,
        },
      ],
      rods: ['driftwood-rod', 'lamplighter-rod'],
    });
  });
});
