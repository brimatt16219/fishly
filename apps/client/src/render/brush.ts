import { float, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';

/** Leaves within this of a player's feet are brushed aside, by so much for each metre of their height, up to a height. */
const BRUSH = { within: 1.35, by: 0.42, high: 1.3 } as const;

type Vec3 = THREE.Node<'vec3'>;

const feet = uniform(new THREE.Vector3(0, -500, 0));

/** Where the player is, who brushes leaves aside. Call every frame. */
export function brushedBy(player: THREE.Vector3): void {
  feet.value.copy(player);
}

/**
 * How far a leaf is brushed aside by a player who walks through its plant,
 * which stands at `base`. To be added to where the leaf is.
 */
export function brushed(base: Vec3, height: THREE.Node<'float'>): Vec3 {
  const away = base.xz.sub(vec3(feet).xz);
  const far = away.length().max(0.08);
  const near = float(1).sub(far.div(BRUSH.within)).clamp(0, 1);
  const level = base.y.sub(vec3(feet).y).abs().lessThan(1).select(float(1), float(0));
  const by = near
    .mul(height.clamp(0, BRUSH.high))
    .mul(BRUSH.by)
    .mul(level)
    .mul(height.lessThan(BRUSH.high * 2).select(float(1), float(0)));
  const way = away.div(far);
  return vec3(way.x.mul(by), by.mul(-0.35), way.y.mul(by));
}
