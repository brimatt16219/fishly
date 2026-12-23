import { describe, expect, it } from 'vitest';
import type { GiverMark } from '../quests/QuestLog';
import { GEAR_COLORS } from './gearIcons';
import { questMark } from './questMarks';

const MARKS: readonly GiverMark[] = ['offer', 'tell', 'wanted'];

describe('the signs over heads', () => {
  it('are a few pixels each, and no two are alike', () => {
    const signs = MARKS.map(questMark);
    for (const { width, height } of signs) expect(Math.max(width, height)).toBeLessThan(12);
    expect(new Set(signs.map(({ cells }) => cells.join())).size).toBe(MARKS.length);
  });

  it('have the same dark line all round, to show over grass, sand and water', () => {
    for (const { width, height, cells } of MARKS.map(questMark)) {
      const at = (x: number, y: number): number =>
        x < 0 || y < 0 || x >= width || y >= height ? 0 : (cells[y * width + x] ?? 0);
      const edge = new Set<string | undefined>();
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const beside = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
          if (at(x, y) !== 0 && beside.includes(0)) edge.add(GEAR_COLORS[at(x, y)]);
        }
      }
      expect([...edge]).toEqual(['#10202b']);
    }
  });
});
