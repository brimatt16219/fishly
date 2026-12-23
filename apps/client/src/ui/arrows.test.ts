import { describe, expect, it } from 'vitest';
import { largeArrow, smallArrow, stepOf, WAYS, wayOf } from './arrows';
import type { Sprite } from './pixelArt';

const ways = Array.from({ length: WAYS }, (_, way) => way);
const filled = ({ cells, width }: Sprite) =>
  [...cells].flatMap((cell, i) => (cell === 0 ? [] : [{ x: i % width, y: Math.floor(i / width) }]));

describe('the way an arrow points', () => {
  it('is the nearest of eight', () => {
    expect(wayOf(0, 1)).toBe(0);
    expect(wayOf(1, 1)).toBe(1);
    expect(wayOf(1, 0)).toBe(2);
    expect(wayOf(1, -1)).toBe(3);
    expect(wayOf(0, -1)).toBe(4);
    expect(wayOf(-1, -1)).toBe(5);
    expect(wayOf(-1, 0)).toBe(6);
    expect(wayOf(-1, 1)).toBe(7);
    // Nearly straight down is down, on either side of it.
    expect(wayOf(10, 100)).toBe(0);
    expect(wayOf(-10, 100)).toBe(0);
    expect(wayOf(-60, 100)).toBe(7);
  });

  it('is the way it steps', () => {
    for (const way of ways) {
      const { right, down } = stepOf(way);
      expect(wayOf(right, down)).toBe(way);
      expect(Math.max(Math.abs(right), Math.abs(down))).toBe(1);
    }
  });
});

describe.each([
  ['large', largeArrow, 13],
  ['small', smallArrow, 9],
])('the %s arrow', (_, draw, size) => {
  it('is as large whichever way it points', () => {
    for (const way of ways) expect(draw(way)).toMatchObject({ width: size, height: size });
  });

  it('ends in a point, and has its shaft on the other side', () => {
    const rows = Array.from({ length: size }, (_, y) =>
      filled(draw(0)).filter((pixel) => pixel.y === y),
    );
    expect(rows.at(-1)).toHaveLength(1);
    expect(rows[0]?.length).toBeGreaterThan(1);
    // Down to the right it reaches into that corner, and not into the one behind it.
    const corner = (at: number) =>
      filled(draw(1)).some((pixel) => pixel.x === at && pixel.y === at);
    expect([corner(size - 2), corner(0)]).toEqual([true, false]);
  });

  it('is the same arrow turned a quarter at a time', () => {
    const places = (pixels: { x: number; y: number }[]) =>
      pixels.map(({ x, y }) => `${x},${y}`).sort();
    for (const way of ways) {
      // From down to the right: what was below lies to the right, and what lay right is above.
      const turned = filled(draw(way)).map(({ x, y }) => ({ x: y, y: size - 1 - x }));
      expect(places(filled(draw((way + 2) % WAYS)))).toEqual(places(turned));
    }
    expect(new Set(ways.map((way) => draw(way).cells.join(''))).size).toBe(WAYS);
  });
});
