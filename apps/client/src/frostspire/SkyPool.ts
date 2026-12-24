import { type Corner, FROST } from '@fishly/content';
import {
  abs,
  float,
  floor,
  fract,
  length,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  uniform,
  uniformArray,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { glows } from '../render/glow';
import { inSteps } from '../render/light';

type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;
const MOST_RINGS = 6;
const RING_SECONDS = 2.6;

const color = (hex: number): THREE.UniformNode<'color', THREE.Color> =>
  uniform(new THREE.Color(hex)) as unknown as THREE.UniformNode<'color', THREE.Color>;

/**
 * The pool in the titan's palm, into which the sky has melted: night, whatever
 * the hour, with stars that lie in it and do not move as one walks. While the
 * lantern burns the northern lights are in it as well.
 */
export class SkyPool {
  readonly mesh: THREE.Mesh;
  private readonly seconds = uniform(0);
  private readonly lit = uniform(0);
  private readonly rings = uniformArray(
    Array.from({ length: MOST_RINGS }, () => new THREE.Vector4(0, 0, -1000, 1)),
  );
  private next = 0;

  constructor(outline: readonly Corner[], y: number) {
    const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(Math.PI / 2);
    const material = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    material.transparent = true;
    const shown = this.build();
    material.colorNode = shown;
    glows(material, shown.mul(float(0.16).add(this.lit.mul(0.3))) as unknown as Vec3Node);
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.y = y;
    this.mesh.name = 'melted sky';
  }

  ring(x: number, z: number): void {
    (this.rings.array[this.next] as THREE.Vector4).set(x, z, this.seconds.value, 1);
    this.next = (this.next + 1) % MOST_RINGS;
  }

  update(seconds: number, lit: number): void {
    this.seconds.value = seconds;
    this.lit.value = lit;
  }

  private build(): Vec3Node {
    const t = this.seconds;
    const xz = positionWorld.xz as unknown as Vec2Node;
    const chance = (at: Vec2Node, salt: number): FloatNode =>
      fract(sin(at.x.mul(12.9898).add(at.y.mul(78.233)).add(salt)).mul(43758.5453));
    const { x, z } = FROST.lantern.hangs;
    const away = length(xz.sub(vec2(x, z)));
    let ring: FloatNode = float(0);
    for (let i = 0; i < MOST_RINGS; i++) {
      const one = this.rings.element(i) as unknown as THREE.Node<'vec4'>;
      const age = t.sub(one.z);
      const left = float(1).sub(age.div(RING_SECONDS));
      const off = abs(length(xz.sub(one.xy)).sub(age.mul(1.1)));
      ring = ring.max(step(off, left.mul(0.06).add(0.035)).mul(step(0, age)).mul(step(0, left)));
    }
    // Night in three tones, palest under the lantern.
    const level = away.mul(0.11).add(bayerThreshold().sub(0.5).mul(0.16));
    let sky = mix(color(0x5a6fd6), color(0x2f3f94), step(0.55, level)) as Vec3Node;
    sky = mix(sky, color(0x1c2664), step(0.95, level)) as Vec3Node;
    // A river of small stars across it, and some that are large.
    const river = mx_noise_float(vec3(xz.x.add(xz.y).mul(0.3), xz.x.sub(xz.y).mul(0.12), 4));
    sky = mix(
      sky,
      color(0x7f7ae0),
      step(bayerThreshold().mul(0.7).add(0.16), river).mul(0.5),
    ) as Vec3Node;
    const cell = floor(xz.mul(1.9).add(ring.mul(0.2)));
    const inCell = fract(xz.mul(1.9)).sub(0.5);
    const off = abs(inCell.sub(vec2(chance(cell, 2.1), chance(cell, 7.9)).sub(0.5).mul(0.7)));
    const bright = chance(cell, 5.5);
    const blinks = step(0.14, fract(t.mul(0.11).add(chance(cell, 3.3))));
    const point = step(off.x.max(off.y), 0.065);
    const plus = step(off.x.min(off.y), 0.05)
      .mul(step(off.x.max(off.y), 0.2))
      .mul(step(0.9, bright));
    const star = point.max(plus).mul(step(0.5, bright)).mul(blinks);
    sky = mix(
      sky,
      mix(vec3(1, 0.93, 0.72), vec3(0.92, 0.97, 1), step(0.72, bright)),
      star,
    ) as Vec3Node;
    // The lights, once they are up.
    const wave = mx_noise_float(vec3(xz.x.sub(xz.y).mul(0.24), t.mul(0.12), 1)).mul(1.8);
    const fall = fract(xz.x.add(xz.y).mul(0.16).add(wave.mul(0.4)).add(t.mul(0.03)));
    const rays = mx_noise_float(vec3(xz.x.sub(xz.y).mul(1.1), t.mul(0.16), 7))
      .mul(0.8)
      .add(0.95);
    const curtain = inSteps(float(0.9).sub(fall.mul(1.4)).mul(rays).mul(this.lit).clamp(0, 1), 3);
    const green = mix(vec3(0.35, 0.95, 0.72), vec3(0.66, 0.5, 0.98), step(0.32, fall));
    sky = mix(sky, green, curtain.mul(0.7)) as Vec3Node;
    return mix(sky, vec3(1, 0.95, 0.8), ring.mul(0.7)) as Vec3Node;
  }
}
