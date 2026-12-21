import type { Levels } from './types.ts';

/**
 * Level 300 is meant to arrive at roughly 650 hours of active play.
 *
 * `unlocks` will hold trading at 20, the first enchant at 30, charm slots,
 * guild creation at 50 and crafting recipes, each added by the task that
 * builds it. Rods that need a level say so themselves, in `rods.ts`.
 */
export const LEVELS: Levels = { cap: 300, scale: 135, unlocks: [] };
