/**
 * Other colourings of the models of the kits (`tools/models/README.md`, "The
 * kits"). A model has one shape in its file; a row that names one of these has
 * some of its palette colours exchanged for others as the page puts it up. Which
 * for which is `apps/client/src/models/dyes.json`.
 */

/** For clutter, stalls, flowers, sails and the band round a hull. With none of them, which is red, that makes six. */
export const COLOURINGS = ['brine', 'mustard', 'navy', 'plum', 'chalk'] as const;

/**
 * For the hulls of the kit alone, so that ships side by side are told apart by
 * their decks and planks as well as by their band: red boards, scrubbed pale
 * ones, dark ones, and hulls in oxblood, limewash, pine green and midnight.
 */
export const HULL_PAINTS = [
  'cherry',
  'scrubbed',
  'tarred',
  'oxblood',
  'limed',
  'pine',
  'midnight',
] as const;

/**
 * For roofs, so that the districts of a town are told apart from far off
 * (`lanternquayIsland.ts`): slates by a harbour, moss in a quiet quarter, and thatch.
 */
export const ROOFS = ['slates', 'mossed', 'thatched'] as const;

/**
 * For what grows, for old stone and for wood: `rust`, `chalk` and `drowned`
 * stone; `drowned` ships; the world before ours turned to `stone`; the plants
 * of the steam by `night` and in `lime`; mushrooms in `ember`.
 */
export const DYES = [
  ...COLOURINGS,
  'rust',
  'drowned',
  'stone',
  'night',
  'lime',
  'ember',
  ...HULL_PAINTS,
  ...ROOFS,
] as const;

export type Dye = (typeof DYES)[number];
