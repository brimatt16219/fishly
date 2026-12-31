import { float, instanceIndex, mix, mx_noise_float, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { PALETTE } from '../models/palette';

type FloatNode = THREE.Node<'float'>;

/** The foot of a fall, in metres. */
export interface Foot {
  x: number;
  y: number;
  z: number;
  width: number;
  /** How far the water has dropped. */
  high: number;
}

/** It moves on the same twelve steps a second as sparks do. */
const STEPS = 12;

/**
 * Mist at the feet of high falls: low, wide and thin. It is see-through by pattern, as sparks
 * are, thickest where the water comes down and gone before one can say where it ends.
 */
export class FallMist {
  readonly mesh: THREE.InstancedMesh;
  private readonly seconds = uniform(0);
  private readonly matrix = new THREE.Matrix4();
  private readonly spot = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly size = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private facing = Number.NaN;

  constructor(private readonly feet: readonly Foot[]) {
    const material = new THREE.MeshBasicNodeMaterial();
    const t = this.seconds;
    const across = uv().x.sub(0.5).mul(2);
    const high = uv().y;
    const own = float(instanceIndex).mul(7.3);
    // Billows that rise slowly and drift to both sides from the water.
    const billow = (scale: number, pace: number): FloatNode =>
      mx_noise_float(
        vec3(
          across
            .abs()
            .mul(scale)
            .sub(t.mul(pace * 0.6)),
          high.mul(scale * 0.8).sub(t.mul(pace)),
          own.add(t.mul(0.11)),
        ),
      ) as unknown as FloatNode;
    const cloud = billow(2.6, 0.32).mul(0.42).add(billow(6, 0.5).mul(0.2));
    const near = float(1).sub(across.mul(across));
    // As high as a heap that sinks away to its sides.
    const heap = near.sub(high.mul(1.25)).add(cloud).mul(1.15);
    material.colorNode = mix(
      tone(PALETTE.cloudBlue),
      tone(PALETTE.cloudWhite),
      heap.sub(0.15).mul(1.6).clamp(0, 1),
    );
    material.maskNode = heap.clamp(0, 0.86).greaterThan(bayerThreshold());
    // Drawn after the sea, and kept out of the outlines, as sparks are.
    material.transparent = true;
    material.depthWrite = false;
    const plane = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    this.mesh = new THREE.InstancedMesh(plane, material, feet.length);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.raycast = () => {};
    this.mesh.name = 'mist of the falls';
  }

  /** `facing` is the way the camera looks from, in radians. */
  update(seconds: number, facing: number): void {
    this.seconds.value = Math.floor(seconds * STEPS) / STEPS;
    if (facing === this.facing) return;
    this.facing = facing;
    this.turn.setFromAxisAngle(this.up, facing);
    this.feet.forEach(({ x, y, z, width, high }, i) => {
      // A little before the water, so that its foot stands in the mist.
      const before = 0.9;
      this.spot.set(x + Math.sin(facing) * before, y - 0.15, z + Math.cos(facing) * before);
      this.size.set(width * 1.3 + 2 + high * 0.09, 1.3 + high * 0.085, 1);
      this.mesh.setMatrixAt(i, this.matrix.compose(this.spot, this.turn, this.size));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const tone = (hex: THREE.ColorRepresentation) =>
  uniform(new THREE.Color(hex)) as unknown as THREE.Node<'vec3'>;
