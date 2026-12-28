import {
  BOOK_IDS,
  type BookId,
  type LendingRules,
  type LentBook,
  type Note,
} from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { stream } from './random.ts';
import { tuneFrom } from './undertow.ts';

/**
 * The rules of the Lending Rocks and its books (`packages/content/src/lending.ts`), for the room,
 * which decides by them, and for the page, which shows the same. Where the light lies and where
 * the rings rise follows from the hour alone, so nobody is told of it. A tune and a count are one
 * player's own: whoever else is in the same book neither hears nor changes them.
 */

interface Spot {
  x: number;
  z: number;
}

/** Kept as quests without an end: the book that is out, and the points in the pool of strikes, which only grow. */
export const LENT_RECORD = 'lending-rocks';
export const STRIKES_RECORD = 'lending-strikes';

export interface Lent {
  /** The book that is out, and since which day. */
  out?: BookId;
  since?: string;
  /** Books that were brought back at least once, for the stamps on the card. */
  read: readonly BookId[];
}

const asBook = (id: string | undefined): BookId | undefined => BOOK_IDS.find((one) => one === id);

export function readLent(record: Pick<QuestRecord, 'found'> | undefined): Lent {
  const found = record?.found ?? [];
  const after = (what: string) =>
    found.flatMap((one) => (one.startsWith(what) ? [one.slice(what.length)] : []));
  const out = asBook(after('out:')[0]);
  const [since = ''] = after('since:');
  return {
    ...(out && { out, since }),
    read: after('read:').flatMap((id) => asBook(id) ?? []),
  };
}

export const writeLent = ({ out, since, read }: Lent): string[] => [
  ...(out ? [`out:${out}`, `since:${since ?? ''}`] : []),
  ...read.map((id) => `read:${id}`),
];

/** How many days a book is late: none on the day it was taken. Days are written as `2026-12-27`. */
export function daysLate(since: string | undefined, today: string): number {
  const days = (Date.parse(today) - Date.parse(since ?? '')) / 86_400_000;
  return Number.isFinite(days) ? Math.max(0, Math.round(days)) : 0;
}

type Books = Pick<LendingRules, 'books'>;

export const bookOf = ({ books }: Books, id: BookId | undefined): LentBook | undefined =>
  books.find((one) => one.id === id);
export const bookByRoom = ({ books }: Books, room: string | undefined): LentBook | undefined =>
  books.find((one) => one.room === room);
export const bookByWater = (
  { books, area }: Pick<LendingRules, 'books' | 'area'>,
  water: { area: string; habitat: string },
): LentBook | undefined =>
  water.area === area ? books.find((one) => one.habitat === water.habitat) : undefined;

/** The shelf within reach of a spot of the reading room, the nearest first. */
export function shelfAt(
  { shelves, reach }: Pick<LendingRules, 'shelves' | 'reach'>,
  { x, z }: Spot,
  slack = 0,
): BookId | undefined {
  const away = (id: BookId) => Math.hypot(shelves[id].x - x, shelves[id].z - z);
  const [nearest] = [...BOOK_IDS].sort((a, b) => away(a) - away(b));
  return nearest && away(nearest) <= reach + slack ? nearest : undefined;
}

// ------------------------------------------------------------------ Forty Tunes for One Hand

export interface PoolTune {
  asks: readonly Note[];
  /** So many of them they have played back. */
  played: number;
}

export type PoolHeard = 'asks' | 'right' | 'wrong' | 'answers' | 'forgotten';

/**
 * What comes of a note on a stone: the first asks the pool for a tune, and the others play it
 * back. A wrong one begins it again from its first note, and costs nothing else.
 */
export function stepOnStone(
  before: PoolTune | undefined,
  note: Note,
  rolls: readonly number[],
): { heard: PoolHeard; now: PoolTune | undefined } {
  if (!before) return { heard: 'asks', now: { asks: tuneFrom(note, rolls), played: 0 } };
  if (before.asks[before.played] !== note) return { heard: 'wrong', now: { ...before, played: 0 } };
  const played = before.played + 1;
  if (played >= before.asks.length) return { heard: 'answers', now: undefined };
  return { heard: 'right', now: { ...before, played } };
}

