import { FISH, STOPCLOCK, WEIGHHOUSE } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { catchTable } from './catch.ts';
import {
  hangsLevel,
  heaviestForStone,
  leanOf,
  levelBetween,
  mayLay,
  readScalesRequest,
  stoneGrams,
} from './scales.ts';
import { hasHands, lentHour, readHands, readHandsRequest, writeHands } from './stopclock.ts';
import { averageGrams } from './weight.ts';

const pool = { area: STOPCLOCK.area, habitat: STOPCLOCK.water };

describe('the clock of Stopclock', () => {
  it('lends its hour to the water in its face and to no other', () => {
    expect(lentHour(STOPCLOCK, pool, 6)).toEqual({ time: 'dawn' });
    expect(lentHour(STOPCLOCK, pool, 0)).toEqual({ time: 'night' });
    expect(lentHour(STOPCLOCK, pool, null)).toEqual({});
    expect(lentHour(STOPCLOCK, { area: 'open-sea', habitat: 'channels' }, 6)).toEqual({});
  });

  it('brings up the fish of a set hour, though fewer than the real one does', () => {
    const chance = (fishId: string, time: 'dawn' | 'night', hands: number | null) =>
      catchTable(CONTENT, {
        ...pool,
        time,
        weather: 'clear',
        season: 'summer',
        rod: { lure: 0, luck: 0, control: 0, calm: 0, strength: 1000 },
        borrowed: lentHour(STOPCLOCK, pool, hands),
      }).find(({ fish }) => fish.id === fishId)?.chance ?? 0;
    const off = chance('cockcrow', 'night', null);
    const lent = chance('cockcrow', 'night', 6);
    const real = chance('cockcrow', 'dawn', null);
    expect(lent).toBeGreaterThan(off * 1.5);
    expect(real).toBeGreaterThan(lent * 1.05);
    // Setting it to the hour that it is changes nothing.
    expect(chance('cockcrow', 'dawn', 6)).toBeCloseTo(real, 10);
  });

  it('has a fish for every part of the day, and one that minds none', () => {
    const wishes = FISH.filter(({ id }) =>
      CONTENT.secrets[id]?.habitats.includes(STOPCLOCK.water),
    ).flatMap(({ id }): string[] => [...(CONTENT.secrets[id]?.prefers.time ?? ['any'])]);
    expect(new Set(wishes)).toEqual(new Set(['any', 'dawn', 'day', 'dusk', 'night']));
  });

  it('keeps the hour in words, and believes only a whole one', () => {
    for (const hour of [0, 6, 23, null]) expect(readHands(writeHands(hour))).toBe(hour);
    for (const words of [['24'], ['-1'], ['6.5'], ['noon'], []])
      expect(readHands(words)).toBeNull();
    expect(readHandsRequest({ hour: 6 })).toEqual({ hour: 6 });
    expect(readHandsRequest({ hour: null })).toEqual({ hour: null });
    for (const hour of [24, -1, 6.5, '6', undefined])
      expect(readHandsRequest({ hour })).toBeUndefined();
    const { quest } = STOPCLOCK;
    expect(hasHands(STOPCLOCK, [{ quest, done: false }])).toBe(false);
    expect(hasHands(STOPCLOCK, [{ quest, done: true }])).toBe(true);
  });
});

describe('the scales of the Weighhouse', () => {
  const stone = 22_000;

  it('hang level within a little of the stone, and lean to the heavier side', () => {
    const [least, most] = levelBetween(WEIGHHOUSE, stone);
    expect(hangsLevel(WEIGHHOUSE, least, stone)).toBe(true);
    expect(hangsLevel(WEIGHHOUSE, most, stone)).toBe(true);
    expect(hangsLevel(WEIGHHOUSE, least - 1, stone)).toBe(false);
    expect(hangsLevel(WEIGHHOUSE, most + 1, stone)).toBe(false);
    expect(leanOf(WEIGHHOUSE, 0, stone)).toBe(-1);
    expect(leanOf(WEIGHHOUSE, stone, stone)).toBe(0);
    expect(leanOf(WEIGHHOUSE, least - 1, stone)).toBeLessThan(0);
    expect(leanOf(WEIGHHOUSE, stone * 5, stone)).toBe(1);
  });

  it('have a stone that grows with the best catch, and that twelve fish can always match', () => {
    expect(stoneGrams(WEIGHHOUSE, 0)).toBe(2000);
    let before = 0;
    // The great fish of the hunts and the giants lie in neither bowl (below).
    for (const fish of FISH.filter(({ id }) => mayLay({ favourite: false, fishId: id }))) {
      const heaviest = fish.weight.max * 1000 * CONTENT.rules.weight.giantMost;
      const weight = stoneGrams(WEIGHHOUSE, heaviest);
      // Somebody who can land one so heavy balances it with a few usual ones of the kind, or with less.
      const usual = averageGrams(fish, CONTENT.rules);
      if (fish.weight.max >= 2) expect(usual * WEIGHHOUSE.most, fish.id).toBeGreaterThan(weight);
      before = Math.max(before, weight);
    }
    expect(before).toBeLessThan(200_000);
  });

  it('take no favourite and nothing special', () => {
    expect(mayLay({ favourite: false })).toBe(true);
    expect(mayLay({ favourite: true })).toBe(false);
    expect(mayLay({ favourite: false, shiny: true })).toBe(false);
    expect(mayLay({ favourite: false, blessed: true })).toBe(false);
    expect(mayLay({ favourite: false, coat: 'mossback' })).toBe(false);
  });

  it('leave the great fish of the hunts and the giants out, in the bowl and in the stone', () => {
    expect(mayLay({ favourite: false, fishId: 'hum-below' })).toBe(false);
    expect(mayLay({ favourite: false, fishId: 'the-counterpane' })).toBe(false);
    expect(
      heaviestForStone([
        { fishId: 'hum-below', heaviestGrams: 1_400_000 },
        { fishId: 'what-was-quiet', heaviestGrams: 90_000_000 },
        { fishId: 'kelp-wrasse', heaviestGrams: 3000 },
      ]),
    ).toBe(3000);
    expect(heaviestForStone([])).toBe(0);
  });

  it('are asked in a plain way, with no fish named twice', () => {
    expect(readScalesRequest({ fish: ['a', 'b'] })).toEqual({ fish: ['a', 'b'] });
    for (const fish of [
      [],
      ['a', 'a'],
      [1],
      'a',
      undefined,
      Array.from({ length: 50 }, (_, i) => `${i}`),
    ]) {
      expect(readScalesRequest({ fish })).toBeUndefined();
    }
  });
});
