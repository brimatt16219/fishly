import { describe, expect, it } from 'vitest';
import { blank } from './pixelArt';
import { leaning, stampOf } from './stamps';

describe('a stamp', () => {
  it('leans up to its right by whole pixels, and loses none of them', () => {
    const straight = { ...blank(5, 2), cells: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) };
    const sprite = leaning(straight, 2);
    expect(sprite).toMatchObject({ width: 5, height: 4 });
    const rows = [0, 1, 2, 3].map((y) => [...sprite.cells.slice(y * 5, (y + 1) * 5)]);
    expect(rows).toEqual([
      [0, 0, 0, 0, 5],
      [0, 0, 3, 4, 10],
      [1, 2, 8, 9, 0],
      [6, 7, 0, 0, 0],
    ]);
  });

  it('is as wide as its words need', () => {
    expect(stampOf('Finished').width).toBeGreaterThan(stampOf('New').width);
    expect(stampOf('New').cells.some((cell) => cell > 0)).toBe(true);
  });
});
