import {
  type BookRules,
  type First,
  type FirstCount,
  type FirstDeed,
  type FirstScene,
  type FishSpecies,
  type PennantRules,
  RARITY_IDS,
  type RarityId,
  type Season,
  type Weather,
} from '@fishly/content';
import type { BookRecord } from './book.ts';
import { type Deeds, earnProgress } from './loadout.ts';
import { LONG_KNOWN, peopleMet, type QuestRecord } from './quests.ts';

/**
 * The page of Firsts (`packages/content/src/firsts.ts`): when one counts, how the days of
 * them are kept, and how long a pennant stands. The room decides by this; the page is told
 * which ones its player has and since when, and nobody else is told anything.
 */

/** Kept as one more quest without an end: `found` has each with the day it came, as people met have. */
export const FIRSTS_RECORD = 'firsts';

/** Which ones a player has, and the day of each. `LONG_KNOWN`: from before anybody kept days. */
export const readFirsts = (record: Pick<QuestRecord, 'found'> | undefined): Map<string, number> =>
  peopleMet(record?.found ?? []);

export const writeFirsts = (has: ReadonlyMap<string, number>): QuestRecord => ({
  quest: FIRSTS_RECORD,
  step: 0,
  count: has.size,
  found: [...has].map(([id, day]) => `${id}:${day}`),
  done: false,
});

/** What a save tells: it can be asked at any time, and what is so stays so. */
export interface FirstsKept {
  deeds: Deeds;
  book: readonly BookRecord[];
  visited: readonly string[];
  people: ReadonlySet<string>;
  counts: Readonly<Record<FirstCount, number>>;
}

/** How things are about a player at this moment, out of doors. */
export interface FirstsNow {
  weather: Weather;
  season: Season;
  hour: number;
  place?: string | undefined;
  /** The district of a big island: an old place that has grown together with others. */
  district?: string | undefined;
  /** The boat they are aboard, and whether it is their own and they steer it. */
  boat?: string | undefined;
  own?: boolean;
  helm?: boolean;
  /** The emote they are at, by its id. */
  pose?: string | undefined;
  /** How many others are about. */
  others: number;
  /** Seconds since they last took a step. */
  still: number;
}

/** A fish as it was landed, and what with. */
export interface FirstsLanded {
  rarity: RarityId;
  grams: number;
  clean: boolean;
  lava: boolean;
  shoal: boolean;
  second: boolean;
  weather: Weather;
  boat?: string | undefined;
  rod?: string | undefined;
  bait?: string | undefined;
  bobber?: string | undefined;
  /** The kinds of the animals along. */
  pets: readonly string[];
  /** How many of this species in a row, with this one. */
  inARow: number;
}

/** Whether an hour lies in a stretch of the day, which may go past midnight. */
export function within({ from, to }: NonNullable<FirstScene['hours']>, hour: number): boolean {
  return from <= to ? hour >= from && hour < to : hour >= from || hour < to;
}

export function isKept(
  { how }: First,
  content: { fish: readonly FishSpecies[]; book: BookRules },
  kept: FirstsKept,
): boolean {
  switch (how.by) {
    case 'earn': {
      const { have, need } = earnProgress(how.earn, content, kept.book, kept.deeds);
      return need > 0 && have >= need;
    }
    case 'count':
      return kept.counts[how.of] >= how.least;
    case 'been':
      return kept.visited.includes(how.place);
    case 'person':
      return kept.people.has(how.person);
    default:
      return false;
  }
}

export function isStood({ how }: First, now: FirstsNow): boolean {
  if (how.by !== 'stood') return false;
  const { boat } = now;
  return (
    (how.weather === undefined || how.weather === now.weather) &&
    (how.season === undefined || how.season === now.season) &&
    (how.hours === undefined || within(how.hours, now.hour)) &&
    (how.place === undefined || how.place === now.place || how.place === now.district) &&
    (how.boat === undefined || how.boat === boat) &&
    (!how.afloat || boat !== undefined) &&
    (!how.helm || now.helm === true) &&
    (!how.guest || (boat !== undefined && now.own !== true)) &&
    (how.pose === undefined || how.pose === now.pose) &&
    (how.company === undefined || now.others >= how.company) &&
    (!how.alone || now.others === 0) &&
    (how.still === undefined || now.still >= how.still)
  );
}

const rank = (rarity: RarityId): number => RARITY_IDS.indexOf(rarity);

export function isLanded({ how }: First, fish: FirstsLanded): boolean {
  if (how.by !== 'landed') return false;
  return (
    (how.rarity === undefined || rank(fish.rarity) >= rank(how.rarity)) &&
    (how.atLeastGrams === undefined || fish.grams >= how.atLeastGrams) &&
    (how.atMostGrams === undefined || fish.grams <= how.atMostGrams) &&
    (!how.clean || fish.clean) &&
    (!how.lava || fish.lava) &&
    (!how.shoal || fish.shoal) &&
    (!how.second || fish.second) &&
    (how.weather === undefined || how.weather === fish.weather) &&
    (!how.afloat || fish.boat !== undefined) &&
    (how.boat === undefined || how.boat === fish.boat) &&
    (how.rod === undefined || how.rod === fish.rod) &&
    (how.bait === undefined || how.bait === fish.bait) &&
    (how.bobber === undefined || how.bobber === fish.bobber) &&
    (how.pet === undefined || fish.pets.includes(how.pet)) &&
    (how.inARow === undefined || fish.inARow >= how.inARow)
  );
}

export const isDid = ({ how }: First, did: FirstDeed): boolean =>
  how.by === 'did' && how.did === did;

/** So many that a player has not had yet are hinted at, of each kind. The rest say nothing of themselves. */
export const FIRST_HINTS = 3;

export { LONG_KNOWN };

// ---------------------------------------------------------------- pennants

/** A pennant on the water where somebody landed a great one. */
export interface Pennant {
  id: string;
  name: string;
  fishId: string;
  grams: number;
  x: number;
  z: number;
}

export const isPennantWorthy = (rules: PennantRules, rarity: RarityId): boolean =>
  rank(rarity) >= rank(rules.least);

/** Whether the clock went over an hour at which the pennants are taken in. */
export const takesIn = (rules: PennantRules, from: number, to: number): boolean =>
  rules.until.some((hour) => (from <= to ? hour > from && hour <= to : hour > from || hour <= to));

/** Room to browser. */
export type FirstsMessage =
  /** All a player has, by id, each with its day. */
  | { type: 'firsts'; has: [id: string, day: number][] }
  /** These have just come. `before`: they were done before the page was there. */
  | { type: 'got'; ids: string[]; before?: true }
  | { type: 'pennants'; fly: Pennant[] };
