import type { Content } from '@fishly/content/secret';
import { type Catch, type CatchConditions, rollCatch } from './catch.ts';
import { stream, streamSeed } from './random.ts';

/** Fish that come some other way than on the line, or beside it. Server only: it reads the catch tables. */

/**
 * The second fish that gear may bring up with the first: another roll of the same
 * cast, from a seed of its own, or nothing.
 */
export function rollSecond(
  content: Content,
  conditions: CatchConditions,
  chance: number,
  seed: number,
): Catch | undefined {
  if (stream(seed, 'second')() >= chance) return undefined;
  return rollCatch(content, conditions, streamSeed(seed, 'second fish'));
}
