import { SEASONS, WEATHER, WEATHERS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { blendLooks, SEASON_LOOKS, WEATHER_LOOKS } from './looks';

describe('how the weather looks', () => {
  it('gives every weather and season a look, with every share between 0 and 1', () => {
    for (const { id } of WEATHER.kinds) {
      const look = WEATHER_LOOKS[id];
      for (const key of [
        'cover',
        'fog',
        'wind',
        'rain',
        'lanterns',
        'rainbow',
        'eclipse',
        'aurora',
      ] as const) {
        expect(look[key], `${id} ${key}`).toBeGreaterThanOrEqual(0);
        expect(look[key], `${id} ${key}`).toBeLessThanOrEqual(1);
      }
      // Dark weathers are gloomy, never too dark to see a bobber by.
      expect(look.light + look.ambient, id).toBeGreaterThan(1.1);
    }
    for (const { id } of WEATHER.seasons) expect(SEASON_LOOKS[id].drift.count).toBeGreaterThan(0);
  });

  it('looks different in every weather', () => {
    const seen = WEATHERS.map((weather) => JSON.stringify(WEATHER_LOOKS[weather]));
    expect(new Set(seen).size).toBe(WEATHERS.length);
  });

  it('keeps the season a light touch: a tint nobody would call a recolouring', () => {
    for (const season of SEASONS) {
      for (const channel of SEASON_LOOKS[season].tint)
        expect(Math.abs(channel - 1)).toBeLessThan(0.08);
    }
  });

  it('turns from one weather to the next by degrees, ending exactly on it', () => {
    const { clear, storm } = WEATHER_LOOKS;
    expect(blendLooks(clear, storm, 0)).toEqual(clear);
    expect(blendLooks(clear, storm, 1)).toEqual(storm);
    expect(blendLooks(clear, storm, 7)).toEqual(storm);
    const half = blendLooks(clear, storm, 0.5);
    expect(half.rain).toBeCloseTo(0.5);
    expect(half.tint[0]).toBeCloseTo((clear.tint[0] + storm.tint[0]) / 2);
  });
});
