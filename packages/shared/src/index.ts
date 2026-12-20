/**
 * Rules that the server and the client must agree on. Everything here is
 * deterministic: fixed inputs give fixed outputs, with seeded randomness and
 * no clock.
 */
export {
  type Catch,
  type CatchChance,
  type CatchConditions,
  catchTable,
  rollCatch,
  rollWait,
} from './catch.ts';
export { luckMultiplier, tierChances } from './luck.ts';
export { createRandom, pick, type Random, stream, streamSeed } from './random.ts';
export {
  catchXp,
  type LevelProgress,
  levelAt,
  saleValue,
  xpToNext,
  xpToReach,
} from './reward.ts';
export { DAY_PARTS, hoursIn, timeOfDay } from './time.ts';
export { averageGrams, canHook, type FishSize, type RolledWeight, rollWeight } from './weight.ts';
