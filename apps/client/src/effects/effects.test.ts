import { describe, expect, it } from 'vitest';
import { bayer4 } from './dither';
import { fadeOf, SPARK_STEP, snapAlong, stepOf } from './Sparks';
import { SHAPE_SIZE, SHAPES, shapeIndex, shapeStrip } from './sparkShapes';

describe('the dither pattern', () => {
  it('gives every one of the 16 thresholds once in each 4 by 4 square', () => {
    const seen = new Set<number>();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) seen.add(bayer4(x, y));
    expect(seen.size).toBe(16);
    for (const threshold of seen) {
      expect(threshold).toBeGreaterThan(0);
      expect(threshold).toBeLessThan(1);
    }
  });

  it('repeats every four pixels', () => {
    expect(bayer4(5, 6)).toBe(bayer4(1, 2));
  });

  it('spreads a half-faded spark evenly: two of every four pixels in a square stay', () => {
    let kept = 0;
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const) {
      if (bayer4(x, y) < 0.5) kept++;
    }
    expect(kept).toBe(2);
  });
});

describe('spark shapes', () => {
  it('lays every shape out in one strip, each the same size', () => {
    const strip = shapeStrip();
    expect(strip.width).toBe(SHAPE_SIZE * SHAPES.length);
    expect(strip.height).toBe(SHAPE_SIZE);
    expect(strip.data).toHaveLength(strip.width * strip.height * 4);
  });

  it('draws the middle pixel of a dot, and nothing else of it', () => {
    const strip = shapeStrip();
    const frame = shapeIndex('dot');
    let drawn = 0;
    for (let y = 0; y < SHAPE_SIZE; y++) {
      for (let x = 0; x < SHAPE_SIZE; x++) {
        const alpha = strip.data[(y * strip.width + frame * SHAPE_SIZE + x) * 4 + 3];
        if (alpha) {
          drawn++;
          expect([x, y]).toEqual([2, 2]);
        }
      }
    }
    expect(drawn).toBe(1);
  });
});

describe('sparks', () => {
  it('puts a shape on whole pixels, with its middle where the picture says', () => {
    // 16 pixels a metre; middles on pixel middles.
    expect(snapAlong(1.01, 16, 0.5) * 16).toBe(16.5);
    expect(snapAlong(0.99, 16, 0.5) * 16).toBe(15.5);
    // Middles on pixel edges.
    expect(snapAlong(1.01, 16, 0) * 16).toBe(16);
  });

  it('steps through its colours and shapes over its life, ending on the last', () => {
    expect(stepOf(0, 1, 4)).toBe(0);
    expect(stepOf(0.5, 1, 4)).toBe(2);
    expect(stepOf(0.999, 1, 4)).toBe(3);
    expect(stepOf(2, 1, 4)).toBe(3);
    expect(stepOf(0.5, 1, 1)).toBe(0);
  });

  it('stays whole for most of its life, then thins out', () => {
    expect(fadeOf(0, 1)).toBe(1);
    expect(fadeOf(0.6, 1)).toBeCloseTo(1);
    expect(fadeOf(0.8, 1)).toBeCloseTo(0.5);
    expect(fadeOf(1, 1)).toBe(0);
  });

  it('moves on twos: twelve steps a second', () => {
    expect(SPARK_STEP).toBeCloseTo(1 / 12);
  });
});
