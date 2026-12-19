import { describe, expect, it } from 'vitest';
import { chooseInterfacePixel, chooseInternalSize, chooseScale, PAD } from './resolution';

describe('chooseScale', () => {
  it('gives 360 game pixels of height on common desktop screens', () => {
    expect(chooseScale(1920, 1080)).toBe(3);
    expect(chooseScale(2560, 1440)).toBe(4);
    expect(chooseScale(3840, 2160)).toBe(6);
    expect(chooseScale(1280, 720)).toBe(2);
  });

  it('gives a narrower picture on a phone held upright', () => {
    expect(chooseScale(1170, 2532)).toBe(5);
    expect(chooseScale(1080, 2400)).toBe(4);
  });

  it('keeps the short side between 220 and 400 game pixels when it can', () => {
    for (const [w, h] of [
      [1920, 1080],
      [1366, 768],
      [1600, 900],
      [800, 450],
      [390, 844],
      [1170, 2532],
      [1440, 3120],
      [768, 1024],
    ] as const) {
      const short = Math.min(w, h) / chooseScale(w, h);
      expect(short).toBeGreaterThanOrEqual(220);
      expect(short).toBeLessThanOrEqual(400);
    }
  });

  it('never returns less than 1', () => {
    expect(chooseScale(100, 100)).toBe(1);
  });
});

describe('chooseInternalSize', () => {
  it('covers the whole screen and adds padding', () => {
    const size = chooseInternalSize(1920, 1080);
    expect(size).toEqual({ scale: 3, width: 640 + PAD * 2, height: 360 + PAD * 2 });
    const odd = chooseInternalSize(1001, 701);
    expect((odd.width - PAD * 2) * odd.scale).toBeGreaterThanOrEqual(1001);
    expect((odd.height - PAD * 2) * odd.scale).toBeGreaterThanOrEqual(701);
  });
});

describe('chooseInterfacePixel', () => {
  it('is three screen pixels on a plain screen', () => {
    expect(chooseInterfacePixel(1)).toBe(3);
  });

  it('stays about three points across on sharper screens', () => {
    for (const ratio of [1.25, 1.5, 2, 2.625, 2.75, 3, 3.5]) {
      const pixel = chooseInterfacePixel(ratio);
      expect(Number.isInteger(pixel)).toBe(true);
      expect(pixel / ratio).toBeGreaterThan(2.6);
      expect(pixel / ratio).toBeLessThan(3.4);
    }
  });

  it('never goes below one screen pixel', () => {
    expect(chooseInterfacePixel(0.1)).toBe(1);
    expect(chooseInterfacePixel(0)).toBe(3);
  });
});
