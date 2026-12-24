import { bool, float, positionWorld, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';

/** Metres to each side of the player's middle, and over and under it, kept clear of what would hide them. */
const WIDE = 0.75;
const TALL = 1.15;
/** How high over a player's feet their middle is. */
const MIDDLE = 0.95;
/** Nothing lower than this over their feet is cut away, so the deck and its rails stay whole. */
const KEEPS = 0.75;

/**
 * Cuts an oval hole in the boat the player is aboard, where its sails or its
 * house stand between them and the camera. Shadows stay whole. It is worked
 * out in the world, not on the screen, so the sea mirrors it too.
 */
export function cutaway(): {
  /** Cuts a boat, or makes it whole again. */
  apply(boat: THREE.Object3D, on: boolean): void;
  round(player: THREE.Vector3, toCamera: THREE.Vector3): void;
  /** Which pixels are left out, for a surface of another kind. */
  hides: THREE.Node<'bool'>;
} {
  const middle = uniform(new THREE.Vector3(0, -100, 0));
  const toCamera = uniform(new THREE.Vector3(0, 0.6, 0.8));
  const material = new ToonMaterial({ vertexColors: true });
  const from = positionWorld.sub(vec3(middle));
  const along = from.dot(vec3(toCamera));
  const aside = from.sub(vec3(toCamera).mul(along));
  // Across the screen is level, and square to the way the camera looks.
  const flat = vec3(toCamera).xz.normalize();
  const across = aside.x.mul(flat.y).sub(aside.z.mul(flat.x));
  const wide = across.mul(across);
  const tall = aside.dot(aside).sub(wide);
  const hides = along
    .greaterThan(0.45)
    .and(
      wide
        .div(WIDE * WIDE)
        .add(tall.div(TALL * TALL))
        .lessThan(1),
    )
    .and(positionWorld.y.greaterThan(middle.y.sub(float(MIDDLE - KEEPS))));
  material.maskNode = hides.not();
  material.maskShadowNode = bool(true);
  const whole = new Map<THREE.Mesh, THREE.Material>();
  return {
    hides: hides as unknown as THREE.Node<'bool'>,
    apply(boat, on) {
      boat.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        if (on) {
          const own = child.material as THREE.Material;
          if (!(own instanceof ToonMaterial) || own === material) return;
          whole.set(child, own);
          child.material = material;
        } else {
          const own = whole.get(child);
          if (own) child.material = own;
          whole.delete(child);
        }
      });
    },
    round(player, camera) {
      middle.value.copy(player);
      middle.value.y += MIDDLE;
      toCamera.value.copy(camera);
    },
  };
}
