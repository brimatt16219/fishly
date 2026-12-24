import type { FishSpecies, Season, TimeOfDay, Weather } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { DAY_PARTS, hoursIn } from './time.ts';
import { DAWN_HOUR, DUSK_HOUR, type HalfDay, weatherShares } from './weather.ts';

/**
 * What a fish likes: hours, weathers and seasons. Outside of one it bites less, never not
 * at all. A liking that is `even` takes nothing away over the days: what the fish gives up
 * outside of it, it has back within it, so that a whole day brings as many as if it had none.
 *
 * Server only: likings are of the secret half of the game data.
 */

/** The likings that can be missed. A bait only ever helps. */
export const LIKINGS = ['time', 'weather', 'season'] as const;
export type Liking = (typeof LIKINGS)[number];

/** When it is, in the real sky and in one that a place lends its water. */
export interface Skies {
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  borrowed?: { time?: TimeOfDay; weather?: Weather; season?: Season };
  /** The weather is taken as clear and is not the real one, as in a trap: an even liking for one does not count. */
  skyless?: true;
}

/** How much of a day each half of it is. */
const LONG: Readonly<Record<HalfDay, number>> = {
  day: (DUSK_HOUR - DAWN_HOUR) / 24,
  night: 1 - (DUSK_HOUR - DAWN_HOUR) / 24,
};

/** For how much of all time one of these is there, from 0 to 1. */
function often(content: Content, liking: Liking, wish: readonly string[]): number {
  if (liking === 'season') {
    const { seasons } = content.weather;
    return seasons.filter(({ id }) => wish.includes(id)).length / seasons.length;
  }
  if (liking === 'time') {
    const hours = DAY_PARTS.filter(({ id }) => wish.includes(id)).map(({ id }) => hoursIn(id));
    return hours.reduce((sum, each) => sum + each, 0) / 24;
  }
  const shares = weatherShares(content);
  return (['day', 'night'] as const).reduce(
    (sum, half) =>
      sum +
      LONG[half] *
        [...shares[half]].reduce((all, [id, share]) => all + (wish.includes(id) ? share : 0), 0),
    0,
  );
}

const means = new WeakMap<Content, Map<string, number>>();

/** What a fish keeps of its part over all time with one liking: what an even one is made up by. */
function meanOf(content: Content, liking: Liking, wish: readonly string[]): number {
  const known = means.get(content) ?? new Map<string, number>();
  means.set(content, known);
  const key = [liking, ...wish].join();
  const found = known.get(key);
  if (found !== undefined) return found;
  const there = often(content, liking, wish);
  const mean = there + (1 - there) * offOf(content, liking, true);
  known.set(key, mean);
  return mean;
}

const offOf = ({ odds }: Content, liking: Liking, isEven: boolean): number =>
  liking === 'season' ? odds.offSeason : isEven ? odds.offEven : odds.offPreference;

/**
 * How well a moment suits a fish: 1 in all it likes, a fraction for each liking it misses,
 * and over 1 in an even one, by as much as it has to make up for. `outOfHours` is gear that
 * makes fish mind less. Of the `uneven` ones alone, it is what the fish would do if its
 * even likings were none.
 */
export function likesNow(
  content: Content,
  { id }: Pick<FishSpecies, 'id'>,
  { time, weather, season, borrowed = {}, skyless }: Skies,
  outOfHours = 1,
  of: 'all' | 'uneven' = 'all',
): number {
  const secret = content.secrets[id];
  if (!secret) throw new Error(`Fish ${id} has no secret half`);
  const { prefers, even = [] } = secret;
  const now = { time, weather, season };
  let part = 1;
  for (const liking of LIKINGS) {
    const wish: readonly string[] | undefined = prefers[liking];
    if (!wish) continue;
    const isEven = even.includes(liking);
    if (isEven && (of === 'uneven' || (skyless && liking === 'weather'))) continue;
    if (!wish.includes(now[liking])) {
      const off = Math.min(1, offOf(content, liking, isEven) * outOfHours);
      const lent = borrowed[liking];
      // Whole under the sky it wishes for, less under a borrowed one, and a fraction under any other.
      part *=
        lent !== undefined && wish.includes(lent) ? Math.max(content.odds.borrowed, off) : off;
    }
    if (isEven) part /= meanOf(content, liking, wish);
  }
  return part;
}

/** The least that the plain Common fish keep of their part, however many others come for their hour. */
const LEAST_LEFT = 0.25;

/**
 * Lets the Common fish that mind no hour make room for those whose even liking is met, and
 * fill in for those whose is not, in place. So every other fish of the water bites exactly as
 * often at every hour as if no liking were even, and one that has such a liking as often over
 * the days. `without` holds the parts as they would be then.
 */
export function makeRoom(
  { secrets }: Content,
  local: readonly FishSpecies[],
  parts: number[],
  without: readonly number[],
): void {
  const isPlain = ({ id, rarity }: FishSpecies): boolean =>
    rarity === 'common' && !secrets[id]?.even?.length;
  const over = parts.reduce((sum, part, i) => sum + part - (without[i] ?? 0), 0);
  const room = parts.reduce((sum, part, i) => {
    const species = local[i];
    return species && isPlain(species) ? sum + part : sum;
  }, 0);
  if (over === 0 || room === 0) return;
  const kept = Math.max(LEAST_LEFT, 1 - over / room);
  local.forEach((species, i) => {
    if (isPlain(species)) parts[i] = (parts[i] ?? 0) * kept;
  });
}
