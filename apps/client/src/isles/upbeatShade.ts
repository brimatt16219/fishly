import { UPBEAT_AT, UPBEAT_SHAPE } from '@fishly/content/lanternquay';
import { atan, float, length, sin, step, vec2 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/**
 * The cloud over the Upbeat, which is only ever seen as its shadow: a ragged round with a hard
 * edge that turns, a round hole in its middle, and three arms in it that are darker still. It
 * is part of the sunlight, so that it lies on water, planks and people alike.
 */

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;

/** How fast it goes round, in radians a second: once in about fifty seconds. */
export const UPBEAT_TURN = 0.126;
/** How much of the sunlight is left under it, and under one of its arms. */
const UNDER = 0.22;
const ARMS = 0.04;

/** What the sunlight at a spot of the world is multiplied by. `seconds` is the running game time. */
export function upbeatShade(xz: Vec2Node, seconds: FloatNode): FloatNode {
  const from = xz.sub(vec2(UPBEAT_AT.x, UPBEAT_AT.z));
  const far = length(from);
  const turned = atan(from.x, from.y).sub(seconds.mul(UPBEAT_TURN));
  // Whole numbers of waves go round, so that its edge closes on itself.
  const edge = sin(turned.mul(5))
    .mul(1.3)
    .add(sin(turned.mul(11)).mul(0.7))
    .add(UPBEAT_SHAPE.edge);
  const hole = sin(turned.mul(3)).mul(0.5).add(UPBEAT_SHAPE.eye);
  const under = step(far, edge).mul(step(hole, far));
  const arm = step(0.15, sin(turned.mul(3).add(far.mul(0.16))));
  return float(1).sub(under.mul(arm.mul(UNDER - ARMS).add(1 - UNDER)));
}
