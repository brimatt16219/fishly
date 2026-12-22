import type { BagSize } from './types.ts';

/**
 * The fish bags, smallest first. The first is everyone's; the others are
 * bought at a tackle shop, one after another. A bag once bought is kept, so
 * never take one out of this list or make it hold less: that would leave
 * players with more fish than room.
 *
 * Each price is a few hours of fishing in the area whose levels it opens in
 * (`pnpm pacing` prints them).
 */
export const BAGS: readonly BagSize[] = [
  { id: 'old-satchel', name: 'Old Satchel', holds: 30, price: 0, level: 1 },
  { id: 'wicker-creel', name: 'Wicker Creel', holds: 40, price: 200, level: 1 },
  { id: 'oilskin-pack', name: 'Oilskin Pack', holds: 50, price: 900, level: 8 },
  { id: 'netmenders-sack', name: "Netmender's Sack", holds: 65, price: 8_000, level: 20 },
  { id: 'dockhands-trunk', name: "Dockhand's Trunk", holds: 80, price: 40_000, level: 45 },
  { id: 'barrel-pack', name: 'Barrel Pack', holds: 110, price: 250_000, level: 100 },
  {
    id: 'harbourmasters-chest',
    name: "Harbourmaster's Chest",
    holds: 150,
    price: 1_500_000,
    level: 180,
  },
];
