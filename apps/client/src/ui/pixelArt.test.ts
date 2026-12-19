import { describe, expect, it } from 'vitest';
import { blank, disc, fill, overlay, type Sprite, stamp } from './pixelArt';

const at = (sprite: Sprite, x: number, y: number): number =>
  sprite.cells[y * sprite.width + x] ?? 0;

describe('disc', () => {
  it.each([8, 13, 16, 17, 28, 36])('is the same mirrored either way at size %i', (size) => {
    const sprite = disc(size, 1, 2);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        expect(at(sprite, x, y)).toBe(at(sprite, size - 1 - x, y));
        expect(at(sprite, x, y)).toBe(at(sprite, x, size - 1 - y));
        expect(at(sprite, x, y)).toBe(at(sprite, y, x));
      }
    }
  });

  it('is empty at the corners, rimmed at the sides and filled in the middle', () => {
    const sprite = disc(16, 1, 2);
    expect(at(sprite, 0, 0)).toBe(0);
    expect(at(sprite, 0, 8)).toBe(2);
    expect(at(sprite, 8, 0)).toBe(2);
    expect(at(sprite, 8, 8)).toBe(1);
  });

  it('touches all four sides', () => {
    const sprite = disc(17, 1, 2);
    expect(at(sprite, 8, 0)).not.toBe(0);
    expect(at(sprite, 8, 16)).not.toBe(0);
    expect(at(sprite, 0, 8)).not.toBe(0);
    expect(at(sprite, 16, 8)).not.toBe(0);
  });
});

describe('fill', () => {
  it('fills a box and ignores what falls outside', () => {
    const sprite = fill(blank(4, 3), 2, 1, 5, 5, 6);
    expect(Array.from(sprite.cells)).toEqual([0, 0, 0, 0, 0, 0, 6, 6, 0, 0, 6, 6]);
    expect(() => fill(sprite, -9, -9, 3, 3, 1)).not.toThrow();
    expect(at(sprite, 0, 0)).toBe(0);
  });
});

describe('overlay', () => {
  it('leaves the bottom showing through empty cells and ignores what falls outside', () => {
    const bottom = blank(3, 3);
    bottom.cells.fill(1);
    const top = blank(2, 2);
    top.cells[0] = 5;
    overlay(bottom, top, 2, 2);
    expect(at(bottom, 2, 2)).toBe(5);
    expect(at(bottom, 1, 1)).toBe(1);
    overlay(bottom, top, -5, -5);
    expect(Array.from(bottom.cells).filter((cell) => cell === 5)).toHaveLength(1);
  });
});

describe('stamp', () => {
  it('draws the shape in the middle, and mirrored when asked', () => {
    const shape = ['#.', '..'];
    const plain = stamp(blank(4, 4), shape, 7);
    expect(at(plain, 1, 1)).toBe(7);
    expect(at(plain, 2, 1)).toBe(0);
    const flipped = stamp(blank(4, 4), shape, 7, true);
    expect(at(flipped, 2, 1)).toBe(7);
    expect(at(flipped, 1, 1)).toBe(0);
  });
});
