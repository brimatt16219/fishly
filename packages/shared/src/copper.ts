import type { AreaId, CopperRules } from '@fishly/content';
import { shuffled } from './boss/marks.ts';
import { inside } from './walk.ts';

/**
 * The lightning of Copperwood. When it strikes follows from the hour, which everybody knows;
 * where it strikes only the room knows. It keeps the whole of today and of tomorrow, so that
 * a tree can be heard over midnight too.
 */
export interface CopperClock {
  /** Which strike of the day was the last, from 0 at midnight. */
  strike: number;
  /** Hours since it, and until the next. */
  since: number;
  left: number;
  /** The pool of the struck tree is still awake. */
  awake: boolean;
  /** The next tree is seen to hum, and nobody may guess any more. */
  hums: boolean;
}

/** How a tree sounds: due soon, in a while, or not for a long time. */
export type CopperHeard = 0 | 1 | 2;

export const copperStrikes = ({ clock }: CopperRules): number => Math.round(24 / clock.every);

export function copperAt(rules: CopperRules, hour: number): CopperClock {
  const { every, wakes, hums } = rules.clock;
  const now = ((hour % 24) + 24) % 24;
  // A hair of an hour on, so that a strike at 1.3333 is not still to come at 1.3333.
  const strike = Math.min(copperStrikes(rules) - 1, Math.floor(now / every + 1e-6));
  const since = Math.max(0, now - strike * every);
  const left = every - since;
  return { strike, since, left, awake: since < wakes, hums: left <= hums };
}

/** The trees of a whole day in the order in which they are struck: one round, over and over. `last`: the tree struck before it. */
export function copperDay(rules: CopperRules, random: () => number, last?: number): number[] {
  const all = rules.trees.map((_, i) => i);
  let round = shuffled(random, all);
  // Never the same tree twice running, over midnight either.
  if (round[0] === last) round = [...round.slice(1), ...round.slice(0, 1)];
  return Array.from({ length: copperStrikes(rules) }, (_, i) => round[i % round.length] ?? 0);
}

/** How a tree sounds, by how many strikes away its own is: 1 for the next. */
export function copperHeard({ soon, later }: CopperRules, ahead: number): CopperHeard {
  if (ahead <= soon) return 0;
  return ahead <= later ? 1 : 2;
}

/** The great tree within reach of a spot, by its number: the nearest. */
export function copperTreeAt(
  { trees }: CopperRules,
  spot: { x: number; z: number },
  reach: number,
): number | undefined {
  const away = trees.map(({ x, z }) => Math.hypot(x - spot.x, z - spot.z));
  const nearest = Math.min(...away);
  return nearest <= reach ? away.indexOf(nearest) : undefined;
}

/**
 * What a pool there is now. `struck`: the tree that was struck last. `called`: whoever casts
 * said that it would be that one, and for them it stays awake until the next.
 */
export function copperWater<W extends { area: AreaId; habitat: string }>(
  rules: CopperRules,
  water: W,
  spot: { x: number; z: number },
  now: { struck?: number | undefined; awake: boolean; called: boolean },
): W {
  if (water.area !== rules.area || water.habitat !== rules.quiet) return water;
  const pool = now.struck === undefined ? undefined : rules.trees[now.struck]?.pool;
  if (!pool || !inside(pool.outline, spot.x, spot.z)) return water;
  if (now.called) return { ...water, habitat: rules.called };
  return now.awake ? { ...water, habitat: rules.woken } : water;
}
