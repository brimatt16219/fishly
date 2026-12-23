import { FISH, GUILDS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { bountyName, giftWords, moreTime, newsWords, ordinal } from './guildWords';

describe('what the page says of guilds', () => {
  it('never names a bounty fish that the player has not caught', () => {
    for (const { id } of GUILDS.bounty.fish) {
      const { name } = FISH.find((fish) => fish.id === id) ?? { name: '' };
      expect(bountyName(id, true)).toBe(name);
      for (const word of name.split(' ')) expect(bountyName(id, false)).not.toContain(word);
    }
    expect(bountyName('wickfish', false)).toBe('An Epic fish of Lanternquay you have not met');
  });

  it('says places, times and gifts in words', () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21, 22, 50, 111].map(ordinal)).toEqual([
      '1st',
      '2nd',
      '3rd',
      '4th',
      '11th',
      '12th',
      '13th',
      '21st',
      '22nd',
      '50th',
      '111th',
    ]);
    expect(moreTime(61_000)).toBe('2 more minutes');
    expect(moreTime(1)).toBe('1 more minute');
    expect(moreTime(3 * 3_600_000)).toBe('3 more hours');
    expect(GUILDS.gifts.map(giftWords)[0]).toBe('20 Peeler Crab');
  });

  it('has a line for every kind of news, also of somebody who is gone', () => {
    expect(newsWords({ at: 0, kind: 'joined', name: 'Kavo' })).toBe('Kavo joined.');
    expect(newsWords({ at: 0, kind: 'left' })).toContain('Somebody who is gone');
    expect(newsWords({ at: 0, kind: 'place', board: 'rating', place: 3, month: '2027-01' })).toBe(
      'January 2027: 3rd place at The Shared Oar.',
    );
    expect(
      newsWords({ at: 0, kind: 'fish', name: 'Kavo', fish: { fishId: 'dreambrow', grams: 900 } }),
    ).toContain('Kavo landed Dreambrow');
  });
});
