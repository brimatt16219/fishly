import { renderGroup, uniform } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/**
 * How brightly the lamps burn, from 0 by day to 1 at night. One value is
 * shared by the lantern lights, the lamp glass and lit windows, so they all
 * come on together.
 */
export function createLampLevel() {
  return uniform(0).setGroup(renderGroup);
}

/** Where a lamp shines from, and of what colour if not a lantern's. */
export type LampSpot = THREE.Vector3 & { color?: number };

export type LampLevel = ReturnType<typeof createLampLevel>;

export interface Lamps {
  /**
   * The lights that shine on the ground. There are fewer than there are
   * lanterns on a large island, so they are moved to the lanterns nearest
   * the player (see `lightNearest`).
   */
  lights: readonly THREE.PointLight[];
  level: LampLevel;
  /** Where every lantern is. Empty when there is one light per lantern. */
  spots: readonly LampSpot[];
}

/**
 * The `count` lanterns nearest a spot, nearest first, as indices into `spots`.
 */
export function nearestLamps(
  spots: readonly { x: number; z: number }[],
  x: number,
  z: number,
  count: number,
): number[] {
  return spots
    .map((spot, index) => ({ index, far: (spot.x - x) ** 2 + (spot.z - z) ** 2 }))
    .sort((one, other) => one.far - other.far)
    .slice(0, count)
    .map((one) => one.index);
}

/**
 * Moves the lights that are on to the lanterns nearest a spot. A light
 * already at one of those lanterns stays where it is, so nothing flickers.
 */
export function lightNearest(lamps: Lamps, x: number, z: number): void {
  if (lamps.spots.length === 0) return;
  const lit = lamps.lights.filter((light) => light.visible);
  const wanted = nearestLamps(lamps.spots, x, z, lit.length).map(
    (index) => lamps.spots[index] as LampSpot,
  );
  const free = lit.filter((light) => {
    const at = wanted.findIndex((spot) => spot.equals(light.position));
    if (at < 0) return true;
    wanted.splice(at, 1);
    return false;
  });
  free.forEach((light, index) => {
    const spot = wanted[index];
    if (!spot) return;
    light.position.copy(spot);
    light.userData.color = spot.color;
  });
}
