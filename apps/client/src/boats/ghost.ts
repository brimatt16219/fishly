import { bool } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';

/** How much of a ship is there that one sees through: the rest is a scatter of holes, one pixel each. */
const THERE = 0.66;

/**
 * Has one see through a ship. It keeps its colours and its light, and what is behind it
 * shows between them; its shadow stays whole, as nobody has told it.
 */
export function thinOut(ship: THREE.Object3D): void {
  const own = new Map<THREE.Material, THREE.Material>();
  ship.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return;
    const shared = part.material as THREE.NodeMaterial;
    let mine = own.get(shared) as THREE.NodeMaterial | undefined;
    if (!mine) {
      mine = shared.clone() as THREE.NodeMaterial;
      mine.maskNode = bayerThreshold().lessThan(THERE);
      mine.maskShadowNode = bool(true);
      own.set(shared, mine);
    }
    part.material = mine;
  });
}
