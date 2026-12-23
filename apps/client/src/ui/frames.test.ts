import { describe, expect, it } from 'vitest';
import { drawn, FRAMES } from './frames';

describe.each(Object.entries(FRAMES))('the frame "%s"', (_, { rows, cut }) => {
  const width = rows[0]?.length ?? 0;
  const [top, right, bottom, left] = cut;

  it('has rows of one length, and one pixel in the middle to draw out', () => {
    for (const row of rows) expect(row).toHaveLength(width);
    expect(left + right).toBe(width - 1);
    expect(top + bottom).toBe(rows.length - 1);
    // The middle is clear, for the colour of the box itself.
    expect(rows[top]?.[left]).toBe('.');
  });

  it('is the same on its left and right, with its corners cut', () => {
    for (const row of rows) expect([...row].reverse().join('')).toBe(row);
    expect(rows[0]?.[0]).toBe('.');
    expect(rows.at(-1)?.[0]).toBe('.');
  });

  it('is dark all the way round', () => {
    const { cells } = drawn(rows);
    const [dark = 0] = drawn(['k']).cells;
    const first = rows.findIndex((row) => row.includes('k'));
    // Every pixel beside a clear one outside the frame is of the dark line.
    for (let y = first; y < rows.length; y++) {
      const across = [...cells.slice(y * width, (y + 1) * width)];
      expect(across.find((cell) => cell !== 0)).toBe(dark);
    }
  });
});
