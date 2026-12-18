import { describe, expect, it } from 'vitest';
import {
  formatHour,
  lightDirectionAt,
  MIN_LIGHT_HEIGHT,
  SUNRISE,
  SUNSET,
  skyAt,
  wrapHour,
} from './dayCycle';

const everyFewMinutes = Array.from({ length: 24 * 20 }, (_, i) => i / 20);

describe('skyAt', () => {
  it('ends the day the way it began', () => {
    const start = skyAt(0);
    const end = skyAt(23.9999);
    expect(end.lightStrength).toBeCloseTo(start.lightStrength, 2);
    expect(end.ambientStrength).toBeCloseTo(start.ambientStrength, 2);
    expect(end.skyColor[2]).toBeCloseTo(start.skyColor[2], 2);
    expect(skyAt(24).lightStrength).toBe(skyAt(0).lightStrength);
  });

  it('has no light from the sun or moon at the moment they swap', () => {
    expect(skyAt(SUNRISE).lightStrength).toBe(0);
    expect(skyAt(SUNSET).lightStrength).toBe(0);
  });

  it('never jumps in brightness from one moment to the next', () => {
    for (const hour of everyFewMinutes) {
      const now = skyAt(hour);
      const next = skyAt(hour + 0.05);
      expect(Math.abs(next.lightStrength - now.lightStrength)).toBeLessThan(0.25);
      expect(Math.abs(next.ambientStrength - now.ambientStrength)).toBeLessThan(0.05);
      expect(Math.abs(next.mist - now.mist)).toBeLessThan(0.05);
    }
  });

  it('keeps every value in a sensible range all day', () => {
    for (const hour of everyFewMinutes) {
      const sky = skyAt(hour);
      expect(sky.lightStrength).toBeGreaterThanOrEqual(0);
      expect(sky.ambientStrength).toBeGreaterThan(0.5);
      expect(sky.mist).toBeGreaterThanOrEqual(0);
      expect(sky.mist).toBeLessThanOrEqual(1);
      expect(sky.lanterns).toBeGreaterThanOrEqual(0);
      expect(sky.lanterns).toBeLessThanOrEqual(1);
      for (const channel of [...sky.lightColor, ...sky.skyColor, ...sky.tint]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(1);
      }
    }
  });

  it('is brightest around noon and lights lanterns only when it is dark', () => {
    expect(skyAt(12).lightStrength).toBeGreaterThan(skyAt(7).lightStrength);
    expect(skyAt(12).lightStrength).toBeGreaterThan(skyAt(0).lightStrength);
    expect(skyAt(12).lanterns).toBe(0);
    expect(skyAt(0).lanterns).toBe(1);
    expect(skyAt(12).isMoon).toBe(false);
    expect(skyAt(23).isMoon).toBe(true);
  });
});

describe('lightDirectionAt', () => {
  it('always has length one and keeps flat ground in the brightest light band', () => {
    for (const hour of everyFewMinutes) {
      const [x, y, z] = lightDirectionAt(hour);
      expect(Math.hypot(x, y, z)).toBeCloseTo(1, 10);
      // Flat ground is in the top band while the light is over 30 degrees up.
      expect(y).toBeGreaterThan(0.5);
      expect(y).toBeGreaterThanOrEqual(Math.sin((MIN_LIGHT_HEIGHT * Math.PI) / 180) - 1e-9);
    }
  });

  it('moves smoothly except at the swap between sun and moon', () => {
    for (const hour of everyFewMinutes) {
      const crossesSwap =
        (hour < SUNRISE && hour + 0.05 >= SUNRISE) || (hour < SUNSET && hour + 0.05 >= SUNSET);
      if (crossesSwap) continue;
      const a = lightDirectionAt(hour);
      const b = lightDirectionAt(hour + 0.05);
      expect(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])).toBeLessThan(0.03);
    }
  });
});

describe('clock helpers', () => {
  it('wraps hours into one day', () => {
    expect(wrapHour(25)).toBe(1);
    expect(wrapHour(-1)).toBe(23);
  });

  it('writes clock times', () => {
    expect(formatHour(0)).toBe('00:00');
    expect(formatHour(14.5)).toBe('14:30');
    expect(formatHour(24.25)).toBe('00:15');
  });
});
