import { describe, expect, it } from 'vitest';
import { snapToGrid } from './snap';

describe('snapToGrid', () => {
  it('lands on a grid line', () => {
    const { snapped } = snapToGrid(3.2071, 16);
    expect(snapped * 16).toBeCloseTo(Math.round(snapped * 16), 10);
  });

  it('keeps the remainder within half a cell', () => {
    for (let i = 0; i < 200; i++) {
      const value = (i - 100) * 0.0173;
      const { snapped, remainder } = snapToGrid(value, 16);
      expect(Math.abs(remainder)).toBeLessThanOrEqual(0.5);
      expect(snapped + remainder / 16).toBeCloseTo(value, 10);
    }
  });

  it('gives no remainder for a value already on the grid', () => {
    expect(snapToGrid(2.5, 16)).toEqual({ snapped: 2.5, remainder: 0 });
  });
});
