import {
  float,
  instancedDynamicBufferAttribute,
  length,
  mx_noise_float,
  positionWorld,
  uv,
  vec2,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';
import { waveHeight } from '../water/waves';

/** The most patches of foam at once, over all boats. Older ones are reused first. */
const MOST = 240;
/** The colour of the foam along the shore, in `Water`. */
const FOAM: readonly number[] = [0xf4fbf6];
/** How far over the waves foam lies, so the sea is not drawn through it. */
const OVER = 0.03;

interface Patch {
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** Metres across at first, and once it has spread. */
  from: number;
  to: number;
  age: number;
  life: number;
  /** Its colours, from the freshest to the oldest. */
  colors: readonly number[];
  alive: boolean;
}

/**
 * The white water a boat leaves behind it: round patches of foam lying on
 * the waves, which spread, open into holes and are gone. Every pixel is foam
 * or not, with nothing in between. Only a picture.
 */
export class Wake {
  readonly mesh: THREE.InstancedMesh;
  /** The share of foam drawn, 0 to 1. Lower quality leaves less. */
  share = 1;

  private readonly patches: Patch[] = Array.from({ length: MOST }, () => ({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    from: 0,
    to: 0,
    age: 0,
    life: 1,
    colors: FOAM,
    alive: false,
  }));
  private readonly left = new Float32Array(MOST);
  private readonly leftAttribute: THREE.InstancedBufferAttribute;
  private readonly matrix = new THREE.Matrix4();
  private readonly hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly paints = new Map<number, THREE.Color>();
  private next = 0;
  private skipped = 0;

  constructor() {
    this.leftAttribute = new THREE.InstancedBufferAttribute(this.left, 1);
    this.leftAttribute.setUsage(THREE.DynamicDrawUsage);
    const left = instancedDynamicBufferAttribute(
      this.leftAttribute,
      'float',
    ) as unknown as THREE.Node<'float'>;
    const material = new ToonMaterial({ color: 0xffffff });
    // Foam breaks up along a pattern that lies still on the sea, so patches
    // that overlap join into one, and holes open in it as it thins.
    const fromMiddle = length(uv().sub(vec2(0.5))).mul(2);
    const pattern = mx_noise_float(positionWorld.xz.mul(vec2(3.1, 3.1)))
      .mul(0.5)
      .add(0.5);
    material.maskNode = left.mul(float(1).sub(fromMiddle.mul(fromMiddle))).greaterThan(pattern);
    // Counted as see-through only so that it is drawn after the sea.
    material.transparent = true;
    material.depthWrite = false;
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(plane, material, MOST);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    for (let i = 0; i < MOST; i++) {
      this.mesh.setMatrixAt(i, this.hidden);
      this.mesh.setColorAt(i, this.paint(FOAM[0] ?? 0));
    }
    this.mesh.visible = false;
  }

  private paint(hex: number): THREE.Color {
    let color = this.paints.get(hex);
    if (!color) {
      color = new THREE.Color(hex);
      this.paints.set(hex, color);
    }
    return color;
  }

  /** Leaves a patch at a spot, drifting at a speed, spreading from one width to another. */
  add(
    x: number,
    z: number,
    vx: number,
    vz: number,
    from: number,
    to: number,
    life: number,
    colors = FOAM,
  ): void {
    this.skipped += this.share;
    if (this.skipped < 1) return;
    this.skipped -= 1;
    const patch = this.patches[this.next];
    this.next = (this.next + 1) % MOST;
    // Colour is seen as it thins, so it is given longer for that.
    if (colors.length > 1) life *= 1.5;
    if (patch) Object.assign(patch, { x, z, vx, vz, from, to, life, colors, age: 0, alive: true });
  }

  update(delta: number, seconds: number): void {
    let any = false;
    this.patches.forEach((patch, i) => {
      if (!patch.alive) return;
      patch.age += delta;
      if (patch.age >= patch.life) {
        patch.alive = false;
        this.mesh.setMatrixAt(i, this.hidden);
        return;
      }
      any = true;
      const slow = Math.max(0, 1 - delta * 1.4);
      patch.vx *= slow;
      patch.vz *= slow;
      patch.x += patch.vx * delta;
      patch.z += patch.vz * delta;
      const t = patch.age / patch.life;
      const across = patch.from + (patch.to - patch.from) * Math.sqrt(t);
      const y = waveHeight(patch.x, patch.z, seconds) + OVER;
      this.matrix.makeScale(across, 1, across).setPosition(patch.x, y, patch.z);
      this.mesh.setMatrixAt(i, this.matrix);
      this.left[i] = 1 - t;
      const { colors } = patch;
      const step = Math.min(colors.length - 1, Math.floor(t * 2.4 * colors.length));
      this.mesh.setColorAt(i, this.paint(colors[step] ?? 0));
    });
    // One more drawing after the last is gone would show nothing.
    this.mesh.visible = any;
    if (!any) return;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.leftAttribute.needsUpdate = true;
  }
}
