import { BOOK, FISH, LOOKS, MARKET } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { unearnedParts } from './look.ts';
import {
  comesAgain,
  type MarketBuyer,
  nightAfter,
  readMarketRequest,
  swallowedBy,
  turnOf,
  wallOf,
  waresOn,
  whyNotSold,
  wordOfNight,
} from './market.ts';

/** Undersold: its nights, its word and its prices. */
describe('the nights of Undersold', () => {
  it('are counted on at noon and at no other hour', () => {
    expect(nightAfter(7, 11.99, 12.01)).toBe(8);
    expect(nightAfter(7, 23.9, 0.1)).toBe(7);
    expect(nightAfter(7, 12.2, 18)).toBe(7);
    expect(nightAfter(7, 5, 8)).toBe(7);
  });

  it('put every ware out again within a round, and the rods and relics on each', () => {
    for (const stall of MARKET.stalls) {
      const { round = 2 } = stall;
      const seen = new Set(Array.from({ length: round }, (_, i) => waresOn(stall, 40 + i)).flat());
      expect(seen.size, stall.id).toBe(stall.wares.length);
      expect(waresOn(stall, 40), stall.id).toEqual(waresOn(stall, 40 + round));
    }
    const hooks = MARKET.stalls.find(({ id }) => id === 'hooks');
    expect(hooks && waresOn(hooks, 1)).toHaveLength(5);
  });

  it('may go round in more than two, and say when each thing is out again', () => {
    const ware = (id: string, night?: number) =>
      ({ kind: 'decor', id, price: 1, ...(night !== undefined && { night }) }) as const;
    const stall = { round: 5, wares: [ware('a', 0), ware('b', 3), ware('c', 4), ware('always')] };
    const ids = (night: number) => waresOn(stall, night).map(({ id }) => id);
    expect(ids(5)).toEqual(['a', 'always']);
    expect(ids(-1)).toEqual(['c', 'always']);
    const again = comesAgain(stall, 4).map(({ ware: { id }, nights }) => `${id} ${nights}`);
    expect(again).toEqual(['a 1', 'b 4']);
    // Nothing is ever gone: each is out on the night that was named.
    for (let night = 0; night < 10; night++) {
      for (const { ware: one, nights } of comesAgain(stall, night)) {
        expect(waresOn(stall, night + nights)).toContain(one);
      }
    }
  });

  it('meet every wall with either half', () => {
    const met = new Set(
      Array.from(
        { length: MARKET.walls.length * 2 },
        (_, night) => `${wallOf(MARKET, night).id} ${turnOf(night)}`,
      ),
    );
    expect(met.size).toBe(MARKET.walls.length * 2);
  });
});

describe('the word', () => {
  it('is the same for all in a sea, another on other nights, and hangs on what only the room knows', () => {
    const nights = Array.from({ length: 200 }, (_, night) => wordOfNight(MARKET, night, 5));
    expect(wordOfNight(MARKET, 17, 5)).toEqual(nights[17]);
    expect(new Set(nights.map(String)).size).toBeGreaterThan(50);
    const other = Array.from({ length: 200 }, (_, night) => wordOfNight(MARKET, night, 6));
    expect(other.filter((word, i) => String(word) === String(nights[i])).length).toBeLessThan(15);
    for (const [first, second] of nights) {
      expect(MARKET.words.first[first]).toBeDefined();
      expect(MARKET.words.second[second]).toBeDefined();
    }
  });
});

describe('what a page may ask', () => {
  it('is read only when it is whole', () => {
    expect(readMarketRequest({ type: 'read', more: 1 })).toEqual({ type: 'read' });
    expect(readMarketRequest({ type: 'say', word: [1, 2] })).toEqual({ type: 'say', word: [1, 2] });
    const buy = { type: 'buy', stall: 'hats', ware: 'awning', count: 1, night: 3 };
    expect(readMarketRequest(buy)).toEqual(buy);
    for (const bad of [
      null,
      'read',
      { type: 'say' },
      { type: 'say', word: [1] },
      { type: 'say', word: [1, -1] },
      { type: 'say', word: [1, 2.5] },
      { ...buy, count: 0 },
      { ...buy, count: 1e9 },
      { ...buy, count: -5 },
      { ...buy, night: 0.5 },
      { ...buy, stall: '../x' },
      { ...buy, ware: 4 },
      { type: 'haggle' },
    ]) {
      expect(readMarketRequest(bad), JSON.stringify(bad)).toBeUndefined();
    }
  });
});

describe('a sale', () => {
  const ware = (id: string) => {
    const found = MARKET.stalls.flatMap(({ wares }) => wares).find((one) => one.id === id);
    if (!found) throw new Error(id);
    return found;
  };
  const rich: MarketBuyer = { level: 300, coins: 1e9, owns: () => false, roomFor: () => 999 };

  it('asks for the level, the coins and the room, and sells nobody a second', () => {
    const rod = ware('nightjar-rod');
    expect(whyNotSold(rod, 1, rich)).toBeUndefined();
    expect(whyNotSold(rod, 1, { ...rich, level: 49 })).toBe('level');
    expect(whyNotSold(rod, 1, { ...rich, coins: rod.price - 1 })).toBe('coins');
    expect(whyNotSold(rod, 1, { ...rich, owns: () => true })).toBe('owned');
    expect(whyNotSold(rod, 2, rich)).toBe('unknown');
  });

  it('counts bait by the packs there are, and the coins for all of them', () => {
    const cheese = ware('loud-cheese');
    expect(whyNotSold(cheese, 10, { ...rich, coins: 10 * cheese.price })).toBeUndefined();
    expect(whyNotSold(cheese, 10, { ...rich, coins: 10 * cheese.price - 1 })).toBe('coins');
    expect(whyNotSold(cheese, 7, rich)).toBe('unknown');
    expect(whyNotSold(cheese, 50, { ...rich, roomFor: () => 49 })).toBe('full');
  });
});

describe('clothes from a stall', () => {
  it('are put on by whoever bought them, and by nobody else', () => {
    const look = { ...LOOKS.starting, hat: 'awning' };
    const rules = { fish: FISH, book: BOOK };
    expect(unearnedParts(look, LOOKS, rules, [], {})).toEqual(['hat']);
    expect(unearnedParts(look, LOOKS, rules, [], { guild: ['hatonhat'] })).toEqual(['hat']);
    expect(unearnedParts(look, LOOKS, rules, [], { guild: ['awning'] })).toEqual([]);
  });
});

describe('what the fish of its pool have swallowed', () => {
  it('lies within its bounds, now and then, and there alone', () => {
    const { chance, coins, area } = MARKET.swallowed;
    const got = Array.from({ length: 4000 }, (_, seed) => swallowedBy(MARKET, area, seed));
    const some = got.filter((one) => one > 0);
    expect(some.length / got.length).toBeCloseTo(chance, 1);
    expect(Math.min(...some)).toBe(coins.least);
    expect(Math.max(...some)).toBe(coins.most);
    expect(swallowedBy(MARKET, 'low-harbour', 3)).toBe(0);
  });
});
