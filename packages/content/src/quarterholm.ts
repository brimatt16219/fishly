import type { AreaId, Season } from './types.ts';

/**
 * The four ponds of Quarterholm (task 4.7), in the quarters of Longwhile, one to a season, and the basin where
 * the lines between them cross. Four quarters of a year are 364 days. The one
 * left over is kept in the basin, under a lid of four stones, and whoever
 * lands a fish in each season, in the order of the year, may fish in it.
 *
 * It is each player's own: a stone lights for the season they have fished, and
 * the lid is open for them alone. The rule is in `packages/shared/src/quarterholm.ts`.
 */
export interface QuarterRules {
  /** The place in the sea, whose sky says where each season lies. */
  place: string;
  area: AreaId;
  /** The order of the year. A round may begin with any of them. */
  order: readonly Season[];
  /** Whose water is whose, by the id of the habitat. */
  ponds: Readonly<Record<Season, string>>;
  /** The water in the basin, and how many seconds it is open. */
  odd: { habitat: string; lasts: number };
  /** What somebody reads who casts onto the lid. */
  shut: string;
}

export const QUARTERS: QuarterRules = {
  place: 'longwhile',
  area: 'far-isles',
  order: ['spring', 'summer', 'autumn', 'winter'],
  ponds: {
    spring: 'blossom-pond',
    summer: 'midsummer-pool',
    autumn: 'leaffall-tarn',
    winter: 'ice-hole',
  },
  odd: { habitat: 'odd-day', lasts: 180 },
  shut: 'The lid is shut. Stand in each season in turn, land a fish there, and it opens.',
};
