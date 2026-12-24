import { SWELTER } from '@fishly/content';
import { float, step, vec2 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/** What lies higher than this is over the leaf, and is rained on, in metres above the sea. */
const OVER = 7;

type Float = THREE.Node<'float'>;

/**
 * 1 where rain falls at a spot of the world, 0 under the leaf of Swelter and in
 * its Dry Yard. With a height, what lies higher than the leaf is wet all the same.
 */
export function unsheltered(xz: THREE.Node<'vec2'>, y?: Float): Float {
  let dry: Float = float(0);
  for (const { x, z, halfX, halfZ } of SWELTER.shelters) {
    const out = xz.sub(vec2(x, z)).div(vec2(halfX, halfZ)).length();
    dry = dry.max(step(out, 1));
  }
  return float(1).sub(y ? dry.mul(step(y, OVER)) : dry);
}
