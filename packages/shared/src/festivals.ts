import type { Festival, TogetherRules, YearDay } from '@fishly/content';
import type { DeedRefusal } from './festivalDeeds.ts';
import type { MarketProblem } from './market.ts';

/**
 * Which festival is on (task 5.53). It follows from the calendar alone, which is handed in
 * as milliseconds since 1970 and read the same everywhere in the world, so the room and
 * every page agree. Then what a sea builds together while one lasts, and what room and
 * page say to each other about it.
 */

const DAY = 86_400_000;

/** Days from 1 January 1970 to a day of the calendar, by whole numbers alone. */
function dayNumber(year: number, { month, day }: YearDay): number {
  // Counted from 1 March, so that a leap day comes last in its year.
  const y = month > 2 ? year : year - 1;
  const era = Math.floor(y / 400);
  const inEra = y - era * 400;
  const inYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const days = inEra * 365 + Math.floor(inEra / 4) - Math.floor(inEra / 100) + inYear;
  return era * 146_097 + days - 719_468;
}

/** One coming of a festival: the first millisecond of it, and the first after it. */
interface Coming {
  year: number;
  begins: number;
  ends: number;
}

function comingIn({ from, to }: Pick<Festival, 'from' | 'to'>, year: number): Coming {
  const isOverNewYear = to.month < from.month || (to.month === from.month && to.day < from.day);
  return {
    year,
    begins: dayNumber(year, from) * DAY,
    ends: (dayNumber(isOverNewYear ? year + 1 : year, to) + 1) * DAY,
  };
}

/** The coming of a festival that is on now, or else the next one. */
function nextComing(festival: Pick<Festival, 'from' | 'to'>, now: number): Coming {
  // The calendar year or the one beside it, whatever the rounding of this guess.
  const guess = 1970 + Math.floor(now / (365.2425 * DAY));
  for (let year = guess - 2; ; year++) {
    const coming = comingIn(festival, year);
    if (now < coming.ends) return coming;
  }
}

/** A festival that is on, which day of how many it is, and how long it still lasts. */
export interface FestivalNow {
  festival: Festival;
  /** The year it began in. */
  year: number;
  day: number;
  days: number;
  secondsLeft: number;
}

export function festivalAt(festivals: readonly Festival[], now: number): FestivalNow | undefined {
  for (const festival of festivals) {
    const { year, begins, ends } = nextComing(festival, now);
    if (now < begins) continue;
    return {
      festival,
      year,
      day: Math.floor((now - begins) / DAY) + 1,
      days: Math.round((ends - begins) / DAY),
      secondsLeft: Math.ceil((ends - now) / 1000),
    };
  }
  return undefined;
}

/** Whether now is within one of these stays, which come round every year. */
export const staysNow = (stays: readonly Pick<Festival, 'from' | 'to'>[], now: number): boolean =>
  stays.some((stay) => now >= nextComing(stay, now).begins);

/** The next one that is not on yet, and in how many days: 1 for tomorrow. */
export function festivalNext(
  festivals: readonly Festival[],
  now: number,
): { festival: Festival; days: number } | undefined {
  const [first] = festivals
    .map((festival) => {
      const coming = nextComing(festival, now);
      const { begins } = coming.begins > now ? coming : nextComing(festival, coming.ends);
      return { festival, days: Math.ceil((begins - now) / DAY) };
    })
    .sort((a, b) => a.days - b.days);
  return first;
}

/** The fish of a festival that bite in a water, by id. */
export const festivalFish = (
  now: FestivalNow | undefined,
  water: { area: string; habitat: string },
): string[] =>
  now?.festival.area === water.area
    ? now.festival.fish
        .filter(({ habitats }) => habitats.includes(water.habitat))
        .map(({ fish }) => fish)
    : [];

// -------------------------------------------------------- what is built together

/** The first of the festivals' records, kept as quests without an end: `count` is days of help over all years. */
const RECORD = 'festival-';
export const festivalRecord = (id: string): string => `${RECORD}${id}`;

/** The loads that what is built takes, with so many players about. */
export const loadsNeeded = ({ needs }: Pick<TogetherRules, 'needs'>, players: number): number =>
  Math.min(needs.most, needs.least + needs.each * Math.max(0, players - 1));

/** Which version of its model stands there: the last only when it is done. */
export const stageBuilt = (
  { stages }: Pick<TogetherRules, 'stages'>,
  loads: number,
  needs: number,
): number => {
  if (loads >= needs) return stages - 1;
  // The first load already shows.
  return loads <= 0 ? 0 : Math.min(stages - 2, 1 + Math.floor((loads / needs) * (stages - 2)));
};

// -------------------------------------------------------------- the messages

/** Browser to room. */
export type FestivalRequest =
  /** Puts what one carries to what is built. */
  | { type: 'build' }
  | { type: 'buy'; ware: string }
  /** One spot of what only this festival has to do. `times`: the knocks in answer to a door. */
  | { type: 'do'; id: string; times?: number };

/**
 * `over`: no festival is on. `sand`: nothing to build with. `stands`: it is done, and stands a
 * while. `miscounted`: a door was not answered with as many knocks as it gave.
 */
export type FestivalProblem =
  MarketProblem | DeedRefusal | 'over' | 'sand' | 'stands' | 'miscounted';

/** How what is built stands, and the reader's part in it. */
export interface TogetherView {
  loads: number;
  needs: number;
  /** Seconds that a finished one still stands. */
  stands?: number;
  /** Loads the reader carries, and whether they had a hand in this one. */
  mine: number;
  helped: boolean;
  /** Days on which they had a hand in a finished one, over all years, and whether today is one. */
  days: number;
  today: boolean;
}

/** Room to browser. */
export type FestivalMessage =
  /** What time it is by the room, so that a page whose clock is wrong shows the same festival. */
  | { type: 'time'; now: number }
  | { type: 'together'; view: TogetherView }
  /** A landed fish brought a load up with it. */
  | { type: 'sand'; mine: number }
  /** One is finished. `paid`: the reader's thanks, if they had a hand in it and none today. */
  | {
      type: 'stood';
      helpers: number;
      paid?: {
        bait: { id: string; count: number };
        day: number;
        step?: { kind: string; id: string };
      };
    }
  | { type: 'bought'; ware: string }
  /** What the reader has done of what only this festival has, as far as it still counts. */
  | { type: 'deed'; done: string[] }
  /** A door knocks back, so often. */
  | { type: 'knocked'; door: string; times: number }
  /** One spot of it is done, and what it brought. */
  | { type: 'did'; id: string; bait?: { id: string; count: number } }
  | { type: 'refused'; problem: FestivalProblem };

const ITEM = /^[a-z0-9-]{1,40}$/;

export function readFestivalRequest(value: unknown): FestivalRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, ware, id, times } = value as Record<string, unknown>;
  if (type === 'build') return { type };
  if (type === 'buy' && typeof ware === 'string' && ITEM.test(ware)) return { type, ware };
  if (type === 'do' && typeof id === 'string' && ITEM.test(id)) {
    if (times === undefined) return { type, id };
    if (Number.isInteger(times) && Number(times) > 0 && Number(times) < 100) {
      return { type, id, times: Number(times) };
    }
  }
  return undefined;
}
