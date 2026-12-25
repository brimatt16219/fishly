import { type Season, type TimeOfDay, WEATHER, type Weather } from '@fishly/content';

/** Where this browser remembers what the bell is set to. */
export const BELL_STORE = 'fishly.bell';

/** What the sky is at one moment, as far as the bell of the almanac listens. */
export interface SkyMoment {
  time: TimeOfDay;
  weather: Weather;
  season: Season;
}

/** What the one bell can be set to: silent, an hour, a weather, any rare one, or a new season. */
export type Bell = 'none' | TimeOfDay | Weather | 'rare' | 'season';
export const BELLS: readonly Bell[] = [
  'none',
  'dawn',
  'day',
  'dusk',
  'night',
  ...WEATHER.kinds.filter(({ rare }) => !rare).map(({ id }) => id),
  'rare',
  'season',
];

const TIMES: Readonly<Record<TimeOfDay, string>> = {
  dawn: 'Dawn',
  day: 'Morning',
  dusk: 'Dusk',
  night: 'Night',
};
const isTime = (bell: Bell): bell is TimeOfDay => bell in TIMES;

export const readBell = (text: string | null): Bell =>
  BELLS.find((bell) => bell === text) ?? 'none';

export function bellWords(bell: Bell): string {
  if (bell === 'none') return 'Bell: silent';
  if (bell === 'rare') return 'Bell: rare weather';
  if (bell === 'season') return 'Bell: a new season';
  if (isTime(bell)) return `Bell: ${TIMES[bell].toLowerCase()}`;
  return `Bell: ${(WEATHER.kinds.find(({ id }) => id === bell)?.name ?? bell).toLowerCase()}`;
}

/** What the bell says as one moment gives way to the next, or nothing if it is not set to that. */
export function rung(bell: Bell, before: SkyMoment, now: SkyMoment): string | undefined {
  if (bell === 'none') return undefined;
  if (isTime(bell)) {
    return now.time === bell && before.time !== bell ? `${TIMES[bell]} has come.` : undefined;
  }
  if (bell === 'season') {
    const name = WEATHER.seasons.find(({ id }) => id === now.season)?.name;
    return before.season !== now.season ? `${name} has come.` : undefined;
  }
  if (before.weather === now.weather) return undefined;
  const kind = WEATHER.kinds.find(({ id }) => id === now.weather);
  const isIt = bell === 'rare' ? kind?.rare !== undefined : now.weather === bell;
  return isIt && kind ? `${kind.name} has come.` : undefined;
}
