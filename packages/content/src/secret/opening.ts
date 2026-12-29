import type { AreaId } from '../types.ts';

/**
 * What takes the first hook of a new character, from Old Bascombe's boat: always the same
 * easy fish, played as any other. It cannot be lost for good, since the next cast has it again.
 */
export const OPENING_CATCH = {
  fishId: 'dock-sprat',
  area: 'lanternquay' as AreaId,
  habitat: 'harbour',
  /** Times as long as usual until it bites. */
  wait: 0.6,
} as const;
