import { UNLANDED } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  forgotten,
  grownBy,
  isGreatLoss,
  keepLost,
  type LostFish,
  nextInPool,
  readUnlanded,
  readUnlandedRequest,
  saidGrams,
  viewLost,
  whyNotTold,
  writeUnlanded,
} from './unlanded.ts';

const fish = (id: string, more: Partial<LostFish> = {}): LostFish => ({
  id,
  fishId: 'a-secret-fish',
  grams: 3100,
  size: 'normal',
  rarity: 'rare',
  splash: 2,
  area: 'lanternquay',
  habitat: 'harbour',
  how: 'slipped',
  at: 1000,
  said: [],
  ...more,
});
const many = (count: number, more: Partial<LostFish> = {}): LostFish[] =>
  Array.from({ length: count }, (_, i) =>
    fish(`${more.rarity ?? 'rare'}-${i}`, { at: i, ...more }),
  );

describe('what counts as lost', () => {
  it('is anything from the least rarity up', () => {
    expect(isGreatLoss(UNLANDED, 'common')).toBe(false);
    expect(isGreatLoss(UNLANDED, 'uncommon')).toBe(false);
    expect(isGreatLoss(UNLANDED, 'rare')).toBe(true);
    expect(isGreatLoss(UNLANDED, 'legendary')).toBe(true);
  });
});

describe('the list of what got away', () => {
  it('takes all until it is full', () => {
    expect(keepLost(UNLANDED, many(UNLANDED.keeps - 1), fish('new'))).toEqual({ keeps: true });
  });

  it('then lets the oldest of the least rare go, for one as rare or rarer', () => {
    const full = [fish('epic', { rarity: 'epic', at: 0 }), ...many(UNLANDED.keeps - 1)];
    expect(keepLost(UNLANDED, full, fish('new'))).toEqual({ keeps: true, drops: 'rare-0' });
  });

  it('never lets a rarer one go for a lesser, nor one that was told', () => {
    const epics = many(UNLANDED.keeps, { rarity: 'epic' });
    expect(keepLost(UNLANDED, epics, fish('new'))).toEqual({ keeps: false });
    const told = many(UNLANDED.keeps, { said: ['looked'], toldAt: 5 });
    expect(keepLost(UNLANDED, told, fish('new', { rarity: 'legendary' }))).toEqual({
      keeps: false,
    });
  });

  it('does not count those that were landed, of which the newest stay on the wall', () => {
    const landed = many(UNLANDED.landed + 2, { toldAt: 1 }).map((one, i) => ({
      ...one,
      landedAt: 10 + i,
    }));
    expect(keepLost(UNLANDED, landed, fish('new'))).toEqual({ keeps: true });
    expect(forgotten(UNLANDED, [...landed, fish('waits')])).toEqual(['rare-1', 'rare-0']);
  });
});

describe('what a page is told', () => {
  it('is never which fish it was, or its weight or water, before it is landed', () => {
    for (const one of [fish('a'), fish('a', { said: ['looked'], toldAt: 5 })]) {
      const words = JSON.stringify(viewLost(one));
      expect(words).not.toContain('a-secret-fish');
      expect(words).not.toContain('3100');
      expect(words).not.toContain('harbour');
    }
    expect(viewLost(fish('a', { toldAt: 5, landedAt: 6 })).landed).toEqual({
      fishId: 'a-secret-fish',
      grams: 3100,
    });
  });
});

describe('a telling', () => {
  it('is done once, with one to three different things of the list', () => {
    expect(whyNotTold(UNLANDED, fish('a'), ['looked'])).toBeUndefined();
    expect(whyNotTold(UNLANDED, fish('a'), ['looked', 'boat', 'knew'])).toBeUndefined();
    expect(whyNotTold(UNLANDED, fish('a'), [])).toBe('words');
    expect(whyNotTold(UNLANDED, fish('a'), ['looked', 'looked'])).toBe('words');
    expect(whyNotTold(UNLANDED, fish('a'), ['looked', 'boat', 'knew', 'twice'])).toBe('words');
    expect(whyNotTold(UNLANDED, fish('a'), ['stilton'])).toBe('words');
    expect(whyNotTold(UNLANDED, fish('a', { toldAt: 5 }), ['looked'])).toBe('told');
    expect(whyNotTold(UNLANDED, undefined, ['looked'])).toBe('gone');
  });

  it('makes it a tenth larger for each thing said, and only in words', () => {
    expect(grownBy(UNLANDED, 0)).toBe(1);
    expect(grownBy(UNLANDED, 1)).toBeCloseTo(1.1);
    expect(grownBy(UNLANDED, 9)).toBeCloseTo(1.331);
    expect(saidGrams(UNLANDED, { grams: 3100, said: ['a', 'b', 'c'] })).toBe(4126);
  });

  it('puts it in the pool, where the one told last bites, unless it has just slipped again', () => {
    const list = [
      fish('untold'),
      fish('first', { toldAt: 5 }),
      fish('last', { toldAt: 9 }),
      fish('landed', { toldAt: 10, landedAt: 11 }),
    ];
    expect(nextInPool(list, false)?.id).toBe('last');
    expect(nextInPool(list, true)).toBeUndefined();
    expect(nextInPool([fish('untold')], false)).toBeUndefined();
  });
});

describe('what is written down and asked', () => {
  it('reads the record that it writes, and nothing from a broken one', () => {
    expect(readUnlanded(undefined)).toEqual({ card: false, told: 0, landed: 0 });
    expect(readUnlanded(writeUnlanded({ told: 4, landed: 2 }))).toEqual({
      card: true,
      told: 4,
      landed: 2,
    });
    expect(readUnlanded({ count: 1, found: ['x'] }).landed).toBe(0);
  });

  it('takes only what a page may ask', () => {
    const id = '0b0f6a1e-1d3c-4c55-9c53-3c1a2b4d5e6f';
    expect(readUnlandedRequest({ type: 'take', more: 1 })).toEqual({ type: 'take' });
    expect(readUnlandedRequest({ type: 'tell', fish: id, said: ['looked'] })).toEqual({
      type: 'tell',
      fish: id,
      said: ['looked'],
    });
    const bad = [
      ...[null, 'take', {}, { type: 'tell' }, { type: 'land', fish: id }],
      { type: 'tell', fish: 'x', said: ['looked'] },
      { type: 'tell', fish: id, said: 'looked' },
      { type: 'tell', fish: id, said: [1] },
      { type: 'tell', fish: id, said: ["'; drop"] },
      { type: 'tell', fish: id, said: Array(10).fill('looked') },
    ];
    for (const one of bad) expect(readUnlandedRequest(one)).toBeUndefined();
  });
});
