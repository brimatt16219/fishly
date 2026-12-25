/**
 * What a player keeps to themselves in the way of order (task 5.32): drawers that hold a whole
 * set of tackle, marks of their own on the sea chart, and the pocket almanac. None of it
 * changes a number, and all of it opens by level alone (`LEVELS.unlocks` says so in words).
 */

/** What a mark on the chart may look like. Pictures only: there is no text on it, so none to mind. */
export const MARK_PICTURES = [
  'fish',
  'star',
  'heart',
  'flag',
  'cup',
  'shell',
  'eye',
  'bone',
] as const;
export type MarkPicture = (typeof MARK_PICTURES)[number];

export interface TackleRules {
  /** The level at which each drawer opens. */
  drawers: readonly number[];
  /** And each mark. */
  marks: readonly number[];
  almanac: number;
}

export const TACKLE: TackleRules = {
  drawers: [20, 55, 118, 198, 284],
  marks: [12, 65, 175, 292],
  almanac: 28,
};
