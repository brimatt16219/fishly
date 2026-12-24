/**
 * Other colourings of the models of the kits (`tools/models/README.md`, "The
 * kits"). A model has one shape in its file; a row that names one of these has
 * some of its palette colours exchanged for others as the page puts it up. Which
 * for which is `apps/client/src/models/dyes.json`.
 */

/** For clutter, stalls, flowers, sails and the band round a hull. With none of them, which is red, that makes six. */
export const COLOURINGS = ['brine', 'mustard', 'navy', 'plum', 'chalk'] as const;

/**
 * For what grows, for old stone and for wood: `rust`, `chalk` and `drowned`
 * stone; `drowned` ships; the world before ours turned to `stone`; the plants
 * of the steam by `night` and in `lime`; mushrooms in `ember`.
 */
export const DYES = [...COLOURINGS, 'rust', 'drowned', 'stone', 'night', 'lime', 'ember'] as const;

export type Dye = (typeof DYES)[number];
