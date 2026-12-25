import {
  type FishSpecies,
  GUEST_NAMES,
  type Guest,
  type GuestRules,
  type OnceRules,
  pageOf,
} from '@fishly/content';
import type { BookRecord } from './book.ts';
import { weekOf } from './travellers.ts';

/** Fish that are away for a week, and the ones that come to each player once. */

/** Those who are away in the week of a moment. The time is handed in, so every room and page agree. */
export function guestsOf({ visits, atOnce }: GuestRules, milliseconds: number): Guest[] {
  const weeks = visits.length / atOnce;
  const week = ((weekOf(milliseconds) % weeks) + weeks) % weeks;
  return visits.slice(week * atOnce, (week + 1) * atOnce);
}

/** The guests that are in a water this week, by the ids of their species. */
export const guestsIn = (
  rules: GuestRules,
  water: { area: string; habitat: string },
  milliseconds: number,
): string[] =>
  guestsOf(rules, milliseconds)
    .filter(({ area, habitat }) => area === water.area && habitat === water.habitat)
    .map(({ fish }) => fish);

/** Where they are, by what people call them, for whoever says it. */
export const guestsAbroad = (
  rules: GuestRules,
  milliseconds: number,
): Record<string, { where: string; next: string }> =>
  Object.fromEntries(
    guestsOf(rules, milliseconds).map(({ where }, i) => [
      GUEST_NAMES[i] ?? '',
      { where, next: where },
    ]),
  );

/**
 * The fish that has still to come to a player in an area, and how many more of its page they
 * catch at the most before it does: at 0 it is the next. Nothing if it has come, or there is none.
 */
export function onceDue(
  { once, fish }: { once: OnceRules; fish: readonly FishSpecies[] },
  area: string,
  book: { get(fishId: string): Pick<BookRecord, 'catches'> | undefined },
): { fishId: string; left: number } | undefined {
  const one = once.fish.find((entry) => entry.area === area);
  if (!one || (book.get(one.fish)?.catches ?? 0) > 0) return undefined;
  const caught = pageOf(fish, one.area).reduce(
    (sum, { id }) => sum + (book.get(id)?.catches ?? 0),
    0,
  );
  return { fishId: one.fish, left: Math.max(0, once.by - caught) };
}
