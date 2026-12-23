import * as THREE from 'three/webgpu';

const GOOD = 0xf4ead0;
const BAD = 0xd8483a;
const EDGE = 0x1a2028;
/** Where a fish that can be seen would turn to it, and where it would take fright. */
const TEMPTS = 0x7af0a0;
const SCARES = 0xf0a040;

/** A flat shape lying on the water, `over` metres above the one under it. */
function flat(shape: THREE.BufferGeometry, material: THREE.Material, over: number): THREE.Mesh {
  shape.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.y = over;
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * A ring on the water where a cast would land, shown while the cast is
 * charging. Where a cast cannot go it turns red and is crossed out in white, so that
 * nobody has to tell the two by colour. A dark edge keeps it in sight over
 * anything bright, lava above all.
 */
export class AimMark {
  readonly mesh: THREE.Mesh;
  private readonly material = new THREE.MeshBasicNodeMaterial({ color: GOOD });
  private readonly cross = new THREE.Group();

  constructor() {
    const edge = new THREE.MeshBasicNodeMaterial({ color: EDGE });
    const pale = new THREE.MeshBasicNodeMaterial({ color: GOOD });
    this.mesh = flat(new THREE.RingGeometry(0.17, 0.5, 8), edge, 0);
    this.mesh.add(flat(new THREE.RingGeometry(0.26, 0.41, 8), this.material, 0.015));
    // Along the island's own axes, which the first camera sees as an X.
    for (const turn of [0, Math.PI / 2]) {
      const bar = new THREE.Group();
      bar.add(flat(new THREE.PlaneGeometry(1.7, 0.5), edge, 0.03));
      bar.add(flat(new THREE.PlaneGeometry(1.5, 0.24), pale, 0.045));
      bar.rotation.y = turn;
      this.cross.add(bar);
    }
    this.mesh.add(this.cross);
    this.mesh.visible = false;
  }

  /** `says`: what a shadow in the water would make of it. A larger ring than usual means yes, a smaller one no. */
  show(x: number, y: number, z: number, good: boolean, says?: 'takes' | 'flees' | 'nothing'): void {
    this.mesh.position.set(x, y, z);
    const over = says === 'takes' ? TEMPTS : says === 'flees' ? SCARES : GOOD;
    this.material.color.setHex(good ? over : BAD);
    this.mesh.scale.setScalar(says === 'takes' ? 1.45 : says === 'flees' ? 0.75 : 1);
    this.cross.visible = !good;
    this.mesh.visible = true;
  }

  hide(): void {
    this.mesh.visible = false;
  }
}
