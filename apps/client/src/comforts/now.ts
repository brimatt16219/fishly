import {
  AREAS,
  FISH,
  type FishSpecies,
  pageOf,
  RARITIES,
  RODS,
  type Rod,
  type Season,
  SHOPS,
  type TimeOfDay,
  WEATHER,
  type Weather,
} from '@fishly/content';
import type { BookEntry } from '@fishly/shared';

/**
 * What the window "What now?" says (task 5.106), worked out from what the
 * player has been told already and from nothing else: their book, their purse
 * and their chart. A fish that is still dark in the book is counted and never
 * named, and a liking that the book does not show yet is not hinted at.
 */

export interface Moment {
  time: TimeOfDay;
  weather: Weather;
  season: Season;
}

export interface Biting {
  species: FishSpecies;
  entry: BookEntry;
  /** What it would rather have, where this is not its moment. */
  waits: string[];
}

export interface BitingNow {
  /** Everything the book tells of them holds now. */
  now: Biting[];
  /** Something of it does not. */
  later: Biting[];
  /** Caught, and the book does not tell their hours yet. */
  untold: number;
  /** Still dark on this page. */
  dark: number;
}

const rarityOrder = ({ rarity }: FishSpecies): number =>
  RARITIES.findIndex(({ id }) => id === rarity);

/** What a caught fish of an area does at a moment, as far as its page in the book tells. */
export function bitingNow(
  records: readonly BookEntry[],
  area: string,
  { time, weather, season }: Moment,
): BitingNow {
  const out: BitingNow = { now: [], later: [], untold: 0, dark: 0 };
  const later = FISH.filter((one) => one.area === area && one.later);
  for (const species of [...pageOf(FISH, area), ...later]) {
    const entry = records.find(({ fishId }) => fishId === species.id);
    if (!entry) {
      out.dark++;
      continue;
    }
    const { prefers = {} } = entry;
    // Those that come for a bell, a fruit or a pour have no hour to speak of.
    if (!prefers.time || prefers.only || prefers.under || prefers.poured) {
      out.untold++;
      continue;
    }
    const wants = <T>(told: readonly T[] | undefined, is: T): boolean =>
      told !== undefined && told.length > 0 && !told.includes(is);
    const waits = [
      ...(wants(prefers.time, time) ? [either(prefers.time)] : []),
      ...(wants(prefers.weather, weather)
        ? [either((prefers.weather ?? []).map((id) => nameIn(WEATHER.kinds, id)))]
        : []),
      ...(wants(prefers.season, season)
        ? [either((prefers.season ?? []).map((id) => nameIn(WEATHER.seasons, id)))]
        : []),
    ];
    out[waits.length > 0 ? 'later' : 'now'].push({ species, entry, waits });
  }
  for (const list of [out.now, out.later]) {
    list.sort((a, b) => rarityOrder(b.species) - rarityOrder(a.species));
  }
  return out;
}

const nameIn = (named: readonly { id: string; name: string }[], id: string): string =>
  named.find((one) => one.id === id)?.name.toLowerCase() ?? id;

export const either = (words: readonly string[]): string =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`;

export interface NextRod {
  rod: Rod;
  /** Levels and coins still missing: nought where there are enough. */
  levels: number;
  coins: number;
}

/** What lies behind a door that is shut most of the time is no advice for the next rod. */
const SHUT_AWAY = SHOPS.rodShops.flatMap(({ behind, rods }) => (behind ? (rods ?? []) : []));

/** The rod in a shop that is nearest to being the player's: better than all of theirs, and first by level. */
export function nextRod(
  owned: readonly string[],
  level: number,
  coins: number,
): NextRod | undefined {
  const best = Math.max(0, ...RODS.filter(({ id }) => owned.includes(id)).map((rod) => rod.price));
  const [rod] = RODS.filter(
    ({ id, soldIn, price }) =>
      soldIn !== null && price > best && !owned.includes(id) && !SHUT_AWAY.includes(id),
  ).sort((a, b) => a.level - b.level || a.price - b.price);
  return (
    rod && {
      rod,
      levels: Math.max(0, rod.level - level),
      coins: Math.max(0, rod.price - coins),
    }
  );
}

/** The page of the book that wants the fewest fish more, among those begun. */
export function nextPage(
  records: readonly BookEntry[],
): { name: string; caught: number; of: number } | undefined {
  const pages = AREAS.map(({ id, name }) => {
    const fish = pageOf(FISH, id);
    const caught = fish.filter((one) => records.some(({ fishId }) => fishId === one.id)).length;
    return { name, caught, of: fish.length };
  }).filter(({ caught, of }) => caught > 0 && caught < of);
  return pages.sort((a, b) => a.of - a.caught - (b.of - b.caught))[0];
}

const WINDS = [
  'south',
  'south-east',
  'east',
  'north-east',
  'north',
  'north-west',
  'west',
  'south-west',
] as const;

/** The way from one spot to another, as a wind: the chart has north at the top, towards -z. */
export function windTo(from: { x: number; z: number }, to: { x: number; z: number }): string {
  const turn = Math.atan2(to.x - from.x, to.z - from.z) / (Math.PI / 4);
  return WINDS[(Math.round(turn) + 8) % 8] ?? 'north';
}

/** The nearest place that is not on the player's chart yet. */
export function nextPlace<P extends { id: string; x: number; z: number; radius: number }>(
  places: readonly P[],
  visited: readonly string[],
  from: { x: number; z: number },
): { place: P; away: number; wind: string } | undefined {
  const [first] = places
    .filter(({ id }) => !visited.includes(id))
    .map((place) => ({
      place,
      away: Math.max(0, Math.hypot(place.x - from.x, place.z - from.z) - place.radius),
      wind: windTo(from, place),
    }))
    .sort((a, b) => a.away - b.away);
  return first;
}
