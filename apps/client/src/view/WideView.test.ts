import { describe, expect, it } from 'vitest';
import { chooseInternalSize, chooseScale, chooseWideScale, PAD } from '../render/resolution';
import { scaleWithin, veilAt, WIDE_MOST } from './WideView';

const SCREENS = {
  laptop: [1440, 900],
  desktop: [1920, 1080],
  large: [3840, 2160],
  phone: [1170, 2532],
  smallPhone: [750, 1334],
  android: [1080, 2340],
} as const;

describe('the wider view', () => {
  it('is a smaller whole scale that shows a third more of the world or better', () => {
    for (const [name, [width, height]] of Object.entries(SCREENS)) {
      const usual = chooseScale(width, height);
      const wide = chooseWideScale(usual, WIDE_MOST.high);
      expect(Number.isInteger(wide), name).toBe(true);
      expect(usual / wide, name).toBeGreaterThanOrEqual(4 / 3);
      const { width: across } = chooseInternalSize(width, height, wide);
      expect((across - PAD * 2) * wide).toBeGreaterThanOrEqual(width);
    }
  });

  it('is a smaller step on low, but a step, on every screen', () => {
    for (const [name, [width, height]] of Object.entries(SCREENS)) {
      const usual = chooseScale(width, height);
      const wide = chooseWideScale(usual, WIDE_MOST.low);
      expect(wide, name).toBeLessThan(usual);
      expect(wide, name).toBeGreaterThanOrEqual(chooseWideScale(usual, WIDE_MOST.medium));
    }
    expect(chooseWideScale(5, WIDE_MOST.low)).toBe(4);
  });

  it('never draws more pixels than it may', () => {
    for (let usual = 1; usual <= 12; usual++) {
      for (const most of [1, 1.8, 2.8, 4]) {
        const wide = chooseWideScale(usual, most);
        expect((usual / wide) ** 2).toBeLessThanOrEqual(most);
      }
    }
  });

  it('is not there for a screen that would be left with pixels of its own size', () => {
    expect(chooseWideScale(2, 9)).toBe(2);
    expect(chooseWideScale(1, 9)).toBe(1);
  });

  it('opens from the edge of the old picture out, and never back', () => {
    const edges = [0, 1, 2, 3, 4, 5, 6].map((step) => veilAt(0.6, step, 6));
    expect(edges[0]).toBe(0.6);
    expect(edges).toEqual([...edges].sort((a, b) => a - b));
    // Past every corner at the end, dots and all.
    expect(edges[6]).toBeGreaterThan(1.3);
  });
});

describe('how near a player may have it', () => {
  it('goes from the wide view to twice the usual one, a whole step at a time', () => {
    for (const [name, [width, height]] of Object.entries(SCREENS)) {
      const usual = chooseScale(width, height);
      const wide = chooseWideScale(usual, WIDE_MOST.medium);
      expect(scaleWithin(-9, wide, usual), name).toBe(wide);
      expect(scaleWithin(99, wide, usual), name).toBe(usual * 2);
      expect(scaleWithin(usual + 1, wide, usual), name).toBe(usual + 1);
    }
  });
});
