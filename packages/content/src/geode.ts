import { CRYSTALS, POINTS } from './insides/geode.ts';
import { inRoom } from './insides/index.ts';
import type { AreaId } from './types.ts';

/** A colour that a light may end in, over the pool of Dullstone. */
export type GeodeColour = (typeof POINTS)[number]['id'];

/** A crystal that rings when it is tapped, in the sea's metres. */
export interface GeodeCrystal {
  id: string;
  x: number;
  z: number;
  /** Where a light goes on to from it, by turns: another crystal, or one of the points. */
  ways: readonly [string, string];
}

/**
 * Dullstone's one rule: tap a crystal and light runs from it to the next, and each one
 * it has passed looks the other way afterwards. Where it comes to rest over the pool,
 * what likes that colour comes up, for everybody. The farther it has run, the longer it
 * lasts. The room keeps it (`packages/shared/src/geode.ts`).
 */
export interface GeodeRules {
  room: string;
  crystals: readonly GeodeCrystal[];
  points: readonly { id: GeodeColour; x: number; z: number; habitat: string; words: string }[];
  /** How near a crystal one stands to tap it, in metres. */
  reach: number;
  /** Seconds from one crystal to the next, and that a light lasts over the pool for each it has passed. */
  step: number;
  lasts: number;
  /** The water as the walk map has it, while no light is on it. */
  area: AreaId;
  habitat: string;
  words: { fades: string; busy: string; others: string };
}

const WAYS: Readonly<Record<(typeof CRYSTALS)[number]['id'], readonly [string, string]>> = {
  'near-left': ['mid-left', 'mid-right'],
  'near-right': ['mid-right', 'mid-left'],
  'mid-left': ['violet', 'far-left'],
  'mid-right': ['amber', 'far-right'],
  'far-left': ['green', 'violet'],
  'far-right': ['green', 'amber'],
};
const WATERS: Readonly<Record<GeodeColour, { habitat: string; words: string }>> = {
  violet: {
    habitat: 'pool-by-violet',
    words: 'Violet, right down to the bottom. Something plum-coloured turns over.',
  },
  amber: {
    habitat: 'pool-by-amber',
    words: 'Amber. The whole pool looks like something one could spread.',
  },
  green: {
    habitat: 'pool-by-green',
    words: 'Green, and quite still. Whatever is down there has never had a scratch on it.',
  },
};

export const GEODE: GeodeRules = {
  room: 'geode',
  crystals: CRYSTALS.map(({ id, x, z }) => ({ id, ways: WAYS[id], ...inRoom('geode', x, z) })),
  points: POINTS.map(({ id, x, z }) => ({ id, ...WATERS[id], ...inRoom('geode', x, z) })),
  reach: 2,
  step: 0.7,
  lasts: 45,
  area: 'far-isles',
  habitat: 'dull-pool',
  words: {
    fades: 'The light on the pool goes out. It rings on for a little.',
    busy: 'A light is still running. Let it get there first.',
    others: 'Somebody else is fishing by that light. It will not be long.',
  },
};
