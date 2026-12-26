import type { Crate } from '@fishly/content';

/**
 * What is in a crate of looks for one player, and what comes out of it. The page works
 * out the same odds that the room draws by, from the same numbers, so what is shown
 * before a crate is bought is what is so. Nothing comes out twice.
 */

type Has = (thing: string) => boolean;

/** What is left in a crate for somebody who has these things, with how likely each is now: together 1. */
export function oddsOf(crate: Crate, has: Has, opened: number): { thing: string; share: number }[] {
  const left = crate.holds.filter(({ thing }) => !has(thing));
  if (isSure(crate, has, opened)) {
    return left.map(({ thing }) => ({ thing, share: thing === crate.best ? 1 : 0 }));
  }
  const all = left.reduce((sum, { weight }) => sum + weight, 0);
  return left.map(({ thing, weight }) => ({ thing, share: weight / all }));
}

/** Whether the next one has the best of it for certain. `opened`: crates of this kind they opened before. */
export const isSure = (crate: Crate, has: Has, opened: number): boolean =>
  !has(crate.best) && opened + 1 >= crate.sure;

/** What comes out of the next one, by a roll from 0 up to 1. Nothing out of one that is empty for them. */
export function drawFrom(crate: Crate, has: Has, opened: number, roll: number): string | undefined {
  let left = roll;
  const odds = oddsOf(crate, has, opened).filter(({ share }) => share > 0);
  for (const { thing, share } of odds) {
    left -= share;
    if (left < 0) return thing;
  }
  return odds.at(-1)?.thing;
}
