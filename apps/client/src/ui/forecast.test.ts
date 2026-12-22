import { SEASONS, WEATHER, WEATHERS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { forecastLines, inTime, type SkyNews } from './forecast';
import { seasonIcon, weatherIcon } from './weatherIcons';

const news = (changes: Partial<SkyNews> = {}): SkyNews => ({
  hour: 12,
  weather: 'rain',
  forecast: ['clear', 'storm', 'fog'],
  season: 'winter',
  seasonMinutes: 125,
  ...changes,
});
const titles = (changes?: Partial<SkyNews>) =>
  forecastLines(news(changes), WEATHER).map((line) => line.title);

describe('the forecast on the notice board', () => {
  it('says the weather now, what each dawn and dusk brings, and the season', () => {
    // A game hour is a real minute: from noon it is 6 to dusk, then 11 to dawn, then 13 to dusk.
    expect(titles()).toEqual([
      'Now: Rain',
      'Dusk, in 6 min: Clear',
      'Dawn, in 17 min: Storm',
      'Dusk, in 30 min: Fog',
      'Season: Winter',
    ]);
    expect(forecastLines(news(), WEATHER).at(-1)?.note).toContain('Spring comes in 2 h 5 min.');
  });

  it('counts to dawn by night, on either side of midnight', () => {
    expect(titles({ hour: 23 })[1]).toBe('Dawn, in 6 min: Clear');
    expect(titles({ hour: 3 })[1]).toBe('Dawn, in 2 min: Clear');
    // At the very turn, the change just made is not still to come.
    expect(titles({ hour: 18 })[1]).toBe('Dawn, in 11 min: Clear');
  });

  it('says times plainly, and never that something comes in no time', () => {
    expect(inTime(0.2)).toBe('in 1 min');
    expect(inTime(59.7)).toBe('in 1 h');
    expect(inTime(200)).toBe('in 3 h 20 min');
  });
});

describe('the weather and season pictures', () => {
  it('are nine pixels a side, and no two are alike', () => {
    const sprites = [...WEATHERS.map(weatherIcon), ...SEASONS.map(seasonIcon)];
    for (const sprite of sprites) expect([sprite.width, sprite.height]).toEqual([9, 9]);
    expect(new Set(sprites.map((sprite) => sprite.cells.join())).size).toBe(sprites.length);
  });
});
