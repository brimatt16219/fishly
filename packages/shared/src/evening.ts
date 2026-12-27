import type { AreaId, EveningRules, EveningStone } from '@fishly/content';

/**
 * The tune of Everybody's Evening. Which stones play the room says; when each of their notes
 * sounds follows from its clock, so that every page plays the same bar at the same moment.
 */
const STEPS = 16;

/** Whether the band is up at this hour, from dusk and past midnight. */
export function bandPlays({ band }: EveningRules, hour: number): boolean {
  const now = ((hour % 24) + 24) % 24;
  return (now >= band.from && now < band.to) || now + 24 < band.to;
}

/** The stone that one stands on, by its number. */
export function partAt(
  { stones, on }: EveningRules,
  spot: { x: number; z: number },
): number | undefined {
  const at = stones.findIndex(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) <= on);
  return at < 0 ? undefined : at;
}

/** The water round the pier while so many parts play. */
export function eveningHabitat({ quiet, crowds }: EveningRules, parts: number): string {
  return crowds.filter((crowd) => parts >= crowd.parts).at(-1)?.habitat ?? quiet;
}

export function eveningWater<W extends { area: AreaId; habitat: string }>(
  rules: EveningRules,
  water: W,
  parts: number,
): W {
  if (water.area !== rules.area || water.habitat !== rules.quiet) return water;
  const habitat = eveningHabitat(rules, parts);
  return habitat === water.habitat ? water : { ...water, habitat };
}

/** The number of the step at a moment of the room's clock, counted from its beginning. */
export const eveningStep = ({ step }: EveningRules, now: number): number => Math.floor(now / step);

/** The note that a stone plays on a step, in half tones, or nothing. */
export function noteOf(
  { roots }: EveningRules,
  stone: EveningStone,
  step: number,
): number | undefined {
  const inBar = ((step % STEPS) + STEPS) % STEPS;
  const found = stone.steps.find(([at]) => at === inBar);
  if (!found) return undefined;
  const bars = roots.length;
  const root = roots[((Math.floor(step / STEPS) % bars) + bars) % bars] ?? 0;
  // A tune stays on the notes of the key: only what holds it up moves with the root.
  const moves = stone.voice === 'bass' || stone.voice === 'strum' || stone.voice === 'hum';
  return found[1] + (moves ? root : 0);
}
