import type { FlotsamRules } from './types.ts';

/**
 * What a player may find afloat while they sail: crates, and now and then a
 * bottle with a map to a chest buried on an islet. Each player sees and takes
 * their own, so nobody races for them.
 *
 * The numbers here are the ones a player is shown. How often things come and
 * what is in them is the server's (`secret/flotsam.ts`).
 */
export const FLOTSAM: FlotsamRules = {
  reach: 3,
  hourly: 12,
  digReach: 1.8,
  prize: { bobber: 'bottled-ship', chance: 0.04, chests: 25 },
};
