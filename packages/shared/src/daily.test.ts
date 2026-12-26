import { DAILY } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { type DailyTaken, giftAt, giftCoins, isDue, readDailyRequest, readTaken } from './daily.ts';

const FRIEND = '0b1f2a3c-0000-4000-8000-00000000000a';

/** Takes what there is on each of these days, and says which of the seven it was. */
function play(days: readonly string[]): (number | undefined)[] {
  let taken: DailyTaken = readTaken(0, []);
  return days.map((day) => {
    if (!isDue(taken, day)) return undefined;
    const gift = giftAt(DAILY, taken);
    taken = readTaken(taken.count + 1, [day]);
    return gift;
  });
}

describe('the seven gifts', () => {
  it('come once a day, and begin again after the seventh', () => {
    const days = Array.from({ length: 9 }, (_, i) => `2027-01-0${i + 1}`);
    expect(play(days)).toEqual([0, 1, 2, 3, 4, 5, 6, 0, 1]);
    expect(play(['2027-01-01', '2027-01-01'])).toEqual([0, undefined]);
  });

  it('only wait when a day is missed, however many', () => {
    expect(play(['2027-01-01', '2027-01-02', '2027-01-05', '2028-07-01'])).toEqual([0, 1, 2, 3]);
  });

  it('give nothing twice when a clock goes back', () => {
    expect(play(['2027-01-02', '2027-01-01', '2027-01-02', '2027-01-03'])).toEqual([
      0,
      undefined,
      undefined,
      1,
    ]);
  });

  it('grow: each gift of coins is more than the one before, and with the level up to its top', () => {
    for (const level of [1, 40, 150]) {
      const coins = DAILY.gifts.map((gift) => giftCoins(gift, level, DAILY)).filter(Boolean);
      expect(coins).toHaveLength(3);
      expect([...coins].sort((a, b) => a - b)).toEqual(coins);
    }
    const [last] = DAILY.gifts.slice(-1);
    if (!last) throw new Error('There are no gifts');
    expect(giftCoins(last, 1, DAILY)).toBe(72);
    expect(giftCoins(last, 9_999, DAILY)).toBe(giftCoins(last, DAILY.topLevel, DAILY));
  });

  it('reads only what is a request, and never coins or parts for a friend', () => {
    const give = (gift: unknown) => readDailyRequest({ type: 'give', friend: FRIEND, gift });
    expect(readDailyRequest({ type: 'take', gift: 6 })).toEqual({ type: 'take' });
    expect(readDailyRequest({ type: 'treat', spot: 'cliff-bench' })).toBeDefined();
    expect(give({ kind: 'fish', id: 'a-b' })).toBeDefined();
    const toAnybody = { type: 'give', friend: 'abc', gift: { kind: 'fish', id: 'a-b' } };
    expect(readDailyRequest(toAnybody)).toBeUndefined();
    expect(give({ kind: 'bait', id: 'lugworm', count: 3 })).toBeDefined();
    for (const bad of [
      { kind: 'bait', id: 'lugworm', count: 0 },
      { kind: 'bait', id: 'lugworm', count: 1.5 },
      { kind: 'bait', id: 'lugworm' },
      { kind: 'coins', id: 'coins', count: 5 },
      { kind: 'part', id: 'star-iron', count: 1 },
      { kind: 'relic', id: 'first-tooth', count: 1 },
      { kind: 'fish', id: '../x' },
      undefined,
    ]) {
      expect(give(bad)).toBeUndefined();
    }
  });
});
