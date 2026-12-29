import { type District, OLD_PLACES, type SeaRules } from '@fishly/content';

/**
 * What an old save means now that small places are districts of bigger islands
 * (`packages/content/src/districts.ts`). Saves are never rewritten for it: whatever is read
 * from one goes through here, so there is one table and no code for each island.
 */

/** How far past an old place's edge a spot was still its own: a boat at its dock, a trap off its shore. */
const ROUND = 14;

/** The district that an old place at a spot has become, or nothing if there was none, or it still lies there. */
export function districtFrom(
  { districts }: Pick<SeaRules, 'districts'>,
  { x, z }: { x: number; z: number },
): District | undefined {
  return districts.find(({ id }) => {
    const [oldX, oldZ, radius] = OLD_PLACES[id] ?? [0, 0, Number.NEGATIVE_INFINITY];
    return Math.hypot(x - oldX, z - oldZ) <= radius + ROUND;
  });
}

/**
 * A trap as it lies now. One in a water that has gone from its spot with the place lies in the
 * water of the district, a step from the next one, and catches what it always did.
 */
export function carryTrap<
  Trap extends { place: number; area: string; habitat: string; x: number; z: number },
>(
  sea: Pick<SeaRules, 'districts'>,
  waterAt: (x: number, z: number) => { area: string; habitat: string } | undefined,
  trap: Trap,
): Trap {
  const to = districtFrom(sea, trap);
  if (!to) return trap;
  const water = waterAt(trap.x, trap.z);
  if (water?.area === trap.area && water.habitat === trap.habitat) return trap;
  const [x, z] = to.trap ?? [0, 0];
  return { ...trap, x: to.x + x + (trap.place - 1) * 0.8, z: to.z + z };
}
