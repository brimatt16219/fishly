import type { AreaId, EbbRules } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * The tide of Ebb Street. All of it follows from the hour: how high the water stands,
 * whether one may go down, and what there is to cast into, for the room and for every page.
 */

/** Where the sea is on its round: in, on its way out, out, or on its way back. */
export type EbbPhase = 'in' | 'goes' | 'out' | 'comes';

/** How much of its way out the sea has gone, from 0 for all of it there to 1 for a dry street, and which way it goes. */
function ebbed({ tides, takes }: EbbRules, hour: number): { share: number; phase: EbbPhase } {
  for (const { goes, comes } of tides) {
    if (hour >= goes && hour < goes + takes) return { share: (hour - goes) / takes, phase: 'goes' };
    if (hour >= goes + takes && hour < comes) return { share: 1, phase: 'out' };
    if (hour >= comes && hour < comes + takes) {
      return { share: 1 - (hour - comes) / takes, phase: 'comes' };
    }
  }
  return { share: 0, phase: 'in' };
}

export const ebbPhase = (rules: EbbRules, hour: number): EbbPhase => ebbed(rules, hour).phase;

/** How high the water stands. At its lowest it is a hand under the stones. */
export function ebbLevel(rules: EbbRules, hour: number): number {
  const { brim, floor } = rules;
  const low = floor - 0.12;
  return brim - (brim - low) * ebbed(rules, hour).share;
}

/** Whether one may walk in the street: it is no deeper than to the ankles. */
export const isEbbDry = (rules: EbbRules, hour: number): boolean =>
  ebbLevel(rules, hour) <= rules.floor + rules.wade;

/** The stairs that are open, by the ids of their ways. */
export const ebbWays = (rules: EbbRules, hour: number): string[] =>
  isEbbDry(rules, hour) ? rules.stairs.map(({ id }) => id) : [];

/** Whether a spot is in the street, or over it. */
export const inEbb = ({ pit }: EbbRules, x: number, z: number): boolean => inside(pit, x, z);

/** The tub that a line would come down in, by its number. */
export function tubAt({ tubs, tubReach }: EbbRules, x: number, z: number): number | undefined {
  const at = tubs.findIndex((tub) => Math.hypot(tub.x - x, tub.z - z) <= tubReach);
  return at < 0 ? undefined : at;
}

/** Whether somebody stands so near a tub that no cast comes down in it, and theirs has gone past. */
export function isAtRim(
  rules: EbbRules,
  by: { x: number; z: number },
  lands: { x: number; z: number },
): boolean {
  const near = { ...rules, tubReach: rules.tubReach * 2 };
  return tubAt(near, by.x, by.z) !== undefined && tubAt(rules, lands.x, lands.z) === undefined;
}

/**
 * What the water of the street is at a spot now: nothing over dry stones or in a tub that
 * is empty for this player, and any other water as it was.
 */
export function ebbWater<W extends { area: AreaId; habitat: string }>(
  rules: EbbRules,
  water: W,
  spot: { x: number; z: number },
  hour: number,
  taken: readonly number[],
): W | undefined {
  const { area, high, turning, gate, tub } = rules;
  if (water.area !== area || ![high, gate, tub].includes(water.habitat)) return water;
  if (!isEbbDry(rules, hour)) {
    return { ...water, habitat: ebbPhase(rules, hour) === 'in' ? high : turning };
  }
  if (water.habitat === high) return undefined;
  if (water.habitat === gate) return water;
  const at = tubAt(rules, spot.x, spot.z);
  return at === undefined || taken.includes(at) ? undefined : water;
}

/** Where the water sets down whoever stands in the street as it comes back: at the nearer stair. */
export function ebbCarries(
  rules: EbbRules,
  spot: { x: number; z: number },
  hour: number,
): { x: number; z: number } | undefined {
  if (isEbbDry(rules, hour) || !inEbb(rules, spot.x, spot.z)) return undefined;
  const away = ({ head }: EbbRules['stairs'][number]) =>
    Math.hypot(head.x - spot.x, head.z - spot.z);
  const [first, ...rest] = rules.stairs;
  return rest.reduce<typeof first>(
    (best, one) => (best && away(best) <= away(one) ? best : one),
    first,
  )?.head;
}

/** Hours until the stairs next open, and until they shut: 0 for the one that is so already. */
export function ebbTimes(rules: EbbRules, hour: number): { opens: number; shuts: number } {
  const { brim, floor, wade, takes, tides } = rules;
  // Up to its ankles: so far from the end of its way out, and from the start of its way back.
  const share = ((wade + 0.12) / (brim - floor + 0.12)) * takes;
  const until = (goal: number) => (goal - hour + 24) % 24;
  if (isEbbDry(rules, hour)) {
    return { opens: 0, shuts: Math.min(...tides.map(({ comes }) => until(comes + share))) };
  }
  return { opens: Math.min(...tides.map(({ goes }) => until(goes + takes - share))), shuts: 0 };
}

/** How many strokes of its two bells have gone by in this ebb. */
export function ebbBells({ tides, bells }: EbbRules, hour: number): number {
  const tide = tides.find(({ goes, comes }) => hour >= goes && hour < comes);
  return tide ? bells.filter((before) => hour >= tide.comes - before).length : 0;
}
