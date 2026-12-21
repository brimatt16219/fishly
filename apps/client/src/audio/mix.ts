/**
 * The arithmetic of the mix: volume steps to loudness, and how a sound
 * elsewhere on the island is heard from where the player stands.
 */

/** Volume steps run from 0 (silent) to this. */
export const VOLUME_STEPS = 10;

/**
 * The gain for a volume step. Ears hear loudness roughly by ratios, so the
 * steps follow a square curve: half way is a quarter of the power, which
 * sounds about half as loud.
 */
export function stepGain(step: number): number {
  const share = Math.max(0, Math.min(VOLUME_STEPS, Math.round(step))) / VOLUME_STEPS;
  return share * share;
}

/** Within this many metres another player's sound is heard at full strength. */
export const NEAR = 4;
/** Beyond this many metres it is not heard at all. */
export const FAR = 26;

/** How loud a sound this far away is heard, from 1 to 0, easing off smoothly. */
export function falloff(distance: number): number {
  if (distance <= NEAR) return 1;
  if (distance >= FAR) return 0;
  const t = 1 - (distance - NEAR) / (FAR - NEAR);
  return t * t * (3 - 2 * t);
}

/**
 * Where a sound sits between the left and right speakers, from -1 to 1,
 * given the camera's rightward direction on the ground. It never goes all the
 * way to one side, which sounds odd on headphones.
 */
export function panFor(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  rightX: number,
  rightZ: number,
): number {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const length = Math.hypot(dx, dz);
  if (length < 0.5) return 0;
  const along = (dx * rightX + dz * rightZ) / length;
  return Math.max(-0.7, Math.min(0.7, along * 0.7));
}
