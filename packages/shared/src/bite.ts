import { type Behaviour, RARITY_IDS, type RarityId } from '@fishly/content';
import type { CatchRules } from '@fishly/content/secret';
import { stream } from './random.ts';

/**
 * What the wait and the bite show a player before the fight. Server only:
 * both read the secret half of the data.
 */

/**
 * The hint a bite gives: all the browser is told about the fish until the
 * reveal, but for how rare it is (`biteRarity`). `splash` is 1 for a light fish, 2 for a middling one and 3 for a
 * heavy one. `motion` is the way the bobber moves, which is the first way
 * the fish fights.
 */
export interface Tell {
  splash: 1 | 2 | 3;
  motion: Behaviour;
}

export function tellOf(grams: number, behaviours: readonly Behaviour[], rules: CatchRules): Tell {
  const [small, big] = rules.splashGrams;
  const motion = behaviours[0];
  if (!motion) throw new Error('A fish needs at least one behaviour to give a tell');
  return { splash: grams < small ? 1 : grams < big ? 2 : 3, motion };
}

/** The first rarity that a bite tells of. */
const TOLD_FROM: RarityId = 'rare';

/**
 * How rare the fish is, as the bite tells it, or nothing for a plain one. The page has a mark
 * and a sound for each. It is sent with the bite and never sooner, to its player alone.
 */
export const biteRarity = (rarity: RarityId): RarityId | undefined =>
  RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(TOLD_FROM) ? rarity : undefined;

/**
 * Milliseconds that the next bite comes later for a fish that was let go: what is left of
 * the time that a fight usually takes. The bite says how rare the fish is, so it must not pay
 * to leave the plain ones, nor to hook them and drop the line. Whoever fought it out owes nothing.
 */
export const waryFor = (onLineMs: number, { bite }: CatchRules): number =>
  Math.max(0, Math.round(bite.wary * 1000 - onLineMs));

/**
 * When the bobber twitches without a fish taking it, in milliseconds after
 * it lands, earliest first. Decided by the cast's seed like everything else.
 * A wait can have none.
 */
export function rollNibbles(seed: number, waitMs: number, rules: CatchRules): number[] {
  const { most, earliest, latest, gapSeconds } = rules.nibbles;
  const random = stream(seed, 'nibbles');
  const count = Math.min(most, Math.floor(random() * (most + 1)));
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    times.push(Math.round((earliest + (latest - earliest) * random()) * waitMs));
  }
  times.sort((a, b) => a - b);
  const kept: number[] = [];
  for (const time of times) {
    const last = kept[kept.length - 1];
    if (last === undefined || time - last >= gapSeconds * 1000) kept.push(time);
  }
  return kept;
}
