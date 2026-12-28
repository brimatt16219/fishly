import { describe, expect, it } from 'vitest';
import { LOADING_LINES, lineAfter } from './loadingLines';

describe('the lines while the game loads', () => {
  it('are short, all different, and never the same twice running', () => {
    expect(new Set(LOADING_LINES).size).toBe(LOADING_LINES.length);
    for (const line of LOADING_LINES) expect(line.length, line).toBeLessThanOrEqual(80);
    for (const chance of [0, 0.31, 0.77, 0.9999]) {
      expect(LOADING_LINES[lineAfter(undefined, chance)]).toBeDefined();
      for (const before of LOADING_LINES.keys()) {
        const now = lineAfter(before, chance);
        expect(now).not.toBe(before);
        expect(LOADING_LINES[now]).toBeDefined();
      }
    }
  });
});
