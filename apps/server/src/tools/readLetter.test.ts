import { describe, expect, it } from 'vitest';
import { readOrder, readText, wrongWith } from './readLetter.ts';

const orderOf = (...words: string[]) => {
  const read = readOrder(words);
  if ('wrong' in read) throw new Error(read.wrong);
  return read.order;
};

describe('the words of pnpm post', () => {
  it('say whom a letter is for, what comes with it and until when', () => {
    const order = orderOf(
      'everybody',
      'a.txt',
      'coins=200',
      'bait=lugworm:10',
      'fish=dock-sprat:shiny:mossback',
      'look=postcap',
      'until=2099-01-31',
    );
    expect(order).toMatchObject({ to: { who: 'everybody' }, file: 'a.txt' });
    expect(order.until?.toISOString()).toBe('2099-01-31T23:59:59.000Z');
    expect(order.presents).toEqual([
      { give: 'coins', coins: 200 },
      { give: 'bait', id: 'lugworm', count: 10 },
      expect.objectContaining({ give: 'fish', id: 'dock-sprat', shiny: true, coat: 'mossback' }),
      { give: 'look', id: 'postcap' },
    ]);
    expect(wrongWith({ title: 'A', lines: ['B'], presents: order.presents })).toEqual([]);
    expect(orderOf('player=Old Nell', 'a.txt').to).toEqual({ who: 'player', name: 'Old Nell' });
  });

  it('are refused when they mean nothing', () => {
    for (const words of [
      [],
      ['nobody', 'a.txt'],
      ['everybody'],
      ['before=2027-02-31', 'a.txt'],
      ['everybody', 'a.txt', 'until=2020-01-01'],
      ['everybody', 'a.txt', 'until=soon'],
      ['everybody', 'a.txt', 'coins=-5'],
      ['everybody', 'a.txt', 'castle=1'],
    ]) {
      expect(readOrder(words), words.join(' ')).toHaveProperty('wrong');
    }
  });
});

describe('a letter in a file', () => {
  it('has its title first, and paragraphs parted by empty lines', () => {
    const file =
      '\ufeffSorry\r\n\r\nIt\u2019s our fault,\r\nall of it.\r\n\r\n\r\nBye \u2014 us\r\n';
    expect(readText(file, [])).toEqual({
      title: 'Sorry',
      lines: ["It's our fault, all of it.", 'Bye - us'],
      presents: [],
    });
  });

  it('is held back for what the game could not show or give', () => {
    const wrong = (lines: string[], presents: Parameters<typeof readText>[1] = []) =>
      wrongWith({ title: 'Hello', lines, presents });
    expect(wrong([])).toHaveLength(1);
    expect(wrong(['Gr\u00fc\u00dfe'])[0]).toContain('cannot draw');
    expect(wrong(['x'.repeat(5000)])).toHaveLength(1);
    expect(wrong(['Hi'], [{ give: 'bobber', id: 'no-such' }])).toHaveLength(1);
    expect(wrong(['Hi'], [{ give: 'decor', id: 'trophy-rating-gold' }])).toHaveLength(1);
    expect(wrong(['Hi'], [{ give: 'coins', coins: 9_000_000 }])).toHaveLength(1);
    const twice = { give: 'coins', coins: 5 } as const;
    expect(wrong(['Hi'], [twice, twice])).toHaveLength(1);
  });
});
