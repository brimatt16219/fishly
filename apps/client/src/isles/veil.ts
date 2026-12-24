import { float, positionWorld, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { opensAt } from '../render/giveWay';
import { ToonMaterial } from '../render/toon';

/** How high over a player's feet their middle is. */
const MIDDLE = 0.95;

/**
 * The surface of something big that hangs between a player and the camera,
 * such as a cloud or a stone finger. It is cut away in a
 * clean round about the player, so that whoever is under it is always seen.
 */
export class Veil {
  readonly material: ToonMaterial;
  private readonly middle = uniform(new THREE.Vector3(0, -100, 0));
  private readonly toCamera = uniform(new THREE.Vector3(0, 0.6, 0.8));

  /** Clear within `reach` metres of the player on the screen. */
  constructor(reach: number) {
    this.material = new ToonMaterial({ vertexColors: true });
    const from = positionWorld.sub(vec3(this.middle));
    const along = from.dot(vec3(this.toCamera));
    const aside = from.sub(vec3(this.toCamera).mul(along)).length();
    // What is behind the player hides nothing.
    const far = along.greaterThan(0.6).select(aside.sub(reach), float(99));
    opensAt(this.material, far as unknown as THREE.Node<'float'>);
  }

  /** Puts it on every surface of a model that is only painted. What glows keeps its own. */
  cover(model: THREE.Object3D): void {
    model.traverse((part) => {
      if (part instanceof THREE.Mesh && part.material instanceof ToonMaterial) {
        part.material = this.material;
      }
    });
  }

  /** Where the player and the camera are. Call every frame. */
  round(player: THREE.Vector3, camera: THREE.Camera): void {
    this.middle.value.copy(player);
    this.middle.value.y += MIDDLE;
    this.toCamera.value.setFromMatrixColumn(camera.matrixWorld, 2);
  }
}
