import { BENCH, RECIPES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { fishFor, type Maker, readBenchRequest, whyNot } from './bench.ts';

const recipe = (id: string) => {
  const found = RECIPES.find((one) => one.id === id);
  if (!found) throw new Error(`No recipe ${id}`);
  return found;
};
const maker = (more: Partial<Maker> = {}): Maker => ({
  level: 100,
  coins: 1_000_000,
  pouch: new Map(RECIPES.flatMap(({ parts }) => parts.map(({ id }) => [id, 50] as const))),
  fish: [],
  owns: () => false,
  roomFor: () => 999,
  hasDone: () => true,
  ...more,
});
const why = (id: string, more: Partial<Maker> = {}, times = 1) =>
  whyNot(recipe(id), times, maker(more), BENCH);

describe('whether something can be made', () => {
  it('says the first thing that is in the way, or nothing', () => {
    expect(why('bollard-rod')).toBeUndefined();
    expect(why('bollard-rod', { level: 13, coins: 0 })).toBe('level');
    expect(why('bollard-rod', { owns: (kind) => kind === 'rod' })).toBe('owned');
    expect(why('bollard-rod', { pouch: new Map([['sea-oak', 8]]) })).toBe('parts');
    expect(why('bollard-rod', { coins: 899 })).toBe('coins');
    expect(why('brass-thimble', { hasDone: () => false })).toBe('needs');
    expect(why('moss-perch')).toBe('fish');
  });

  it('counts parts, coins and room for as many as are asked', () => {
    expect(why('twist-of-bait', {}, 20)).toBeUndefined();
    expect(why('twist-of-bait', { roomFor: () => 29 }, 3)).toBe('full');
    expect(why('pot-buoy', { coins: 299 }, 3)).toBe('coins');
    expect(
      why(
        'pot-buoy',
        {
          pouch: new Map([
            ['sea-oak', 9],
            ['tarred-twine', 8],
          ]),
        },
        3,
      ),
    ).toBe('parts');
    // What is made once is never asked for twice at a time.
    expect(why('bollard-rod', {}, 2)).toBe('unknown');
  });
});

describe('fish for a recipe', () => {
  const fish = (id: string, grams: number, more = {}) => ({
    id,
    fishId: 'kelp-wrasse',
    grams,
    favourite: false,
    ...more,
  });

  it('are the lightest in the coat it asks for, and never one a player would miss', () => {
    const carried = [
      fish('heavy', 900, { coat: 'mossback' }),
      fish('light', 300, { coat: 'mossback' }),
      fish('kept', 100, { coat: 'mossback', favourite: true }),
      fish('shiny', 100, { coat: 'mossback', shiny: true as const }),
      fish('other', 100, { coat: 'glass' }),
      fish('plain', 100),
    ];
    expect(fishFor(recipe('moss-perch'), carried).map(({ id }) => id)).toEqual(['light', 'heavy']);
    expect(fishFor(recipe('wicker-pot'), carried)).toEqual([]);
  });

  it('are plain ones where it asks for a species', () => {
    const lancer = { fishId: 'reed-lancer' };
    const carried = [
      fish('coated', 200, { ...lancer, coat: 'glass' }),
      fish('one', 400, lancer),
      fish('wrasse', 100),
    ];
    expect(fishFor(recipe('cut-bait'), carried).map(({ id }) => id)).toEqual(['one']);
  });
});

describe('what a browser asks of the bench', () => {
  it('is read, or nothing', () => {
    const make = { type: 'make', recipeId: 'wicker-pot', times: 1 };
    expect(readBenchRequest({ ...make, extra: 1 })).toEqual(make);
    expect(readBenchRequest({ type: 'follow', recipeId: null })).toEqual({
      type: 'follow',
      recipeId: null,
    });
    for (const bad of [
      null,
      [],
      { ...make, times: 0 },
      { ...make, times: 21 },
      { ...make, times: 1.5 },
      { ...make, times: '1' },
      { ...make, recipeId: 'Wicker Pot' },
      { type: 'follow' },
      { type: 'break', recipeId: 'wicker-pot' },
    ]) {
      expect(readBenchRequest(bad)).toBeUndefined();
    }
  });
});
