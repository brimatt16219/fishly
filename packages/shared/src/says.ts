import {
  type FishSpecies,
  type NumberOf,
  pageOf,
  type Rarity,
  type Say,
  type Season,
  type Sent,
  type SomeFish,
  type TimeOfDay,
  type Weather,
  type When,
} from '@fishly/content';
import type { CrewRanks } from './crews.ts';
import type { FishVariant } from './variants.ts';

/**
 * What people notice. A line has a condition, and of those that hold the most
 * particular one is said that has not been said already. The page picks, by
 * what it has been told anyway: nothing of value hangs on a line, and none may
 * give away what the server keeps to itself.
 */

/** A fish, as far as anybody could see. */
export type SeenFish = { fishId: string } & FishVariant;

/** All that people can notice about a player and the hour, as their page knows it. */
export interface Noticed {
  time: TimeOfDay;
  weather: Weather;
  season: Season;
  rod?: string | undefined;
  bobber?: string | undefined;
  holding?: SeenFish | undefined;
  bag: readonly SeenFish[];
  /** Everything owned, by id: rods, boats, bobbers and charms. */
  owns: readonly string[];
  /** The kinds in their book, by fish id. */
  caught: readonly string[];
  /** Quests finished, and how many of the game's days ago; and those under way. */
  done: ReadonlyMap<string, number>;
  doing: readonly string[];
  /** Islands landed on and hidden places found. */
  been: readonly string[];
  numbers: Readonly<Record<NumberOf, number>>;
  /** The title they wear, the boat of theirs in the water, and what they go by. */
  title?: string | null | undefined;
  boat?: string | undefined;
  name?: string | undefined;
  /** The hunts near here, and those only just over, by id. */
  huntsHere: readonly string[];
  huntsOver: readonly string[];
  /** Whether a letter waits, and what came with the last one opened, if any was. */
  letterWaits: boolean;
  sent?: Sent | undefined;
  /** Their rank with each crew of Lashings. */
  crews?: CrewRanks;
  friend: boolean;
  /** Where each fish that travels is today and will be tomorrow, by its species (`travellers.ts`). */
  abroad?: Readonly<Record<string, { where: string; next: string }>>;
}

/** What is between one person and a player: days since they last talked, or nothing if they never have. */
export interface Known {
  days?: number | undefined;
}

/** Real days without a word that count as long. */
export const LONG_DAYS = 7;

export interface FishFacts {
  fish: readonly FishSpecies[];
  rarities: readonly Rarity[];
}

/** Whether a fish is what somebody means. */
export function isSuchFish(wants: SomeFish, fish: SeenFish, facts: FishFacts): boolean {
  if (wants.fish !== undefined && wants.fish !== fish.fishId) return false;
  if (wants.coat !== undefined && wants.coat !== fish.coat) return false;
  switch (wants.special) {
    case 'shiny':
      if (!fish.shiny) return false;
      break;
    case 'blessed':
      if (!fish.blessed) return false;
      break;
    case 'coat':
      if (!fish.coat) return false;
      break;
    case 'any':
      if (!fish.shiny && !fish.blessed && !fish.coat) return false;
      break;
  }
  if (wants.rarity === undefined && wants.area === undefined) return true;
  const species = facts.fish.find(({ id }) => id === fish.fishId);
  if (wants.area !== undefined && species?.area !== wants.area) return false;
  if (wants.rarity === undefined) return true;
  const rank = (id: string | undefined): number => facts.rarities.findIndex((one) => one.id === id);
  return rank(species?.rarity) >= rank(wants.rarity);
}

const listOf = (ids: string | readonly string[]): readonly string[] =>
  typeof ids === 'string' ? [ids] : ids;

