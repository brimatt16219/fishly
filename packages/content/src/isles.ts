import { SNUFFED_LIGHT } from './places/snuffedLight.ts';
import { SWELTER_RAIN } from './swelterRain.ts';
import type { IslesRules } from './types.ts';

/**
 * What the small places do by the clock. All of it follows from the hour of
 * the day, so the room and every page have it alike and nothing is sent.
 */
export const ISLES: IslesRules = {
  // Kettle Rock: it whistles, and then boils for forty seconds, at every third hour of the day.
  kettle: { every: 3, whistles: 12 / 60, boils: 40 / 60 },
  // The Snuffed Light: four minutes to a round, and half a minute over any one spot.
  beam: {
    place: SNUFFED_LIGHT.sea.id,
    from: 18,
    to: 5,
    round: 4,
    half: 22,
    near: 3,
    far: 26,
    wait: 0.6,
    lamp: {
      area: 'lanternquay',
      x: SNUFFED_LIGHT.sea.x + 0.6,
      z: SNUFFED_LIGHT.sea.z + 3.2,
      reach: 2,
    },
    quest: 'a-can-of-oil',
    step: 1,
  },
  // The Open Palm closes with the dusk and opens with the dawn, a minute for either.
  hand: { closes: 18, opens: 5, takes: 1 },
  // The Upbeat: it hums for the last hour before the song of the Choir changes (`song` in `choir.ts`).
  hum: { place: 'the-upbeat', every: 4, from: 3 },
  turns: [
    { area: 'midway-isles', habitat: 'dry-middle', becomes: 'humming-middle', while: 'hums' },
    { area: 'near-isles', habitat: 'kettle', becomes: 'rolling-boil', while: 'boil' },
    { area: 'near-isles', habitat: 'hollow', becomes: 'closed-hand', while: 'closed' },
    { area: 'swelter', habitat: 'steeped-river', becomes: 'risen-river', while: SWELTER_RAIN },
  ],
};
