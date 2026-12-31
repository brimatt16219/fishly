import { describe, expect, it } from 'vitest';
import { bowlAt, FILLS } from './bowls';

describe('the bowls of the great water clock', () => {
  it('never jump: full before they tip, and empty after', () => {
    for (const bowl of [0, 1, 2, 3]) {
      let before = bowlAt(100, bowl);
      for (let clock = 100.05; clock < 100 + FILLS * 16; clock += 0.05) {
        const now = bowlAt(clock, bowl);
        expect(Math.abs(now.full - before.full)).toBeLessThan(0.12);
        expect(Math.abs(now.leans - before.leans)).toBeLessThan(0.12);
        before = now;
      }
    }
  });

  it('tip half as often as the one above', () => {
    const tips = [0, 1, 2, 3].map((bowl) => {
      let count = 0;
      for (let clock = 0; clock < FILLS * 16; clock += 0.1) {
        if (bowlAt(clock, bowl).leans > 0 && bowlAt(clock - 0.1, bowl).leans === 0) count++;
      }
      return count;
    });
    expect(tips).toEqual([16, 8, 4, 2]);
  });
});