// ------------------------------------------------------------------ A Short History of Bang

/** Whole seconds from a flash to its bang, from one to the most. `roll` is from 0 up to 1. */
export const gapFrom = ({ most }: Pick<LendingRules['bang'], 'most'>, roll: number): number =>
  1 + Math.min(most - 1, Math.floor(roll * most));

// ------------------------------------------------------------------ Read by a Window

/** Where the light lies at this hour, round the middle of the room: it goes round by itself. */
export function sunAt(
  { round, middle, wide, deep }: LendingRules['light'],
  hour: number,
): { x: number; z: number } {
  const turn = ((hour % round) / round) * Math.PI * 2;
  return { x: middle.x + Math.sin(turn) * wide, z: middle.z + Math.cos(turn) * deep };
}

/** Whether a spot of the room is in the light, or at most so far out of it. */
export function isLit(
  rules: LendingRules['light'],
  hour: number,
  { x, z }: Spot,
  slack = 0,
): boolean {
  const at = sunAt(rules, hour);
  return Math.abs(x - at.x) <= rules.half.x + slack && Math.abs(z - at.z) <= rules.half.z + slack;
}

// ------------------------------------------------------------------ Errata

const spotOf = ({ spots, middle, every }: LendingRules['errata'], turns: number) => {
  const day = Math.round(24 / every);
  const turn = ((turns % day) + day) % day;
  // Never twice running, and in another order all day long.
  const step = 1 + Math.floor(stream(Math.floor(turn / spots.length), 'errata')() * 3);
  const at = spots[(turn * step) % spots.length] ?? spots[0];
  const { x, z } = at ?? { x: 0, z: 0 };
  return {
    rises: { x: middle.x + x, z: middle.z + z },
    fish: { x: middle.x - x, z: middle.z - z },
  };
};

/** Where rings rise at this hour, and where the fish is that makes none. */
export const errataAt = (
  rules: LendingRules['errata'],
  hour: number,
): { rises: Spot; fish: Spot } => spotOf(rules, Math.floor(hour / rules.every));

/** Whether a bobber lies where the fish is. That of a moment ago still counts, for whoever threw at it. */
export function isWhereItIs(rules: LendingRules['errata'], hour: number, { x, z }: Spot): boolean {
  const turn = Math.floor(hour / rules.every);
  const now = [turn, ...(hour - turn * rules.every < rules.grace ? [turn - 1] : [])];
  return now.some((one) => {
    const { fish } = spotOf(rules, one);
    return Math.hypot(fish.x - x, fish.z - z) <= rules.reach;
  });
}

// ------------------------------------------------------------------ what a water is

/** How far outside the light a bobber may come down, in metres: a page draws it in whole pixels, and a little behind. */
const LIGHT_SLACK = 0.3;

type BitesRules = LendingRules['fingers']['bites'];

/** What a book does to its water, at a spot round the middle of its room. Every other water stays as it is. */
export function lendingWater<W extends { area: string; habitat: string }>(
  rules: LendingRules,
  water: W,
  spot: Spot,
  hour: number,
): W & { bites?: BitesRules; shut?: string } {
  const book = bookByWater(rules, water);
  if (book?.id === 'fingers') return { ...water, bites: rules.fingers.bites };
  if (book?.id === 'window' && !isLit(rules.light, hour, spot, LIGHT_SLACK)) {
    return { ...water, shut: rules.light.dark };
  }
  return water;
}

/** What is left of the wait there, if a book makes it shorter. `isAnswered`: the pool answers this player. */
export function lendingWait(
  rules: LendingRules,
  water: { area: string; habitat: string },
  spot: Spot,
  { hour, isAnswered }: { hour: number; isAnswered: boolean },
): number | undefined {
  switch (bookByWater(rules, water)?.id) {
    case 'tunes':
      return isAnswered ? rules.tunes.wait : undefined;
    case 'window':
      return rules.light.wait;
    case 'errata':
      return isWhereItIs(rules.errata, hour, spot) ? rules.errata.wait : undefined;
    default:
      return undefined;
  }
}
