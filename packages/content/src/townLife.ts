import { CHOIR_KNOWER } from './choirTown.ts';
import { CORAL_KNOWER } from './coralTown.ts';
import { DANGLES_KNOWER } from './danglesTown.ts';
import { FEN_KNOWER } from './fenTown.ts';
import { FROST_KNOWER } from './frostTown.ts';
import { GODSDEEP_KNOWER } from './godsdeepTown.ts';
import { JAW_KNOWER } from './jawTown.ts';
import { QUAY_KNOWER } from './quayTown.ts';
import { STORM_KNOWER } from './stormTown.ts';
import type { Knower } from './townTypes.ts';

/** All that makes a large town a living one, besides its mailbox and its board (`towns.ts`). */
export { CAMPS } from './camps.ts';
export { INNS, innOf } from './inns.ts';
export { FOLLOWERS, WALKED_ROUND, WALKERS } from './walkers.ts';

/** Those who know it all, one in a town at most. */
export const KNOWERS: readonly Knower[] = [
  QUAY_KNOWER,
  CORAL_KNOWER,
  FEN_KNOWER,
  JAW_KNOWER,
  FROST_KNOWER,
  STORM_KNOWER,
  CHOIR_KNOWER,
  GODSDEEP_KNOWER,
  DANGLES_KNOWER,
];
