import * as THREE from 'three/webgpu';

const GOOD = 0xf4ead0;
const BAD = 0xd8483a;
/** Where a fish that can be seen would turn to it, and where it would take fright. */
const TEMPTS = 0x7af0a0;
const SCARES = 0xf0a040;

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

  /** `says`: what a shadow in the water would make of it. A larger ring than usual means yes, a smaller one no. */
  show(x: number, y: number, z: number, good: boolean, says?: 'takes' | 'flees' | 'nothing'): void {
    this.mesh.position.set(x, y, z);
    const over = says === 'takes' ? TEMPTS : says === 'flees' ? SCARES : GOOD;
    this.material.color.setHex(good ? over : BAD);
    this.mesh.scale.setScalar(says === 'takes' ? 1.45 : says === 'flees' ? 0.75 : 1);
    this.mesh.visible = true;
  }

  hide(): void {
    this.mesh.visible = false;
  }
}
