import type { AreaId, CloakroomRules } from '@fishly/content';
import type { RodEnchants } from './altar.ts';

/**
 * The Cloakroom on Tidelight Knoll (task 5.73.8): which whispers of a player hang there,
 * and which of them came up with a fish. Kept as a quest without an end.
 */
export const CLOAKS_RECORD = 'old-whispers';

export interface Cloaks {
  /** Enchants that a rod of theirs gave up for another, by id. */
  hung: readonly string[];
  /** Those of them that they met again in the pool, in the order in which they did. */
  met: readonly string[];
}

const MET = '+';

/** What was kept of it. Whatever is no enchant any more is left out. */
export function readCloaks(found: readonly string[], enchants: ReadonlySet<string>): Cloaks {
  const met = found.flatMap((one) => (one.startsWith(MET) ? [one.slice(MET.length)] : []));
  const hung = found.filter((one) => !one.startsWith(MET));
  const known = (ids: readonly string[]) => [...new Set(ids)].filter((id) => enchants.has(id));
  return { hung: known([...hung, ...met]), met: known(met) };
}

export const cloaksFound = ({ hung, met }: Cloaks): string[] => [
  ...hung.filter((id) => !met.includes(id)),
  ...met.map((id) => MET + id),
];

/** With more of them on their pegs: the same thing again if there is nothing new. */
export function hangUp(had: Cloaks, ids: readonly string[]): Cloaks {
  const more = [...new Set(ids)].filter((id) => !had.hung.includes(id));
  return more.length > 0 ? { ...had, hung: [...had.hung, ...more] } : had;
}

/** What the altar drew for a player and no rod of theirs wears: for those who drew before the room kept count. */
export function givenUp(
  drawn: readonly string[],
  worn: Readonly<Record<string, RodEnchants>>,
): string[] {
  const on = new Set(Object.values(worn).flatMap(({ first, second }) => [first, second]));
  return drawn.filter((id) => !on.has(id));
}

/** The whisper that comes up with a fish: one that was not met yet while there is any. `roll` is from 0 up to 1. */
export function comesUp({ hung, met }: Cloaks, roll: number): string | undefined {
  const fresh = hung.filter((id) => !met.includes(id));
  const from = fresh.length > 0 ? fresh : hung;
  return from[Math.min(from.length - 1, Math.floor(roll * from.length))];
}

/** The pool for somebody whose whispers swim in it, or do not. Any other water stays as it is. */
export function cloakWater<W extends { area: AreaId; habitat: string }>(
  { area, habitat, swimming }: Pick<CloakroomRules, 'area' | 'habitat' | 'swimming'>,
  water: W,
  swims: boolean,
): W {
  if (!swims || water.area !== area || water.habitat !== habitat) return water;
  return { ...water, habitat: swimming };
}
