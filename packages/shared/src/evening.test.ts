import { EVENING } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { bandPlays, eveningHabitat, eveningStep, eveningWater, noteOf, partAt } from './evening.ts';

const { stones, step, roots, on } = EVENING;

describe('the tune of the round pier', () => {
  it('has a band from dusk and past midnight, and none by day', () => {
    expect([18, 23.5, 0.5].map((hour) => bandPlays(EVENING, hour))).toEqual([true, true, true]);
    expect([1.5, 6, 12, 17].some((hour) => bandPlays(EVENING, hour))).toBe(false);
  });

  it('has one stone at most under anybody', () => {
    stones.forEach((stone, i) => {
      expect(partAt(EVENING, stone)).toBe(i);
      for (const other of stones.slice(i + 1)) {
        expect(Math.hypot(stone.x - other.x, stone.z - other.z)).toBeGreaterThan(2 * on);
      }
    });
    expect(partAt(EVENING, EVENING)).toBeUndefined();
  });

  it('comes round to the same bar again', () => {
    const round = 16 * roots.length;
    const at = eveningStep(EVENING, 12345.6);
    for (const stone of stones) {
      const notes = Array.from({ length: round }, (_, i) => noteOf(EVENING, stone, at + i));
      expect(notes).toEqual(notes.map((_, i) => noteOf(EVENING, stone, at + round + i)));
      expect(notes.filter((note) => note !== undefined)).toHaveLength(
        stone.steps.length * roots.length,
      );
    }
    expect(eveningStep(EVENING, step * 7.5)).toBe(7);
  });

  it('draws a larger crowd for more parts, and changes no other water', () => {
    expect([0, 1, 3, 4, 7, 8].map((parts) => eveningHabitat(EVENING, parts))).toEqual([
      'pier-water',
      'some-listen',
      'some-listen',
      'many-listen',
      'many-listen',
      'all-listen',
    ]);
    const open = { area: EVENING.area, habitat: 'open-water' };
    expect(eveningWater(EVENING, open, 8)).toBe(open);
    const pier = { area: EVENING.area, habitat: EVENING.quiet };
    expect(eveningWater(EVENING, pier, 0)).toBe(pier);
    expect(eveningWater(EVENING, pier, 8).habitat).toBe('all-listen');
  });
});
