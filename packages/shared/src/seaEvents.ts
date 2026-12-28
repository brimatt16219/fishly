import type { Joke, RarityId, Round, SeaEventRules, TinyFestival } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { mayLay } from './scales.ts';

/**
 * What a whole sea shares now and then (task 5.108): when each comes, how much it takes, and
 * what a player's record says of it. Times are milliseconds since 1970 by the room. The room
 * decides (`apps/server/src/room/SeaEvents.ts`); the page only shows it.
 */

/** One coming of something: which one it is, counted since 1970, and when it begins and ends. */
export interface EventTime {
  slot: number;
  begins: number;
  ends: number;
}

/** The coming that is on at a time, or nothing between two of them. */
export function comingAt({ every, after, lasts }: Round, now: number): EventTime | undefined {
  const slot = Math.floor((now / 1000 - after) / every);
  const begins = (slot * every + after) * 1000;
  const ends = begins + lasts * 1000;
  return now < ends ? { slot, begins, ends } : undefined;
}

/** The tiny festival that is on. The one that is found broken lasts longer, so that it can be mended. */
export function tinyAt(
  { round, festivals, mending }: Pick<SeaEventRules['tiny'], 'round' | 'festivals' | 'mending'>,
  now: number,
): { festival: TinyFestival; coming: EventTime } | undefined {
  const longest = comingAt({ ...round, lasts: round.lasts + mending }, now);
  if (!longest) return undefined;
  const count = festivals.length;
  const festival = festivals[((longest.slot % count) + count) % count];
  if (!festival) return undefined;
  const ends = festival.broken ? longest.ends : longest.begins + round.lasts * 1000;
  return now < ends ? { festival, coming: { ...longest, ends } } : undefined;
}

export const nightSlot = ({ every }: Pick<SeaEventRules['night'], 'every'>, now: number): number =>
  Math.floor(now / 1000 / every);

/** Whether it is late enough for the lights, and not yet too early. */
export const isLightsHour = (
  { from, to }: Pick<SeaEventRules['night'], 'from' | 'to'>,
  hour: number,
): boolean => hour >= from || hour < to;

/** How many fish a step takes, with so many who fish. It is settled as the step begins. */
export const stepNeeds = (
  { needs }: Pick<SeaEventRules['night'], 'needs'>,
  fishing: number,
): number => Math.min(needs.most, needs.least + needs.each * Math.max(0, fishing - 1));

/** The share of a whole pay that so many fish of one's own bring. */
export const nightShare = (
  { whole }: Pick<SeaEventRules['night'], 'whole'>,
  mine: number,
): number => Math.min(1, Math.max(0, mine) / whole);

/** How many kinds may be from one player, so long after the cake was begun. */
export const cakeShare = (
  { each, more }: Pick<SeaEventRules['cake'], 'each' | 'more'>,
  began: number,
  now: number,
): number => each + Math.max(0, Math.floor((now - began) / 1000 / more));

/** Whether a fish may go into the cake: plain, not marked as one to keep, and of a kind that is not in it. */
export const bakes = (
  { takes }: Pick<SeaEventRules['cake'], 'takes'>,
  inIt: readonly string[],
  fish: Parameters<typeof mayLay>[0] & { fishId: string },
  rarity: RarityId | undefined,
): boolean =>
  rarity !== undefined && takes.includes(rarity) && !inIt.includes(fish.fishId) && mayLay(fish);

/** Whether a landed fish counts for a tiny festival. `before`: the kinds of one's own that counted. */
export function keepsFair(
  { under, kinds }: Pick<TinyFestival, 'under' | 'kinds'>,
  before: readonly string[],
  fish: { fishId: string; grams: number },
): boolean {
  if (under !== undefined && fish.grams >= under) return false;
  return !kinds || !before.includes(fish.fishId);
}

export const jokeOf = (
  { jokes }: Pick<SeaEventRules['joke'], 'jokes'>,
  id: string | undefined,
): Joke | undefined => jokes.find((one) => one.id === id);

// ------------------------------------------------------------ what a player's record says

/** Kept as a quest without an end. `count` only grows, once with each writing. */
export const SEA_EVENTS_RECORD = 'sea-events';
export type SeaEventId = 'night' | 'cake' | 'tiny';
const IDS: readonly SeaEventId[] = ['night', 'cake', 'tiny'];

/** What a player did in the last coming of one: the kinds of their fish, and whether they were paid. */
export interface Did {
  slot: number;
  fish: readonly string[];
  paid: boolean;
}
export type EventsDone = Partial<Record<SeaEventId, Did>>;

export const writeEvents = (done: EventsDone): string[] =>
  IDS.flatMap((id) => {
    const one = done[id];
    return one ? [`${id}:${one.slot}:${one.paid ? 1 : 0}:${one.fish.join(',')}`] : [];
  });

export function readEvents(record: Pick<QuestRecord, 'found'> | undefined): EventsDone {
  const done: EventsDone = {};
  for (const line of record?.found ?? []) {
    const [name, slot, paid, fish = ''] = line.split(':');
    const id = IDS.find((one) => one === name);
    if (!id || !Number.isSafeInteger(Number(slot))) continue;
    done[id] = {
      slot: Number(slot),
      paid: paid === '1',
      fish: fish.split(',').filter((one) => one !== ''),
    };
  }
  return done;
}

// ------------------------------------------------------------ what the page is told

/** A part of the broken one: where it lies, or in whose hands it is, or neither once it is back. */
export interface PartSeen {
  x?: number;
  z?: number;
  by?: string;
}

/** How everything stands. Times are the room's, and `now` is its clock. */
export interface SeaEventsView {
  now: number;
  night?: { slot: number; step: number; got: number; needs: number; mine: number };
  cake?: EventTime & { kinds: string[]; mine: number; had: boolean; done: boolean };
  tiny?: EventTime & {
    id: string;
    lit: number;
    /** The kinds of what the reader has landed for it, a part they brought back among them. */
    mine: string[];
    had: boolean;
    /** While it is broken. */
    parts?: PartSeen[];
  };
  joke?: { id: string; ends: number };
}

/** What a player was paid for. `slice`: they only had some of the cake. */
export type SeaEventPay = SeaEventId | 'slice';
