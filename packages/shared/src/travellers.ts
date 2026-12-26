import type { Stop, Traveller, TravelRules } from '@fishly/content';

/**
 * Fish that go from water to water through the week. Which day it is follows from the real
 * time alone, which is handed in, so every server and every page agree with nothing sent.
 */

const DAY = 86_400_000;
/** Monday 5 January 1970, 00:00 UTC. */
const FIRST_MONDAY = 4 * DAY;

/** The number of a week, which begins on Monday. */
export const weekOf = (milliseconds: number): number =>
  Math.floor((milliseconds - FIRST_MONDAY) / (7 * DAY));

/** Where a traveller is at a moment, or, with `ahead`, so many days after it. */
export function stopOf({ round }: Traveller, milliseconds: number, ahead = 0): Stop {
  const day = Math.floor((milliseconds - FIRST_MONDAY) / DAY) + ahead;
  const stop = round[((day % round.length) + round.length) % round.length];
  if (!stop) throw new Error('A traveller has nowhere to go');
  return stop;
}

/** The travellers that are in a water today, by the ids of their species. */
export const visitorsTo = (
  { travellers }: TravelRules,
  water: { area: string; habitat: string },
  milliseconds: number,
): string[] =>
  travellers
    .filter((one) => {
      const { area, habitat } = stopOf(one, milliseconds);
      return area === water.area && habitat === water.habitat;
    })
    .map(({ fish }) => fish);

/** Where each is today and will be tomorrow, in words, by its species: what people have heard. */
export const abroad = (
  { travellers }: TravelRules,
  milliseconds: number,
): Record<string, { where: string; next: string }> =>
  Object.fromEntries(
    travellers.map((one) => [
      one.fish,
      { where: stopOf(one, milliseconds).where, next: stopOf(one, milliseconds, 1).where },
    ]),
  );
