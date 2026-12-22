import type { ShopRules } from './types.ts';

/**
 * Where fish are sold and rods, bait, bobbers and bags bought. A place is a spot on an island and how near a player must stand to use it;
 * the server checks that, so a player cannot sell or buy from afar.
 */
export const SHOPS: ShopRules = {
  // The fish stall on the green behind the quay.
  merchants: [{ area: 'lanternquay', x: 5.6, z: 2.9, reach: 2.5 }],
  // In front of the tackle shop on the rise.
  rodShops: [{ area: 'lanternquay', x: -3.9, z: -1.6, reach: 2.5 }],
  askBeforeSelling: 'rare',
};
