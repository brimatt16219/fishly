import { CORAL_KNOWER } from './coralTown.ts';
import { QUAY_KNOWER } from './quayTown.ts';
import type { Knower } from './townTypes.ts';

/** All that makes a large town a living one, besides its mailbox and its board (`towns.ts`). */
export { INNS, innOf } from './inns.ts';
export { FOLLOWERS, WALKERS } from './walkers.ts';

/** Those who know it all, one in a town at most. */
export const KNOWERS: readonly Knower[] = [QUAY_KNOWER, CORAL_KNOWER];
