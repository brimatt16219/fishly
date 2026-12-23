import type { IslesRules } from './types.ts';

/**
 * What the small places do by the clock. All of it follows from the hour of
 * the day, so the room and every page have it alike and nothing is sent.
 */
export const ISLES: IslesRules = {
  // Kettle Rock: it whistles, and then boils for forty seconds, at every third hour of the day.
  kettle: { every: 3, whistles: 12 / 60, boils: 40 / 60 },
  turns: [{ area: 'near-isles', habitat: 'kettle', becomes: 'rolling-boil', while: 'boil' }],
};
