import type { AreaId, CapRules, SinkingCap } from '@fishly/content';

/**
 * The caps of Toadstools. The room says which way each goes, from how far
 * down and since when; where it lies at a moment follows from that alone, so
 * the room and every page have it at the same height with nothing more sent.
 */

/** Which way a cap goes, how many steps down it was when it began to, and how many seconds ago that was. */
export interface CapMove {
  cap: string;
  steps: number;
  sinks: boolean;
  ago: number;
}

/** How many whole steps down a cap lies now. */
export function stepsDown(
  { most, down, up }: Pick<CapRules, 'most' | 'down' | 'up'>,
  { steps, sinks, ago }: Pick<CapMove, 'steps' | 'sinks' | 'ago'>,
): number {
  const gone = Math.floor(Math.max(0, ago) / (sinks ? down : up));
  return Math.min(most, Math.max(0, sinks ? steps + gone : steps - gone));
}

/** The sinking cap a spot is on, or nothing. Where two touch, the one whose middle is nearer. */
export function capAt(
  { caps }: Pick<CapRules, 'caps'>,
  x: number,
  z: number,
): SinkingCap | undefined {
  const away = (cap: SinkingCap): number => Math.hypot(cap.x - x, cap.z - z) / cap.radius;
  return caps
    .filter((cap) => away(cap) <= 1.03)
    .reduce<SinkingCap | undefined>(
      (best, cap) => (best && away(best) <= away(cap) ? best : cap),
      undefined,
    );
}

/** What the bog is to somebody whose cap lies so many steps down. Any other water stays as it is. */
export function capWater<W extends { area: AreaId; habitat: string }>(
  { area, habitat, waters }: Pick<CapRules, 'area' | 'habitat' | 'waters'>,
  water: W,
  steps: number,
): W {
  if (water.area !== area || water.habitat !== habitat) return water;
  const deepest = waters.filter(({ from }) => steps >= from).at(-1);
  return deepest ? { ...water, habitat: deepest.habitat } : water;
}

/** Somebody on the caps, and how many seconds they have kept still. */
export interface OnCap {
  x: number;
  z: number;
  still: number;
}

/** The caps on which somebody keeps still now, by id. One who moves about beside them changes nothing. */
export function pressedCaps(rules: CapRules, people: Iterable<OnCap>): Set<string> {
  const pressed = new Set<string>();
  for (const { x, z, still } of people) {
    const cap = still >= rules.settles ? capAt(rules, x, z) : undefined;
    if (cap) pressed.add(cap.id);
  }
  return pressed;
}
