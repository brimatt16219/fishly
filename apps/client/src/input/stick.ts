/** How far the thumb stick must be pushed, as a share of its reach, before it counts. */
export const DEAD_ZONE = 0.2;

/** A push on the thumb stick: x to the right, y up the screen, length from 0 to 1. */
export interface Push {
  x: number;
  y: number;
}

/**
 * Turns where the thumb is into a push.
 *
 * `dx` and `dy` are the thumb's distance from the stick's centre, in screen
 * units with y pointing down. `reach` is how far the stick travels. A thumb
 * resting near the centre gives no push, so a light touch does not walk the
 * character; from there the push grows evenly to 1 at full reach.
 */
export function stickPush(dx: number, dy: number, reach: number, deadZone = DEAD_ZONE): Push {
  const distance = Math.hypot(dx, dy);
  if (!(reach > 0) || distance <= reach * deadZone) return { x: 0, y: 0 };
  const strength = Math.min(1, (distance / reach - deadZone) / (1 - deadZone));
  return { x: (dx / distance) * strength || 0, y: (-dy / distance) * strength || 0 };
}

/** Where to draw the stick's knob: under the thumb, but never further out than its reach. */
export function knobOffset(dx: number, dy: number, reach: number): { x: number; y: number } {
  const distance = Math.hypot(dx, dy);
  if (distance <= reach || distance === 0) return { x: dx, y: dy };
  return { x: (dx / distance) * reach, y: (dy / distance) * reach };
}
