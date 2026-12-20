import * as THREE from 'three/webgpu';

const GOOD = 0xf4ead0;
const BAD = 0xd8483a;

/**
 * A ring on the water where a cast would land, shown while the cast is
 * charging. It turns red over ground, where a cast cannot go.
 */
export class AimMark {
  readonly mesh: THREE.Mesh;
  private readonly material = new THREE.MeshBasicNodeMaterial({ color: GOOD });

  constructor() {
    const ring = new THREE.RingGeometry(0.26, 0.4, 8);
    ring.rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(ring, this.material);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
  }

  show(x: number, y: number, z: number, good: boolean): void {
    this.mesh.position.set(x, y, z);
    this.material.color.setHex(good ? GOOD : BAD);
    this.mesh.visible = true;
  }

  hide(): void {
    this.mesh.visible = false;
  }
}
