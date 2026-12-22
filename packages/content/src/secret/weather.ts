import type { WeatherOdds } from '../types.ts';

/**
 * How often each weather comes. Rolled at every dawn and every dusk, about
 * five times in an hour of play. Server only: the notice board forecasts the
 * ordinary weather and never a rare one, so a browser must not have these.
 *
 * Together the rare ones come at about one change in twelve, which is once in
 * two to three hours.
 */
export const WEATHER_ODDS: WeatherOdds = {
  // Shares of each other. No weather but clear comes twice running.
  ordinary: { clear: 34, rain: 20, fog: 17, wind: 18, storm: 11 },
  // Each takes the place of the ordinary weather that was due.
  rare: {
    rainbow: { chance: 0.15, half: 'day', after: ['rain', 'storm'] },
    eclipse: { chance: 0.035, half: 'day' },
    stars: { chance: 0.045, half: 'night' },
    aurora: { chance: 0.045, half: 'night' },
  },
};
