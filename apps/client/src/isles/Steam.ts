import { instancedDynamicBufferAttribute } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { SPARK_STEP } from '../effects/Sparks';
import { faceted, ToonMaterial } from '../render/toon';

interface Puff {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  life: number;
  /** Its size as it comes out, and as it goes. */
  from: number;
  to: number;
  turn: number;
}

/** One puff to let go. Sizes are half widths in metres, speeds metres a second. */
export type PuffOf = Omit<Puff, 'age' | 'turn'>;

/** From this share of its life on, a puff thins out. */
const THINS = 0.5;
/** The share of its speed a puff loses each second. */
const DRAG = 0.35;

/**
 * Steam: round pale puffs that rise, swell and thin out by a pattern of whole
 * pixels. They move on the same twelve steps a second as sparks do.
 */
export class Steam {
  readonly mesh: THREE.InstancedMesh;
  private readonly puffs: Puff[] = [];
  private readonly left: Float32Array;
  private readonly leftOf: THREE.InstancedBufferAttribute;
  private readonly matrix = new THREE.Matrix4();
  private readonly spot = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly size = new THREE.Vector3();
  private waited = 0;

  constructor(
    private readonly most: number,
    color: number,
  ) {
    this.left = new Float32Array(most);
    this.leftOf = new THREE.InstancedBufferAttribute(this.left, 1);
    this.leftOf.setUsage(THREE.DynamicDrawUsage);
    const left = instancedDynamicBufferAttribute(
      this.leftOf,
      'float',
    ) as unknown as THREE.Node<'float'>;
    const material = new ToonMaterial({ color });
    material.maskNode = left.greaterThan(bayerThreshold());
    // Drawn after the sea, as sparks are.
    material.transparent = true;
    this.mesh = new THREE.InstancedMesh(
      faceted(new THREE.IcosahedronGeometry(1, 1)),
      material,
      most,
    );
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.raycast = () => {};
  }

  add(puff: PuffOf): void {
    if (this.puffs.length >= this.most) this.puffs.shift();
    this.puffs.push({ ...puff, age: 0, turn: Math.random() * Math.PI });
  }

  update(delta: number): void {
    this.waited += delta;
    if (this.waited < SPARK_STEP) return;
    const step = Math.min(this.waited, 0.25);
    this.waited = 0;
    const slows = 1 - DRAG * step;
    for (const puff of this.puffs) {
      puff.age += step;
      puff.x += puff.vx * step;
      puff.y += puff.vy * step;
      puff.z += puff.vz * step;
      puff.vx *= slows;
      puff.vz *= slows;
    }
    for (let i = this.puffs.length - 1; i >= 0; i--) {
      if ((this.puffs[i]?.age ?? 0) >= (this.puffs[i]?.life ?? 0)) this.puffs.splice(i, 1);
    }
    this.puffs.forEach(({ x, y, z, age, life, from, to, turn }, i) => {
      const share = age / life;
      const size = from + (to - from) * Math.sqrt(share);
      this.matrix.compose(
        this.spot.set(x, y, z),
        this.turn.setFromAxisAngle(this.up, turn),
        this.size.set(size, size * 0.85, size),
      );
      this.mesh.setMatrixAt(i, this.matrix);
      this.left[i] = Math.min(1, (1 - share) / (1 - THINS));
    });
    this.mesh.count = this.puffs.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.leftOf.needsUpdate = true;
  }
}
