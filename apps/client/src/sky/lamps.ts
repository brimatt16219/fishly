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

export type LampLevel = ReturnType<typeof createLampLevel>;

export interface Lamps {
  /** One light per lantern. */
  lights: readonly THREE.PointLight[];
  level: LampLevel;
}