/** Whether everything a line waits for is so. */
export function isTime(when: When, now: Noticed, known: Known, facts: FishFacts): boolean {
  if (when.time && !when.time.includes(now.time)) return false;
  if (when.weather && !when.weather.includes(now.weather)) return false;
  if (when.season && !when.season.includes(now.season)) return false;
  if (when.rod !== undefined && when.rod !== now.rod) return false;
  if (when.bobber !== undefined && when.bobber !== now.bobber) return false;
  const { holding, carrying } = when;
  if (holding && !(now.holding && isSuchFish(holding, now.holding, facts))) return false;
  if (carrying && !now.bag.some((fish) => isSuchFish(carrying, fish, facts))) return false;
  if (when.owns !== undefined && !now.owns.includes(when.owns)) return false;
  if (when.page) {
    const { area, share } = when.page;
    const page = pageOf(facts.fish, area);
    const have = page.filter(({ id }) => now.caught.includes(id)).length;
    if (page.length === 0 || have < page.length * share) return false;
  }
  if (when.done !== undefined) {
    const ago = listOf(when.done).map((id) => now.done.get(id));
    if (ago.some((days) => days === undefined)) return false;
    const last = Math.min(...ago.map((days) => days ?? 0));
    if (when.days !== undefined && last < when.days) return false;
  }
  if (when.doing !== undefined && !now.doing.includes(when.doing)) return false;
  if (when.been !== undefined && !now.been.includes(when.been)) return false;
  if (when.number) {
    const { of, least, most = Number.POSITIVE_INFINITY } = when.number;
    const count = now.numbers[of];
    if (count < least || count > most) return false;
  }
  if (when.title !== undefined) {
    if (!now.title || (when.title !== 'any' && when.title !== now.title)) return false;
  }
  if (when.boat !== undefined && when.boat !== now.boat) return false;
  if (when.name) {
    const letters = [...(now.name ?? '')].length;
    const { least, most = Number.POSITIVE_INFINITY } = when.name;
    if (letters === 0 || letters < least || letters > most) return false;
  }
  if (when.hunt) {
    const near = when.hunt === 'here' ? now.huntsHere : now.huntsOver;
    if (when.which === undefined ? near.length === 0 : !near.includes(when.which)) return false;
  }
  if (when.post !== undefined && now.letterWaits !== (when.post === 'waits')) return false;
  if (when.sent !== undefined && when.sent !== now.sent) return false;
  if (when.rank && (now.crews?.[when.rank.crew] ?? 0) < when.rank.least) return false;
  if (when.traveller !== undefined && !now.abroad?.[when.traveller]) return false;
  if (when.met === 'first' && known.days !== undefined) return false;
  if (when.met === 'long' && (known.days ?? 0) < LONG_DAYS) return false;
  return !when.friend || now.friend;
}

/**
 * How particular each thing noticed is. A fish held up under somebody's nose
 * beats a quest once done, which beats the weather, which beats the hour.
 */
const TELLING: Readonly<Record<keyof When, number>> = {
  met: 40,
  holding: 32,
  hunt: 28,
  which: 2,
  friend: 14,
  rank: 11,
  days: 1,
  carrying: 13,
  doing: 12,
  done: 10,
  number: 9,
  title: 12,
  boat: 10,
  name: 8,
  page: 9,
  rod: 9,
  bobber: 9,
  owns: 8,
  sent: 11,
  post: 8,
  been: 7,
  traveller: 7,
  weather: 6,
  season: 4,
  time: 3,
};
/** Skies one may wait days for. */
const RARE: readonly Weather[] = ['rainbow', 'eclipse', 'stars', 'aurora'];

/** How particular a condition is: the more it asks for, and the seldomer that is, the more. */
export function particular(when: When): number {
  // Of two ranks with one crew the higher is the news.
  let sum = when.rank?.least ?? 0;
  // One title by its name beats any title at all.
  if (when.title !== undefined && when.title !== 'any') sum += 4;
  for (const key of Object.keys(when) as (keyof When)[]) {
    if (when[key] !== undefined) sum += TELLING[key];
  }
  if (when.weather?.every((one) => RARE.includes(one))) sum += 12;
  return sum;
}

/** Which part of a say is wanted: the bubble, or the first line of the talk. */
export type Spoken = 'greet' | 'line';

/**
 * What somebody says now, if anything they noticed is worth a word: the most
 * particular line that holds and was not `said` yet. Once all of them have
 * been, they begin again, but never with the very last one.
 */
export function whatToSay(
  says: readonly Say[],
  part: Spoken,
  now: Noticed,
  known: Known,
  facts: FishFacts,
  said: readonly Say[] = [],
): Say | undefined {
  const fit = says
    .filter((say) => say[part] !== undefined && isTime(say.when, now, known, facts))
    .sort((a, b) => particular(b.when) - particular(a.when));
  return fit.find((say) => !said.includes(say)) ?? fit.find((say) => say !== said.at(-1));
}

/** The words of a line, with the player's own number where it has a place for one, and where a traveller is. */
export function inWords(
  words: string,
  when: When,
  { numbers, abroad, name }: Pick<Noticed, 'numbers' | 'abroad' | 'name'>,
): string {
  // Such a line has the name alone, so that nothing in a name is taken for a place to fill.
  if (when.name) return words.replaceAll('{name}', () => name ?? '');
  const on = when.traveller === undefined ? undefined : abroad?.[when.traveller];
  if (on) return words.replaceAll('{where}', on.where).replaceAll('{next}', on.next);
  if (!when.number) return words;
  return words.replaceAll('{n}', numbers[when.number.of].toLocaleString('en-GB'));
}
