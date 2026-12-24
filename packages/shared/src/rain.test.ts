import { ISLES, SEA, SWELTER, SWELTER_RAIN } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { placeSky } from './chart.ts';
import { waterNow } from './isles.ts';
import { rainAt } from './rain.ts';

const place = SEA.places.find(({ id }) => id === SWELTER.place);
if (!place) throw new Error('No Swelter');

/** How often it begins in a day. */
const beginsIn = (weather?: 'storm'): number =>
  Array.from({ length: 2400 }, (_, i) => i + 1).filter(
    (i) =>
      rainAt(SWELTER_RAIN, i / 100, weather).state === 'falls' &&
      rainAt(SWELTER_RAIN, (i - 1) / 100, weather).state !== 'falls',
  ).length;

describe('rain by the clock', () => {
  it('falls four times a day for an hour and a half, is told of before, and dries after', () => {
    expect(rainAt(SWELTER_RAIN, 2).state).toBe('dry');
    expect(rainAt(SWELTER_RAIN, 2.9).state).toBe('comes');
    expect(rainAt(SWELTER_RAIN, 3).state).toBe('falls');
    expect(rainAt(SWELTER_RAIN, 4.4).state).toBe('falls');
    expect(rainAt(SWELTER_RAIN, 4.6).state).toBe('dries');
    expect(rainAt(SWELTER_RAIN, 5.6).state).toBe('dry');
    expect(beginsIn()).toBe(4);
  });

  it('says how long it is until the next, also over midnight', () => {
    expect(rainAt(SWELTER_RAIN, 23).next).toBeCloseTo(4);
    expect(rainAt(SWELTER_RAIN, 1).next).toBeCloseTo(2);
    expect(rainAt(SWELTER_RAIN, 10).left).toBeCloseTo(0.5);
    expect(rainAt(SWELTER_RAIN, 10).next).toBe(0);
  });

  it('has the water come up and go down again without a jump, in whatever weather', () => {
    for (const weather of ['clear', 'rain', 'storm'] as const) {
      let last = rainAt(SWELTER_RAIN, 0, weather).level;
      for (let i = 1; i <= 24 * 120; i++) {
        const { level } = rainAt(SWELTER_RAIN, i / 120, weather);
        expect(level).toBeGreaterThanOrEqual(0);
        expect(level).toBeLessThanOrEqual(1);
        expect(Math.abs(level - last), `${weather} ${i / 120}`).toBeLessThan(0.05);
        last = level;
      }
    }
  });

  it('comes three times as often in a storm, and the river then never goes down', () => {
    expect(beginsIn('storm')).toBe(12);
    for (let hour = 0; hour < 24; hour += 0.01) {
      expect(rainAt(SWELTER_RAIN, hour, 'storm').level).toBeGreaterThanOrEqual(SWELTER_RAIN.risen);
    }
  });

  it('makes another water of the river while it stands high, and of no other', () => {
    const river = { area: 'swelter', habitat: 'steeped-river' } as const;
    expect(waterNow(ISLES, river, 2, 'clear')).toBe(river);
    expect(waterNow(ISLES, river, 3.5, 'clear').habitat).toBe('risen-river');
    // It stays up a while after the rain.
    expect(waterNow(ISLES, river, 4.8, 'clear').habitat).toBe('risen-river');
    expect(waterNow(ISLES, river, 5.4, 'clear')).toBe(river);
    const pads = { area: 'swelter', habitat: 'pad-shade' } as const;
    expect(waterNow(ISLES, pads, 3.5, 'clear')).toBe(pads);
  });

  it('is lent to its own place alone, and leaves a storm as it is', () => {
    const at = (x: number, hour: number, weather: 'clear' | 'storm') =>
      placeSky(SEA, place.x + x, place.z, { hour, weather }).weather;
    expect(at(0, 3.5, 'clear')).toBe('rain');
    expect(at(0, 2, 'clear')).toBeUndefined();
    expect(at(0, 3.5, 'storm')).toBeUndefined();
    expect(at(-200, 3.5, 'clear')).toBeUndefined();
  });
});
