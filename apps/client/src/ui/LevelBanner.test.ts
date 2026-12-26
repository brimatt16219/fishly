import { describe, expect, it } from 'vitest';
import { openedLines } from './LevelBanner';

describe('what a level opened', () => {
  const things = (count: number) => Array.from({ length: count }, (_, i) => `Thing ${i + 1}`);

  it('is named, and after many levels at once only the first of it', () => {
    expect(openedLines(things(2))).toEqual(['Opened: Thing 1', 'Opened: Thing 2']);
    expect(openedLines(things(6))).toHaveLength(6);
    expect(openedLines(things(14))).toHaveLength(6);
    expect(openedLines(things(14)).at(-1)).toBe('And 9 more');
  });
});
