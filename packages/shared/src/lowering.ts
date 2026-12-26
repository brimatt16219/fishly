import type { AreaId, QuarryLedge, QuarryRules } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * The quarry of the Lowering. The room keeps how many fish have been landed there since
 * dawn, and nothing else: how high the water stands, which ledges are dry and what the
 * water is follow from that and the hour, for the room and for every page alike.
 */

/** Whether the water is on its way back up at this hour. */
export function isFilling({ fills }: Pick<QuarryRules, 'fills'>, hour: number): boolean {
  return hour >= fills.from && hour < fills.until;
}

/** How many fingers it is down. Before dawn that goes back to none, bit by bit. */
export function fingersDown(
  { fingers, fills }: Pick<QuarryRules, 'fingers' | 'fills'>,
  landed: number,
  hour: number,
): number {
  const down = Math.min(fingers, Math.max(0, landed));
  if (!isFilling({ fills }, hour)) return down;
  return down * (1 - (hour - fills.from) / (fills.until - fills.from));
}

/** How high the water stands. */
export function quarryLevel(rules: QuarryRules, landed: number, hour: number): number {
  const { brim, low, fingers } = rules;
  return brim - (fingersDown(rules, landed, hour) * (brim - low)) / fingers;
}

const isDry = ({ clear }: QuarryRules, ledge: QuarryLedge, level: number): boolean =>
  level <= ledge.y - clear;

/** The ledges out of the water, by the ids of the ways that lead down to them. */
export function dryLedges(rules: QuarryRules, landed: number, hour: number): string[] {
  const level = quarryLevel(rules, landed, hour);
  return rules.ledges.filter((ledge) => isDry(rules, ledge, level)).map(({ id }) => id);
}

/** The lowest ledge that a spot lies on or within, or -1 outside the pit. Each lies within the one before. */
function ledgeAt({ ledges }: QuarryRules, x: number, z: number): number {
  return ledges.filter(({ outline }) => inside(outline, x, z)).length - 1;
}

/**
 * What the quarry's water is at a spot now, and nothing over dry stone. Any other water
 * stays as it is.
 */
export function quarryWater<W extends { area: AreaId; habitat: string }>(
  rules: QuarryRules,
  water: W,
  spot: { x: number; z: number },
  landed: number,
  hour: number,
): W | undefined {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  const ledge = rules.ledges[ledgeAt(rules, spot.x, spot.z)];
  if (!ledge) return undefined;
  const isDeep = inside(rules.sump, spot.x, spot.z);
  if (!isDeep && isDry(rules, ledge, quarryLevel(rules, landed, hour))) return undefined;
  const down = fingersDown(rules, landed, hour);
  const deepest = rules.waters.filter(({ from }) => down >= from).at(-1);
  return deepest ? { ...water, habitat: deepest.habitat } : water;
}

/**
 * Where the water sets down somebody who stands where it has come back to: at the head
 * of the stair of the highest ledge that is wet, which is always dry. Nothing for
 * whoever stands dry already.
 */
export function carriedTo(
  rules: QuarryRules,
  spot: { x: number; z: number },
  landed: number,
  hour: number,
): { x: number; z: number } | undefined {
  const level = quarryLevel(rules, landed, hour);
  const at = ledgeAt(rules, spot.x, spot.z);
  return rules.ledges.slice(0, at + 1).find((ledge) => !isDry(rules, ledge, level))?.head;
}

/** Whether a dawn lies between two looks at the clock, however it got from one to the other. */
export function dawnPassed(
  { fills }: Pick<QuarryRules, 'fills'>,
  before: number,
  now: number,
): boolean {
  if (now < before) return now >= fills.until || before < fills.until;
  return before < fills.until && now >= fills.until;
}
