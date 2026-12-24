import { BAGS, QUESTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { questPicture, questThing } from '../quests/QuestTalk';
import { CELL_PICTURES, isCellPicture } from './cellPictures';
import { shareWords, shortNumber, shortWeight, stepTo } from './cellWords';
import { Fresh } from './Fresh';

describe('the numbers on a cell', () => {
  it('are at most five letters, and never more than there is', () => {
    expect(
      [0, 950, 9_999, 10_000, 12_399, 123_999, 1_999_999, 12_345_678].map(shortNumber),
    ).toEqual(['0', '950', '9,999', '10k', '12.3k', '123k', '1.9m', '12.3m']);
  });

  it('say a weight in the unit that is shortest', () => {
    expect([850, 4_260, 75_000, 412_350_000].map(shortWeight)).toEqual([
      '850 g',
      '4.2 kg',
      '75 kg',
      '412 t',
    ]);
  });

  it('say a share as a part, or in per cent where that would be too long', () => {
    expect(shareWords(13, 17)).toBe('13/17');
    expect(shareWords(150, 300)).toBe('50%');
    // All but one is not all.
    expect(shareWords(299, 300)).toBe('99%');
  });
});

describe('the pictures on cells', () => {
  it.each(Object.entries<readonly string[]>(CELL_PICTURES))(
    '%s has even rows and only known colours',
    (_name, rows) => {
      const wide = rows[0]?.length ?? 0;
      expect(rows.every((row) => row.length === wide)).toBe(true);
      expect(rows.join('')).toMatch(/^[.kwreopylgabvmntsi]+$/);
    },
  );

  it('has one for every bag', () => {
    expect(BAGS.filter(({ id }) => !isCellPicture(id))).toEqual([]);
  });
});

describe('arrow keys among cells', () => {
  // Three to a row, with a short row before the name of a group.
  const spots = [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
    [0, 3],
    [1, 3],
    [2, 3],
  ].map(([x = 0, y = 0]) => ({ x, y }));

  it('go to the neighbour, and stay at an edge', () => {
    expect(stepTo('ArrowRight', 2, spots)).toBe(3);
    expect(stepTo('ArrowLeft', 0, spots)).toBe(0);
    expect(stepTo('ArrowRight', 6, spots)).toBe(6);
    expect(stepTo('End', 0, spots)).toBe(6);
    expect(stepTo('Home', 5, spots)).toBe(0);
    expect(stepTo('Tab', 1, spots)).toBeUndefined();
  });

  it('go up and down to what lies nearest, over a short row as well', () => {
    expect(stepTo('ArrowDown', 2, spots)).toBe(3);
    expect(stepTo('ArrowDown', 3, spots)).toBe(4);
    expect(stepTo('ArrowUp', 6, spots)).toBe(3);
    expect(stepTo('ArrowUp', 1, spots)).toBe(1);
    expect(stepTo('ArrowDown', 5, spots)).toBe(5);
  });
});

describe('what is new', () => {
  it('is what came after joining, until it has been looked at', () => {
    const fresh = new Fresh<'fish' | 'rods'>();
    fresh.hear('fish', ['a']);
    fresh.hear('fish', ['a', 'b']);
    expect([fresh.has('fish', 'a'), fresh.has('fish', 'b')]).toEqual([false, true]);
    // Nothing has been heard of rods.
    expect(fresh.has('rods', 'x')).toBe(false);
    fresh.looked('fish', ['a', 'b']);
    expect(fresh.has('fish', 'b')).toBe(false);
    expect(fresh.has('fish', 'c')).toBe(true);
  });
});

describe('the picture of what a quest gives', () => {
  it('is there for every quest that gives a thing, and for every deed', () => {
    for (const { id, opens } of QUESTS) {
      const gives = questThing(id) !== undefined || opens !== undefined;
      expect(questPicture(id) !== undefined, id).toBe(gives);
    }
  });
});
