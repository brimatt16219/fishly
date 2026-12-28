import type { HalfPintRules, PintCorks } from '@fishly/content';
import type { PintDrift } from './halfPint.ts';

/**
 * A bump that goes through the Corks (`packages/content/src/halfPintCorks.ts`), as page and
 * room both reckon it: a ring that goes out from where it began. That one has begun is the
 * room's to say (`apps/server/src/room/HalfPintCorks.ts`).
 */

interface Spot {
  x: number;
  z: number;
}

/** Where one began, round the middle of the layer, and when, on the room's clock. */
export interface PintBump extends Spot {
  at: number;
}

/** Seconds until all of a bump is over. */
export const pintBumpLasts = ({ runs, goes, wide }: PintCorks): number => (goes + wide) / runs;

/** How far out the edge of the ring is. Nothing before it has begun and once it is over. */
export function pintBumpEdge(corks: PintCorks, bump: PintBump, now: number): number | undefined {
  const since = now - bump.at;
  return since < 0 || since > pintBumpLasts(corks) ? undefined : since * corks.runs;
}

/** The cork that she touches, by its place among them. */
export function pintCorkAt({ spots, touch }: PintCorks, { x, z }: Spot): number | undefined {
  const index = spots.findIndex(([cx, cz]) => Math.hypot(cx - x, cz - z) <= touch);
  return index < 0 ? undefined : index;
}

/** A bump by somebody who goes this way: it begins a little behind them, so that it takes them along. */
export function pintBumpBy(at: PintDrift, now: number): PintBump {
  const pace = Math.hypot(at.vx, at.vz);
  const back = pace > 0.01 ? 1.4 / pace : 0;
  return { x: at.x - at.vx * back, z: at.z - at.vz * back, at: now };
}

/** Whether the ring is passing a spot. */
export function isPintBumped(
  corks: PintCorks,
  bump: PintBump | undefined,
  now: number,
  { x, z }: Spot,
  slack = 0,
): boolean {
  const edge = bump && pintBumpEdge(corks, bump, now);
  if (!bump || edge === undefined) return false;
  const behind = edge - Math.hypot(x - bump.x, z - bump.z);
  return behind >= -slack && behind <= corks.wide + slack;
}

/** One fixed step with the ring, after her own. Whoever lies still is left where they lie. */
export function pintCarried(
  { steps, still }: Pick<HalfPintRules, 'steps' | 'still'>,
  corks: PintCorks,
  radius: number,
  at: PintDrift,
  bump: PintBump | undefined,
  now: number,
): PintDrift {
  if (!bump || Math.hypot(at.vx, at.vz) <= still || !isPintBumped(corks, bump, now, at)) return at;
  const out = Math.hypot(at.x - bump.x, at.z - bump.z);
  if (out < 0.01) return at;
  const share = corks.runs / steps / out;
  const x = at.x + (at.x - bump.x) * share;
  const z = at.z + (at.z - bump.z) * share;
  const far = Math.max(1, Math.hypot(x, z) / radius);
  return { ...at, x: x / far, z: z / far };
}

/** Seconds since the ring has passed a spot. Nothing before that, and where it never comes. */
export function sincePintBump(
  { runs, goes }: Pick<PintCorks, 'runs' | 'goes'>,
  bump: PintBump | undefined,
  now: number,
  { x, z }: Spot,
): number | undefined {
  if (!bump) return undefined;
  const out = Math.hypot(x - bump.x, z - bump.z);
  const since = now - bump.at - out / runs;
  return out > goes || since < 0 ? undefined : since;
}
