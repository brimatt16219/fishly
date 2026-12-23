import { WEIGHHOUSE_PLACE } from './places/weighhouse.ts';
import type { WeighhouseRules } from './tradeTypes.ts';

const { sea } = WEIGHHOUSE_PLACE;

/**
 * The scales of the Weighhouse. Fish go into one bowl until they weigh what
 * the stone in the other does; then they are gone, and the basin fills for ten
 * minutes. The stone, the bowl and the basin are each player's own.
 */
export const WEIGHHOUSE: WeighhouseRules = {
  place: sea.id,
  area: 'far-isles',
  water: 'level-water',
  bowl: { area: 'lanternquay', x: sea.x - 5.6, z: sea.z + 1.6, reach: 2 },
  counter: { area: 'lanternquay', x: sea.x - 3.4, z: sea.z + 7.2, reach: 1.5 },
  keeper: 'hester',
  // A best fish of 1 kg makes a stone of 4, one of 100 kg a stone of 22, and the greatest there is one of 95.
  stone: { base: 2, per: 2 },
  within: 0.05,
  most: 12,
  lasts: 600,
};
