import type { ShopRules } from './types.ts';

/**
 * Where fish are sold and rods bought, and how many fish a bag holds. A
 * place is a spot on an island and how near a player must stand to use it;
 * the server checks that, so a player cannot sell or buy from afar.
 */
export const SHOPS: ShopRules = {
  // Bag upgrades come with task 2.6; every player starts here.
  bagSize: 30,
  // The fish stall on the green behind the quay.
  merchants: [{ area: 'lanternquay', x: 5.6, z: 2.9, reach: 2.5 }],
  // In front of the tackle shop on the rise.
  rodShops: [{ area: 'lanternquay', x: -3.9, z: -1.6, reach: 2.5 }],
  askBeforeSelling: 'rare',
};
