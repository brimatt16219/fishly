import { BEHAVIOURS } from '@fishly/content';
import type { Tell } from './bite.ts';

/**
 * Two shadows under one bobber, for the rod that asks which of them is to have the bait
 * (`GearGives.asks`). Of each no more is said than any bite says: how big it is, and how it moves.
 * Others near are told in one number, as they are of everything else that a rod does.
 */
export interface TwoShadows {
  tells: readonly [Tell, Tell];
  /** Which of them has the bait for now. */
  chosen: 0 | 1;
}

const SIZES = 3;
const ONE = SIZES * BEHAVIOURS.length;
/** There is no choice any more: one has bitten, or the line is in. */
export const TWO_GONE = 0;

const inOne = ({ splash, motion }: Tell): number =>
  splash - 1 + SIZES * Math.max(0, BEHAVIOURS.indexOf(motion));

function outOf(n: number): Tell | undefined {
  const motion = BEHAVIOURS[Math.floor(n / SIZES)];
  const splash = (n % SIZES) + 1;
  if (!motion || (splash !== 1 && splash !== 2 && splash !== 3)) return undefined;
  return { splash, motion };
}

export const twoInOne = ({ tells: [left, right], chosen }: TwoShadows): number =>
  1 + chosen + 2 * (inOne(left) + ONE * inOne(right));

/** What a number says, or nothing if there is no choice, or it says nothing. */
export function twoOutOf(n: number): TwoShadows | undefined {
  if (!Number.isInteger(n) || n <= TWO_GONE) return undefined;
  const both = Math.floor((n - 1) / 2);
  const [left, right] = [outOf(both % ONE), outOf(Math.floor(both / ONE))];
  return left && right ? { tells: [left, right], chosen: (n - 1) % 2 === 0 ? 0 : 1 } : undefined;
}
