import { AQUARIUM, FISH } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import {
  type EarningFish,
  emptyOut,
  emptyStore,
  type HallStore,
  hallRates,
  hoursKept,
  type Rate,
  settleStore,
  totalRate,
} from './income.ts';
import { averageGrams } from './weight.ts';

const HOUR = 3_600_000;
const { income } = AQUARIUM;
const speciesOf = (fishId: string) => {
  const species = FISH.find((fish) => fish.id === fishId);
  if (!species) throw new Error(`No ${fishId}`);
  return species;
};
const usual = (fishId: string): number => averageGrams(speciesOf(fishId), CONTENT.rules);
const price = (fishId: string): number => (usual(fishId) * speciesOf(fishId).pricePerKg) / 1000;

let made = 0;
const fish = (fishId: string, more: Partial<EarningFish> = {}): EarningFish => {
  made += 1;
  return {
    id: `fish-${String(made).padStart(3, '0')}`,
    fishId,
    grams: usual(fishId),
    habitat: 'no-such',
    ...more,
  };
};
const rates = (list: EarningFish[], catches = 0) => hallRates(list, CONTENT, () => catches);
const coinsOf = (one: EarningFish, catches = 0): number =>
  rates([one], catches).get(one.id)?.coins ?? 0;

describe('what a fish in the aquarium earns', () => {
  it('is a share of what a usual fish of its species sells for', () => {
    expect(coinsOf(fish('tidewarden'))).toBeCloseTo(price('tidewarden') * income.coins);
    // One lighter than usual earns no less, and one twice as heavy only a little more.
    const light = coinsOf(fish('tidewarden', { grams: usual('tidewarden') / 2 }));
    const heavy = coinsOf(fish('tidewarden', { grams: usual('tidewarden') * 2 }));
    expect(light).toBeCloseTo(price('tidewarden') * income.coins);
    expect(heavy / light).toBeCloseTo(1 + income.weight);
  });

  it('is no more for a great fish of the hunts than for an Epic one', () => {
    expect(price('yawnshell')).toBeGreaterThan(income.great);
    expect(coinsOf(fish('yawnshell'))).toBeCloseTo(income.great * income.coins);
  });

  it('is more for a special fish, one well known, and one at home', () => {
    const plain = coinsOf(fish('wickfish'));
    const shiny = CONTENT.variants.shiny.price;
    expect(coinsOf(fish('wickfish', { shiny: true })) / plain).toBeCloseTo(
      1 + (shiny - 1) * income.special,
    );
    const tier = CONTENT.book.mastery[income.mastery.tier - 1] ?? 0;
    expect(coinsOf(fish('wickfish'), tier - 1)).toBeCloseTo(plain);
    expect(coinsOf(fish('wickfish'), tier) / plain).toBeCloseTo(income.mastery.multiplier);
    const home = AQUARIUM.habitats.find((one) => one.area === 'lanternquay')?.id ?? '';
    expect(coinsOf(fish('wickfish', { habitat: home })) / plain).toBeCloseTo(income.habitat);
  });

  it('never counts more of a special price than a sale would', () => {
    const plain = coinsOf(fish('dock-sprat'));
    const most = 1 + (CONTENT.rules.mostSaleMultiplier - 1) * income.special;
    for (const coat of CONTENT.variants.coats) {
      const one = coinsOf(fish('dock-sprat', { shiny: true, blessed: true, coat: coat.id }));
      expect(one / plain).toBeLessThanOrEqual(most + 1e-9);
    }
  });

  it('falls for each further fish of the same species', () => {
    const three = [fish('wickfish'), fish('wickfish'), fish('wickfish')];
    const [first, second, third] = three.map((one) => rates(three).get(one.id));
    expect((second?.coins ?? 0) / (first?.coins ?? 1)).toBeCloseTo(income.duplicate);
    expect((third?.xp ?? 0) / (first?.xp ?? 1)).toBeCloseTo(income.duplicate ** 2);
  });

  it('counts only the best fish, and the same ones in whatever order they stand', () => {
    const many = FISH.map(({ id }) => fish(id));
    const earning = rates(many);
    expect(earning.size).toBe(income.earners);
    expect([...rates([...many].reverse()).keys()]).toEqual([...earning.keys()]);
    const idle = many.filter((one) => !earning.has(one.id)).map((one) => coinsOf(one));
    const least = Math.min(...[...earning.values()].map((rate) => rate.coins));
    expect(Math.max(...idle)).toBeLessThanOrEqual(least);
  });

  it('brings every species one kind of bait there is', () => {
    for (const { id } of FISH) {
      const one = fish(id);
      const kinds = Object.keys(rates([one]).get(one.id)?.bait ?? {});
      expect(kinds).toHaveLength(1);
      expect(CONTENT.baits.some((bait) => bait.id === kinds[0])).toBe(true);
    }
  });

  it('passes over a species the game no longer has', () => {
    expect(rates([fish('dock-sprat'), { ...fish('dock-sprat'), fishId: 'gone' }]).size).toBe(1);
  });
});

