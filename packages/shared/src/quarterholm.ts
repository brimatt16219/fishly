import type { QuarterRules, Season } from '@fishly/content';

/**
 * The round of Quarterholm. A fish out of each season, in the order of the
 * year, opens the basin in the middle for a while: the day that is left over.
 * It is each player's own, and the room keeps it for as long as they are there.
 */

/** How far round a player is. Times are in seconds, by any one clock. */
export interface Year {
  /** The seasons fished, in the order they were. */
  lit: readonly Season[];
  /** When the basin shuts again, if it was opened. */
  until?: number;
}

export const NEW_YEAR: Year = { lit: [] };

/** From the room: how far round the player is, and how many seconds the basin has left, if it is open. */
export interface YearMessage {
  type: 'year';
  lit: Season[];
  left?: number;
}

/** Whose pond a water is, if it is one of the four. */
export function pondOf(
  rules: QuarterRules,
  water: { area: string; habitat: string },
): Season | undefined {
  if (water.area !== rules.area) return undefined;
  return rules.order.find((season) => rules.ponds[season] === water.habitat);
}

/** Whether a water is the one in the basin. */
export const isOddDay = (rules: QuarterRules, water: { area: string; habitat: string }): boolean =>
  water.area === rules.area && water.habitat === rules.odd.habitat;

/** The season a round goes on with, or nothing while any will do to begin one. */
export function nextSeason(rules: QuarterRules, { lit }: Year): Season | undefined {
  const last = lit.at(-1);
  if (last === undefined) return undefined;
  return rules.order[(rules.order.indexOf(last) + 1) % rules.order.length];
}

/** How many seconds the basin has left, or nothing while it is shut. */
export function oddDayLeft({ until }: Year, now: number): number | undefined {
  return until !== undefined && now < until ? until - now : undefined;
}

/**
 * The round after a fish was landed from a season's pond by somebody standing
 * in that season. One out of turn changes nothing: nothing is ever lost. While
 * the basin is open no new round begins, so it cannot be kept open for ever.
 */
export function fishedSeason(rules: QuarterRules, year: Year, season: Season, now: number): Year {
  if (oddDayLeft(year, now) !== undefined) return year;
  const next = nextSeason(rules, year);
  if (next !== undefined && next !== season)
    return year.until === undefined ? year : { lit: year.lit };
  const lit = [...year.lit, season];
  if (lit.length < rules.order.length) return { lit };
  return { lit: [], until: now + rules.odd.lasts };
}
