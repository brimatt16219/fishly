import { inRoom } from './insides/index.ts';
import { STOVE, WOODPILE } from './insides/restOfWinter.ts';
import type { AreaId } from './types.ts';

/**
 * The fire in the cabin of the Rest of Winter, the same for everybody. As long as it is
 * kept in, the pool outside thaws, from the near shore outwards; once it is out, the ice
 * comes back over it, more slowly. The room keeps it (`packages/shared/src/hearth.ts`).
 */
export interface HearthRules {
  /** The room the pool is in. */
  room: string;
  /** Where wood is taken, and where it goes. */
  pile: { x: number; z: number; reach: number };
  stove: { x: number; z: number; reach: number };
  /** Seconds that an armful burns, and the most there is room for in the stove. */
  armful: number;
  most: number;
  /** Seconds of fire from all ice to none, and of no fire from none back to all. */
  thaws: number;
  freezes: number;
  /**
   * Its water as the map has it, and what it is from the near shore out: each from
   * this far back on the map, once so much of it has thawed.
   */
  area: AreaId;
  habitat: string;
  bands: readonly { habitat: string; behind: number; from: number }[];
  words: {
    took: string;
    full: string;
    fed: string;
    out: string;
    open: readonly string[];
    shut: string;
  };
}

const middle = inRoom('winter-hollow', 0, 0).z;

export const HEARTH: HearthRules = {
  room: 'winter-hollow',
  pile: { ...inRoom('winter-hollow', WOODPILE.x + 0.9, WOODPILE.z - 1.2), reach: 1.9 },
  stove: { ...inRoom('winter-cabin', STOVE.x, STOVE.z + 1.3), reach: 1.8 },
  armful: 240,
  most: 600,
  thaws: 210,
  freezes: 480,
  area: 'far-isles',
  habitat: 'first-thaw',
  bands: [
    { habitat: 'first-thaw', behind: Number.POSITIVE_INFINITY, from: 0 },
    { habitat: 'black-pool', behind: middle - 2.2, from: 0.35 },
    { habitat: 'under-lights', behind: middle - 7, from: 0.85 },
  ],
  words: {
    took: 'An armful of wood. The stove is in the cabin.',
    full: 'There is no room for more in the stove. It is doing its best.',
    fed: 'It takes. Out on the pool something creaks.',
    out: 'The fire in the cabin has gone out.',
    open: [
      '',
      'The ice goes back from the shore. The pool under it is quite black.',
      'The last of the ice goes. The lights lie on the water now, and something looks up.',
    ],
    shut: 'The ice comes back over the far end of the pool.',
  },
};
