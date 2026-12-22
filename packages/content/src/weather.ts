import type { WeatherRules } from './types.ts';

/**
 * What each weather does, and how long a season lasts. Public: the notice
 * board tells players all of it. How often each weather comes, and which
 * coats it brings, are the server's (`secret/weather.ts`, `secret/rules.ts`).
 *
 * Every weather has one plain effect. The rare ones also raise luck, inside
 * the limit of 2 times that weather, offerings and events share.
 */
export const WEATHER: WeatherRules = {
  kinds: [
    { id: 'clear', name: 'Clear', note: 'Fish fight a little calmer.', effects: { calm: 8 } },
    { id: 'rain', name: 'Rain', note: 'Bites come sooner.', effects: { lure: 10 } },
    { id: 'fog', name: 'Fog', note: 'Coats turn up more often.', effects: { coats: 1.25 } },
    { id: 'wind', name: 'Wind', note: 'Giants are twice as likely.', effects: { giants: 2 } },
    {
      id: 'storm',
      name: 'Storm',
      note: 'Rare fish bite more, and all fight harder.',
      effects: { luck: 1.25, calm: -16 },
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      note: 'Good luck, and Shiny fish are twice as likely.',
      rare: 'The light is breaking into rainbows.',
      effects: { luck: 1.5, shiny: 2 },
    },
    {
      id: 'eclipse',
      name: 'Eclipse',
      note: 'Good luck, and Solar fish rise.',
      rare: 'A dark sun has risen.',
      effects: { luck: 1.5 },
    },
    {
      id: 'stars',
      name: 'Falling stars',
      note: 'Good luck, and Stardust fish rise.',
      rare: 'Stars are falling into the sea.',
      effects: { luck: 1.5 },
    },
    {
      id: 'aurora',
      name: 'Northern lights',
      note: 'Good luck, and Aurora fish rise.',
      rare: 'The northern lights are over the water.',
      effects: { luck: 1.5 },
    },
  ],
  // Three coming changes are pinned to the notice board. A rare weather is never among them.
  forecast: 3,
  seasons: [
    { id: 'spring', name: 'Spring' },
    { id: 'summer', name: 'Summer' },
    { id: 'autumn', name: 'Autumn' },
    { id: 'winter', name: 'Winter' },
  ],
  // 9 hours and 40 minutes. The odd minutes matter: at exactly 9 hours, a player
  // who comes at the same time every day would never meet one of the four. This
  // length shows them all four in 5 days or fewer. A test checks.
  seasonSeconds: 34_800,
};
