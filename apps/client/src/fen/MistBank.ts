import { SEA } from '@fishly/content';
import { length, mx_noise_float, positionWorld, step, uniform, vec2, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { Rgb } from '../sky/dayCycle';
import { SEEN_FAR } from '../view/seen';
import { FEN_AT } from './look';

const [MIST] = SEA.mists;
/** The bank lies between these distances from the island's middle. */
const INSIDE = 72;
const OUTSIDE = MIST?.edge ?? 122;
/** Its flat layers: how high each lies, how full it is, and which way it drifts, in metres a second. */
const LAYERS = [
  { height: 0.45, full: 0.62, drift: [0.22, 0.1] },
  { height: 1.5, full: 0.5, drift: [-0.16, 0.2] },
  { height: 2.9, full: 0.34, drift: [0.12, -0.24] },
  { height: 4.6, full: 0.12, drift: [-0.26, -0.08] },
] as const;
/** How much of what is behind one layer hides. */
const HIDES = 0.5;
/** Farther from the bank than this it is out of every picture. */
const SEEN_WITHIN = SEEN_FAR;
/** The mist parts this far round a boat with a light, in metres. */
const PARTS = 14;

/**
 * The bank of mist round Mistmere Fen: from outside a low hill with nothing
 * in it. Flat torn sheets lie one over another and drift apart, each pixel
 * mist or not. They part round a boat that carries a light.
 */
export class MistBank {
  readonly group = new THREE.Group();
  private readonly seconds = uniform(0);
  private readonly color = uniform(new THREE.Color());
  /** Where the mist parts: the middle and how far. */
  private readonly clear = uniform(new THREE.Vector3(0, 0, 0));
  private parted = 0;

  constructor() {
    const ring = new THREE.RingGeometry(INSIDE - 6, OUTSIDE + 4, 64, 1);
    ring.rotateX(-Math.PI / 2);
    LAYERS.forEach(({ height, full, drift }, i) => {
      const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
      const at = positionWorld.xz;
      const far = length(at.sub(vec2(FEN_AT.x, FEN_AT.z)));
      // Full in the middle of the bank, torn away at both edges.
      const middle = (INSIDE + OUTSIDE) / 2;
      const across = far
        .sub(middle)
        .abs()
        .div((OUTSIDE - INSIDE) / 2);
      const body = across.mul(across).mul(-1.25).add(full);
      const moved = at.add(this.seconds.mul(vec2(...drift)));
      const torn = mx_noise_float(
        vec3(moved.mul(vec2(0.055, 0.12)), this.seconds.mul(0.02).add(i * 9)),
      ).add(mx_noise_float(moved.mul(vec2(0.22, 0.4)).add(i * 17)).mul(0.3));
      const open = length(at.sub(this.clear.xy)).sub(this.clear.z).div(6).clamp(-1, 0);
      material.maskNode = step(0, body.add(torn).add(open.mul(2.4)));
      material.colorNode = this.color.mul(1 - i * 0.03 + (i % 2) * 0.06);
      material.opacity = HIDES;
      const mesh = new THREE.Mesh(ring, material);
      mesh.position.set(FEN_AT.x, height, FEN_AT.z);
      mesh.renderOrder = 4 + i;
      mesh.frustumCulled = false;
      this.group.add(mesh);
    });
    this.group.visible = false;
  }

  /** `light` is the light that falls on it, `lit` whether the player's boat carries a lantern. */
  update(
    seconds: number,
    delta: number,
    at: { x: number; z: number },
    color: Rgb,
    light: THREE.Color,
    lit: boolean,
  ): void {
    const far = Math.hypot(at.x - FEN_AT.x, at.z - FEN_AT.z);
    this.group.visible = far < OUTSIDE + SEEN_WITHIN;
    if (!this.group.visible) return;
    this.seconds.value = seconds;
    this.color.value.setRGB(...color, THREE.SRGBColorSpace).multiply(light);
    // In the village it keeps its distance; at sea only a light parts it.
    const wanted = lit ? PARTS : 0;
    this.parted += (wanted - this.parted) * Math.min(1, delta * 1.5);
    this.clear.value.set(at.x, at.z, this.parted);
  }
}