describe('earnings that wait', () => {
  const rate = { coins: 100, xp: 10, bait: { lugworm: 1.5 } };
  const settle = (store: HallStore, hours: number, by: Rate = rate) =>
    settleStore(store, by, 12, AQUARIUM, hours * HOUR);

  it('come to the same however often they are worked out', () => {
    const once = settle(emptyStore(0), 7);
    let often = emptyStore(0);
    for (let quarter = 1; quarter <= 28; quarter++) often = settle(often, quarter / 4);
    expect(once).toMatchObject({ coins: 700, xp: 70, hours: 7, at: 7 * HOUR });
    expect(often.coins).toBeCloseTo(once.coins);
    expect(often.bait.lugworm).toBeCloseTo(10.5);
  });

  it('stop after so many hours, and count no time in an empty hall', () => {
    expect(settle(emptyStore(0), 100)).toMatchObject({ coins: 1200, hours: 12 });
    const empty = settle(emptyStore(0), 100, { coins: 0, xp: 0, bait: {} });
    expect(empty).toMatchObject({ hours: 0, at: 100 * HOUR });
    expect(settle(empty, 101).coins).toBeCloseTo(100);
    // A clock set back earns nothing, and takes nothing.
    expect(settle(settle(emptyStore(0), 5), 2)).toMatchObject({ coins: 500, at: 5 * HOUR });
  });

  it('are more only while the food lasts', () => {
    const food = income.foods[1];
    if (!food) throw new Error('No food');
    const fed = { ...emptyStore(0), food: food.id, fedUntil: 4 * HOUR };
    expect(settle(fed, 3).coins).toBeCloseTo(300 * food.multiplier);
    expect(settle(fed, 10).coins).toBeCloseTo(400 * food.multiplier + 600);
    expect(settle(settle(fed, 6), 10).coins).toBeCloseTo(400 * food.multiplier + 600);
  });

  it('are taken in whole numbers, and the parts stay', () => {
    const { taken, left } = emptyOut({ ...settle(emptyStore(0), 1), coins: 100.75 });
    expect(taken).toEqual({ coins: 100, xp: 10, bait: { lugworm: 1 } });
    expect(left.coins).toBeCloseTo(0.75);
    expect(left).toMatchObject({ hours: 0, xp: 0, bait: { lugworm: 0.5 } });
  });

  it('wait longer in a larger hall, up to a day', () => {
    const { first, wing } = income.hours;
    expect(hoursKept(AQUARIUM, ['first-light', 'hearthside'])).toBe(first);
    expect(hoursKept(AQUARIUM, ['first-light', 'breakwater'])).toBe(first + wing);
    expect(
      hoursKept(
        AQUARIUM,
        AQUARIUM.tanks.map(({ id }) => id),
      ),
    ).toBe(24);
  });

  it('add up over the fish', () => {
    expect(totalRate([rate, rate])).toEqual({ coins: 200, xp: 20, bait: { lugworm: 3 } });
  });
});
