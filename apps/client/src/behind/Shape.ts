import {
  cameraFar,
  cameraNear,
  color,
  float,
  mrt,
  positionView,
  vec4,
  viewZToOrthographicDepth,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { OUTLINE } from '../render/outline';
import { ORDER } from './Houses';

/** The one colour of somebody who is seen through a wall. Their light rim is the outline pass's (`PixelPipeline`). */
const FLAT = '#24335f';
/**
 * Something has to be nearer than they are by this much to count as before them, in metres: the
 * ground they stand on is not, and behind glass their own front is not before their back.
 */
const BEFORE = { flat: 0.3, rim: 0.7 } as const;
/** Drawn after the rest of the world, so that what is laid down by then is all but themselves. */
const LAST = 5;

/**
 * Has somebody shine through what stands before them. `flat`: their shape is drawn once more in
 * one flat colour, only where something of the world is nearer, and themselves over it where
 * nothing is. `rim`: they are seen through glass, and nothing is laid over them but their rim.
 */
export class Shape {
  private readonly material: THREE.MeshBasicNodeMaterial;
  private readonly shades = new Map<THREE.Mesh, THREE.Mesh>();
  /** What the groups of them were ordered by before. */
  private readonly orders = new Map<THREE.Object3D, number>();

  constructor(
    private readonly of: THREE.Object3D,
    private readonly look: 'flat' | 'rim',
  ) {
    const isFlat = look === 'flat';
    const material = new THREE.MeshBasicNodeMaterial({
      side: THREE.DoubleSide,
      depthWrite: false,
      depthFunc: THREE.GreaterDepth,
      transparent: !isFlat,
    });
    this.material = material;
    material.colorNode = color(FLAT);
    // Its colour and its glow are laid on by none, and its mark by all.
    if (!isFlat) material.opacityNode = float(0);
    material.depthNode = viewZToOrthographicDepth(
      positionView.z.add(BEFORE[look]),
      cameraNear,
      cameraFar,
    ) as unknown as THREE.Node<'float'>;
    // It has no sides: all of it says only that it is such a shape.
    material.mrtNode = mrt({ normal: vec4(0, 0, OUTLINE.shape, 1) });
  }

  /** Whether it is drawn. Call often: what they hold or wear may change meanwhile. */
  show(isShown: boolean): void {
    if (!isShown) {
      for (const [mesh, shade] of this.shades) mesh.remove(shade);
      for (const [group, order] of this.orders) group.renderOrder = order;
      this.shades.clear();
      this.orders.clear();
      return;
    }
    const meshes: THREE.Mesh[] = [];
    this.of.traverse((part) => {
      if (this.look === 'flat' && part instanceof THREE.Group && !this.orders.has(part)) {
        this.orders.set(part, part.renderOrder);
        part.renderOrder = LAST;
      }
      if (!(part instanceof THREE.Mesh) || part.material === this.material) return;
      if ((part.material as THREE.Material).transparent || this.shades.has(part)) return;
      meshes.push(part);
    });
    for (const mesh of meshes) {
      const shade = new THREE.Mesh(mesh.geometry, this.material);
      // Before themselves, in the same group, or after the glass they stand behind.
      shade.renderOrder = this.look === 'flat' ? -1 : ORDER + 2;
      shade.layers.mask = mesh.layers.mask;
      shade.raycast = () => {};
      mesh.add(shade);
      this.shades.set(mesh, shade);
    }
  }

  /** Something to have the shader made with ahead. */
  sample(): THREE.Object3D {
    let found: THREE.Mesh | undefined;
    this.of.traverse((part) => {
      if (part instanceof THREE.Mesh && !(part.material as THREE.Material).transparent)
        found ??= part;
    });
    return new THREE.Mesh(found?.geometry ?? new THREE.BoxGeometry(), this.material);
  }
}
