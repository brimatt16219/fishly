import { FISH, RARITIES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { readBagRequest, sellable, withinReach, withLanded } from './bag';

const ITEM = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('what a rod has landed', () => {
  it('counts every fish, the special ones among them, and keeps the heaviest', () => {
    expect(withLanded(undefined, [])).toBeUndefined();
    const first = withLanded(undefined, [{ fishId: 'dock-sprat', grams: 60 }]);
    expect(first).toEqual({ landed: 1, special: 0, grams: 60, fishId: 'dock-sprat' });
    const more = withLanded(first, [
      { fishId: 'pier-darter', grams: 300, coat: 'mossback' },
      { fishId: 'dock-sprat', grams: 40, shiny: true, blessed: true },
    ]);
    expect(more).toEqual({ landed: 3, special: 2, grams: 300, fishId: 'pier-darter' });
  });
});

describe('readBagRequest', () => {
  it('reads each request the bag accepts, and keeps nothing extra', () => {
    expect(readBagRequest({ type: 'sellAll', coins: 9999 })).toEqual({ type: 'sellAll' });
    expect(readBagRequest({ type: 'sell', itemId: ITEM, value: 9999 })).toEqual({
      type: 'sell',
      itemId: ITEM,
    });
    expect(readBagRequest({ type: 'release', itemId: ITEM })).toEqual({
      type: 'release',
      itemId: ITEM,
    });
    expect(readBagRequest({ type: 'favourite', itemId: ITEM, on: true })).toEqual({
      type: 'favourite',
      itemId: ITEM,
      on: true,
    });
    expect(readBagRequest({ type: 'buy', rodId: 'quayside-rod', price: 0 })).toEqual({
      type: 'buy',
      rodId: 'quayside-rod',
    });
    expect(readBagRequest({ type: 'sellAll', upTo: 'common' })).toEqual({
      type: 'sellAll',
      upTo: 'common',
    });
    expect(readBagRequest({ type: 'buyBag', bagId: 'wicker-creel', price: 0 })).toEqual({
      type: 'buyBag',
      bagId: 'wicker-creel',
    });
  });

  it('refuses anything else', () => {
    for (const junk of [
      undefined,
      null,
      'sellAll',
      42,
      {},
      { type: 'give', itemId: ITEM },
      { type: 'sell' },
      { type: 'sell', itemId: 'not-an-id' },
      { type: 'sell', itemId: `${ITEM}x` },
      { type: 'release', itemId: 7 },
      { type: 'favourite', itemId: ITEM },
      { type: 'favourite', itemId: ITEM, on: 'yes' },
      { type: 'buy' },
      { type: 'sellAll', upTo: null },
      { type: 'sellAll', upTo: 3 },
      { type: 'buyBag' },
      { type: 'buy', rodId: 'Quayside Rod' },
      { type: 'buy', rodId: 'x'.repeat(41) },
    ]) {
      expect(readBagRequest(junk)).toBeUndefined();
    }
  });
});

describe('sellable', () => {
  const content = { fish: FISH, rarities: RARITIES };
  const carried = [
    { fishId: 'dock-sprat', favourite: false }, // Common
    { fishId: 'dock-sprat', favourite: true },
    { fishId: 'kelp-wrasse', favourite: false }, // Uncommon
    { fishId: 'wickfish', favourite: false }, // Epic
    { fishId: 'long-gone', favourite: false },
  ];
  const sold = (upTo?: string): string[] =>
    sellable(carried, upTo, content).map((fish) => fish.fishId);

  it('takes everything but favourites, or only up to a rarity', () => {
    expect(sold()).toEqual(['dock-sprat', 'kelp-wrasse', 'wickfish', 'long-gone']);
    expect(sold('common')).toEqual(['dock-sprat']);
    expect(sold('rare')).toEqual(['dock-sprat', 'kelp-wrasse']);
    expect(sold('mythic')).toEqual(['dock-sprat', 'kelp-wrasse', 'wickfish']);
  });

  it('takes nothing for a rarity there is none of', () => {
    expect(sold('priceless')).toEqual([]);
  });
});

describe('withinReach', () => {
  const places = [{ area: 'lanternquay', x: 5, z: 3, reach: 2 }] as const;

  it('counts a spot inside the reach, up to its edge', () => {
    expect(withinReach(places, 'lanternquay', 5, 3)).toBe(true);
    expect(withinReach(places, 'lanternquay', 7, 3)).toBe(true);
    expect(withinReach(places, 'lanternquay', 6.5, 4.5)).toBe(false);
  });

  it('counts only places in the same area', () => {
    expect(withinReach(places, 'elsewhere', 5, 3)).toBe(false);
    expect(withinReach([], 'lanternquay', 5, 3)).toBe(false);
  });
});
