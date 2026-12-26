import { describe, expect, it } from 'vitest';
import { nextStop, rollBy } from '../ui/windowKeys';
import { heard, LINES_MOST, type Line, SOUND_WORDS, sideOf, WORDS_LAST } from './soundWords';

describe('sounds in words', () => {
  it('are short, and say what is heard and not which file it is', () => {
    for (const [effect, words] of Object.entries(SOUND_WORDS)) {
      expect(words.length, effect).toBeLessThanOrEqual(32);
      expect(words, effect).toMatch(/^[A-Z]/);
    }
  });

  it('stay a while, no more than a few at a time, the newest last', () => {
    let lines: Line[] = [];
    for (const [i, words] of ['a', 'b', 'c', 'd'].entries()) lines = heard(lines, words, 0, i / 10);
    expect(lines).toHaveLength(LINES_MOST);
    expect(lines.map(({ words }) => words)).toEqual(['b', 'c', 'd']);
    lines = heard(lines, 'e', 0, WORDS_LAST + 1);
    expect(lines.map(({ words }) => words)).toEqual(['e']);
  });

  it('keep their place when they are heard again', () => {
    const lines = heard(heard(heard([], 'a', -1, 0), 'b', 0, 1), 'a', 1, 2);
    expect(lines).toEqual([
      { words: 'a', side: 1, until: 2 + WORDS_LAST },
      { words: 'b', side: 0, until: 1 + WORDS_LAST },
    ]);
  });

  it('point to a side only where a sound is well to one', () => {
    expect([sideOf(-0.8), sideOf(-0.1), sideOf(0), sideOf(0.6)]).toEqual([-1, 0, 0, 1]);
  });
});

describe('the keyboard in a window', () => {
  it('goes round from the last to the first and back', () => {
    expect(nextStop(2, 3, false)).toBe(0);
    expect(nextStop(0, 3, true)).toBe(2);
    expect(nextStop(-1, 3, false)).toBe(0);
    expect(nextStop(-1, 3, true)).toBe(2);
    expect(nextStop(-1, 0, false)).toBe(-1);
  });

  it('rolls a page by lines, by pages and to its ends', () => {
    expect(rollBy('ArrowDown', 300, 900)).toBeGreaterThan(0);
    expect(rollBy('PageUp', 300, 900)).toBe(-270);
    expect(rollBy('End', 300, 900)).toBe(900);
    expect(rollBy('Enter', 300, 900)).toBeUndefined();
  });
});
