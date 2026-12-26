import { POUR } from '../pour.ts';
import type { QuickWaters } from '../types.ts';

/**
 * Waters in which fish bite sooner than elsewhere, always, by what the wait is
 * multiplied by. Server only. Each is a water that is there for a moment, or that
 * takes some doing to fish in, and brought less than its neighbours (`pnpm places`).
 * What else makes fish bite sooner at a spot, such as a shoal, does not add up with
 * it: the shortest wait counts.
 */
export const QUICK_WATERS: QuickWaters = {
  // It boils for forty seconds: time for three bites, not for two.
  'rolling-boil': 0.5,
  // Where the Dawdler has just put its feet down.
  'stirred-water': 0.75,
  // Whoever has kept still on a cap of Toadstools for most of a minute has done the waiting already.
  'toad-light': 0.75,
  // Nothing in the dark of the hold has been offered a bait for a hundred years.
  'dark-hold': 0.7,
  // What lies under a crust that opens for a minute has been waiting for it.
  'red-cracks': 0.65,
  'the-grin': 0.65,
  // What the seventh wave has set down has fifty seconds to be caught in, and has had a long way.
  'seventh-basin': 0.6,
  'bright-basin': 0.5,
  'great-basin': 0.5,
  'woken-pool': 0.6,
  // Everything in the tar takes its time: the one wait that is longer. What bites there is heavy.
  'tar-pans': 1.5,
  // Filled at dusk after a full ring, and dry again at six.
  'ring-hollows': 0.7,
  // What has just come down four shelves is hungry, and it is gone again in minutes.
  ...Object.fromEntries(POUR.roads.map(({ habitat }) => [habitat, 0.75])),
};
