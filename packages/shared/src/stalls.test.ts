import { SOCIAL, STALLS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  atTables,
  dealsLeft,
  givenAway,
  isDear,
  isPrice,
  oddSale,
  readStallRequest,
  stallFee,
  usualPrice,
} from './stalls.ts';

const ID = '0b8f3a52-6f1e-4d8a-9c55-2f6c1f0a7e11';

describe('the sums of a sale', () => {
  it('takes a tenth of every price, and never nothing', () => {
    expect([10, 11, 99, 1000, 10_000_000].map((price) => stallFee(price, STALLS))).toEqual([
      1, 2, 10, 100, 1_000_000,
    ]);
  });

  it('says what a thing usually goes for, and what is far over it', () => {
    expect([usualPrice(200, undefined), usualPrice(200, 1.5), usualPrice(1, 0.1)]).toEqual([
      200, 300, 1,
    ]);
    expect(isDear({ price: 599, usual: 200 }, STALLS)).toBe(false);
    expect(isDear({ price: 600, usual: 200 }, STALLS)).toBe(true);
  });

  it('counts as given away what a buyer pays over the worth, and a seller asks under it', () => {
    const over = { price: 1000, worth: 100 };
    expect([givenAway(over, 'buyer'), givenAway(over, 'seller')]).toEqual([900, 0]);
    const under = { price: 100, worth: 1000 };
    expect([givenAway(under, 'buyer'), givenAway(under, 'seller')]).toEqual([0, 900]);
  });

  it('shows the owner of the game what is far off its worth, and no small change', () => {
    expect(oddSale({ price: 1_000_000, worth: 2 }, STALLS)).toBe('dear');
    expect(oddSale({ price: 10, worth: 80_000 }, STALLS)).toBe('cheap');
    expect(oddSale({ price: 500, worth: 2 }, STALLS)).toBeUndefined();
    expect(oddSale({ price: 9000, worth: 8000 }, STALLS)).toBeUndefined();
  });

  it('holds a new trader to a few deals and a little worth', () => {
    const none = { bought: 0, sold: 0, givenToday: 0 };
    expect(dealsLeft(none, 0, STALLS, SOCIAL.trading)).toEqual({ buys: 5, sales: 5, worth: 900 });
    const later = 8 * 86_400_000;
    const old = { first: 0, bought: 30, sold: 29, givenToday: 1e9 };
    expect(dealsLeft(old, later, STALLS, SOCIAL.trading)).toEqual({
      buys: 0,
      sales: 1,
      worth: Number.POSITIVE_INFINITY,
    });
  });
});

describe('what a page may ask', () => {
  it('is read, and anything else is nothing', () => {
    const thing = { kind: 'fish', id: ID };
    expect(readStallRequest({ type: 'put', thing, price: 40 })).toEqual({
      type: 'put',
      thing,
      price: 40,
    });
    expect(readStallRequest({ type: 'buy', id: ID, price: 40 })).toBeDefined();
    for (const price of [0, -5, 1.5, Number.NaN, 1e300, '40', undefined]) {
      expect(readStallRequest({ type: 'put', thing, price })).toBeUndefined();
      expect(readStallRequest({ type: 'buy', id: ID, price })).toBeUndefined();
    }
    expect(readStallRequest({ type: 'take', id: "' or 1=1" })).toBeUndefined();
    const rod = { type: 'put', thing: { kind: 'rod', id: 'a' }, price: 40 };
    expect(readStallRequest(rod)).toBeUndefined();
    expect(readStallRequest(null)).toBeUndefined();
  });

  it('keeps prices between the lowest and the highest', () => {
    expect([9, 10, 10_000_000, 10_000_001].map((price) => isPrice(price, STALLS))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });
});

describe('the tables on the rafts', () => {
  const list = (...here: number[]): { isHere: boolean }[] =>
    here.map((one) => ({ isHere: one === 1 }));

  it('have those of players in this sea first, and the rest in turn', () => {
    expect(atTables(list(0, 1, 0), 4, 0)).toEqual([1, 0, 2, -1]);
    expect(atTables(list(0, 1, 0), 2, 1)).toEqual([1, 2]);
    expect(atTables([], 3, 9)).toEqual([-1, -1, -1]);
  });

  it('come round to everybody', () => {
    const seen = new Set<number>();
    for (let turn = 0; turn < 9; turn++) {
      for (const at of atTables(list(0, 0, 0, 0, 0, 0, 0, 0, 1), 4, turn)) seen.add(at);
    }
    expect(seen.size).toBe(9);
  });
});
