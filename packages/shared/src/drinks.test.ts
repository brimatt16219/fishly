import { CAST_RULES, FISH, TITLES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { isPerfectCast } from './cast.ts';
import { readDrinkRequest, readUntils, untilsKept } from './drinks.ts';
import { masterTitle, titleShimmers } from './titles.ts';

describe('what is drunk', () => {
  it('is kept with the time it helps until, and only as long as it does', () => {
    const untils = new Map([
      ['clover-fizz', 200.4],
      ['tall-order', 90],
    ]);
    expect(untilsKept(untils, 100)).toEqual(['clover-fizz:201']);
    expect(readUntils(['clover-fizz:201', 'tall-order:90', 'x', ''], 100)).toEqual(
      new Map([['clover-fizz', 201]]),
    );
  });

  it('is asked for by its id alone', () => {
    expect(readDrinkRequest({ drink: 'jig-juice', brew: 1 })).toEqual({ drink: 'jig-juice' });
    expect(readDrinkRequest({ drink: 'jig-juice', brew: true })).toMatchObject({ brew: true });
    for (const wrong of [undefined, 'x', {}, { drink: 3 }, { drink: 'A b' }]) {
      expect(readDrinkRequest(wrong)).toBeUndefined();
    }
  });
});

it('calls a cast perfect only between the two ticks', () => {
  const { from, to } = CAST_RULES.perfect;
  for (const power of [from, to]) expect(isPerfectCast(power, CAST_RULES)).toBe(true);
  for (const power of [0, from - 0.01, to + 0.01, 1]) {
    expect(isPerfectCast(power, CAST_RULES)).toBe(false);
  }
});

it('lets only the hardest titles shimmer', () => {
  const content = { fish: FISH, titles: TITLES };
  const mythic = masterTitle(FISH.find(({ rarity }) => rarity === 'mythic')?.id ?? '');
  for (const title of ['last-page', 'level-300', 'heard-nothing', 'overdue-5', mythic]) {
    expect(titleShimmers(title, content), title).toBe(true);
  }
  for (const title of ['level-3', 'sooty', masterTitle('dock-sprat'), 'no-such-title', '']) {
    expect(titleShimmers(title, content), title).toBe(false);
  }
});
