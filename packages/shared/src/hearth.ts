import type { AreaId, HearthRules } from '@fishly/content';

/**
 * The fire in the cabin of the Rest of Winter, and the pool outside. The room says what
 * there was of each at one moment; what is left of them later follows from that alone.
 */

/** Seconds of wood in the stove, how much of the pool is open, from 0 to 1, and how many seconds ago that was. */
export interface HearthState {
  fuel: number;
  thaw: number;
  ago: number;
}

/** What is left of the fire and the thaw by now. */
export function hearthNow(
  { thaws, freezes }: Pick<HearthRules, 'thaws' | 'freezes'>,
  { fuel, thaw, ago }: HearthState,
): { fuel: number; thaw: number } {
  const burnt = Math.min(fuel, Math.max(0, ago));
  const cold = Math.max(0, ago - fuel);
  const open = Math.min(1, thaw + burnt / thaws);
  return { fuel: fuel - burnt, thaw: Math.max(0, open - cold / freezes) };
}

/** Whether there is room in the stove for an armful. A little of one may be over. */
export function takesWood(
  { armful, most }: Pick<HearthRules, 'armful' | 'most'>,
  fuel: number,
): boolean {
  return most - fuel >= armful / 2;
}

/** How many of the pool's bands are open. */
export function bandsOpen({ bands }: Pick<HearthRules, 'bands'>, thaw: number): number {
  return bands.filter(({ from }) => thaw >= from).length;
}

/** What the pool is at a spot now, and nothing where there is ice. Any other water stays as it is. */
export function hearthWater<W extends { area: AreaId; habitat: string }>(
  rules: HearthRules,
  water: W,
  z: number,
  thaw: number,
): W | undefined {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  const band = rules.bands.filter(({ behind }) => z <= behind).at(-1);
  if (!band) return water;
  return thaw >= band.from ? { ...water, habitat: band.habitat } : undefined;
}
