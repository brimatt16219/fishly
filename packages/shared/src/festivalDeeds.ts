import type { FestivalDeed } from '@fishly/content';

/**
 * What there is to do at one festival and at no other (task 5.124.2): a cupboard with a
 * door for each day, doors in the wood that knock back, and the salt that goes round a
 * table. Room and page ask the same rules here; the room alone decides, and pays.
 */

/** The first of their records, kept as quests without an end: `count` is all that was ever done of one. */
export const deedRecord = (festival: string): string => `feast-${festival}`;

/** Which festival it is, and which day: what is done is done until one of the two changes. */
export interface DeedDay {
  /** The year in which this coming of the festival began. */
  year: number;
  /** Its first day is 1. */
  day: number;
  /** The day of the calendar, as "2026-12-28". */
  today: string;
}

/** What a player's record says. */
export interface DeedKept {
  /** All that was ever done of it. */
  count: number;
  /** Until when the rest holds: the year for the cupboard, and the day for the others. */
  stamp: string;
  done: readonly string[];
}

export const NO_DEED: DeedKept = { count: 0, stamp: '', done: [] };

export const readDeed = (count: number, [stamp = '', ...done]: readonly string[]): DeedKept => ({
  count,
  stamp,
  done,
});

export const deedFound = ({ stamp, done }: DeedKept): string[] => [stamp, ...done];

const stampOf = ({ kind }: FestivalDeed, { year, today }: DeedDay): string =>
  kind === 'doors' ? `${year}` : today;

/** What of it is done by now, in the order it was done. A clock that went back opens nothing twice. */
export const deedDone = (deed: FestivalDeed, kept: DeedKept, when: DeedDay): readonly string[] =>
  kept.stamp >= stampOf(deed, when) ? kept.done : [];

/** The guest who gets it next, or nothing once it has been all round. */
export const nextSeat = <T>(
  { seats }: { seats: readonly T[] },
  done: readonly string[],
): T | undefined => seats[done.length];

/**
 * `opened`: that door is open, or was knocked at today. `tomorrow`: there is a door for each
 * day so far, and no more. `passed`: all of them have had it today. `other`: it is not theirs yet.
 */
export type DeedRefusal = 'opened' | 'tomorrow' | 'passed' | 'other' | 'unknown';

/** Why one spot of it cannot be done now, or nothing if it can. */
export function whyNotDo(
  deed: FestivalDeed,
  done: readonly string[],
  id: string,
  { day }: Pick<DeedDay, 'day'>,
): DeedRefusal | undefined {
  const spots: readonly { id: string }[] = deed.kind === 'pass' ? deed.seats : deed.doors;
  if (!spots.some((spot) => spot.id === id)) return 'unknown';
  if (deed.kind === 'pass') {
    const next = nextSeat(deed, done);
    if (!next) return 'passed';
    return next.id === id ? undefined : 'other';
  }
  if (done.includes(id)) return 'opened';
  return deed.kind === 'doors' && done.length >= day ? 'tomorrow' : undefined;
}

/** What doing one spot of it brings: nothing, for all but the last to whom something is passed. */
export function deedBait(
  deed: FestivalDeed,
  done: readonly string[],
  id: string,
): { id: string; count: number } | undefined {
  if (deed.kind === 'doors') return deed.doors.find((door) => door.id === id)?.bait;
  if (deed.kind === 'knocks') return deed.bait;
  return done.length === deed.seats.length - 1 ? deed.bait : undefined;
}

/** The record after one more. */
export const deedAfter = (
  deed: FestivalDeed,
  kept: DeedKept,
  id: string,
  when: DeedDay,
): DeedKept => {
  const stamp = stampOf(deed, when);
  return {
    count: kept.count + 1,
    // Never back to a day before the last: its doors would open twice.
    stamp: kept.stamp > stamp ? kept.stamp : stamp,
    done: [...deedDone(deed, kept, when), id],
  };
};

/** Where one spot of it is, and from how far it is done. */
export function deedSpot(
  deed: FestivalDeed,
  id: string,
): { x: number; z: number; reach: number } | undefined {
  if (deed.kind === 'doors') return deed.doors.some((door) => door.id === id) ? deed : undefined;
  const spots: readonly { id: string; x: number; z: number }[] =
    deed.kind === 'pass' ? deed.seats : deed.doors;
  const spot = spots.find((one) => one.id === id);
  return spot && { x: spot.x, z: spot.z, reach: deed.reach };
}
