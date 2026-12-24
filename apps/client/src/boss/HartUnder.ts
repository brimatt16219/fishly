import { ORROWEN } from '@fishly/content';
import { float, fract, length, mix, sin, step, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';
import type { Float } from './Marks';

const { arena } = ORROWEN;
/** Spots along its body, and metres from one to the next: longer than the lake is wide. */
const JOINTS = 34;
const EVERY = 0.95;
/** Metres a second it goes by itself, and in a charge. */
const SWIMS = 7;
/** How far round the light the snow over it glows, in metres. */
const GLOWS = 4.2;

/** Half its width along the body, from behind the head to the root of the tail. */
const widthAt = (t: number): number =>
  t < 0.12 ? 0.75 + t * 7 : 1.6 * (1 - ((t - 0.12) / 0.88) ** 1.5) + 0.16;

/**
 * Orrowen while it is under the floor: a long dark shape that swims, seen
 * wherever the ice is clear, and the light in its chest, seen through the snow
 * as well. Flat, and laid on the ice, as everything under it is.
 */
export class HartUnder {
  readonly group = new THREE.Group();
  /** Where its light is, in the sea, and the way it goes. */
  readonly at = new THREE.Vector2(arena.x, arena.z);
  heading = 0;
  /** How much of the light shows, 0 to 1, and how much of the shape. */
  readonly light = uniform(0);
  readonly shape = uniform(0);

  private readonly seconds = uniform(0);
  private readonly trail: THREE.Vector2[] = Array.from(
    { length: JOINTS },
    (_, i) => new THREE.Vector2(arena.x, arena.z - i * EVERY),
  );
  private readonly body: THREE.Mesh;
  private readonly head = new THREE.Group();
  private readonly tail: THREE.Mesh;
  private readonly lamp: THREE.Mesh;
  private speed = 0;

  constructor(seen: THREE.Node<'float'>) {
    this.group.name = 'hart under the ice';
    const dark = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    dark.side = THREE.DoubleSide;
    dark.colorNode = vec3(0.055, 0.13, 0.22);
    // Through snow it is no more than a shade of itself.
    const through = seen.max(step(bayerThreshold(), float(0.3)));
    dark.maskNode = through.mul(step(bayerThreshold(), this.shape)).greaterThan(0.5);
    const pale = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    pale.side = THREE.DoubleSide;
    const rime = new THREE.Color(PALETTE.marrowGlow);
    pale.colorNode = vec3(rime.r, rime.g, rime.b);
    pale.maskNode = seen.mul(step(bayerThreshold(), this.shape)).greaterThan(0.5);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(JOINTS * 6), 3).setUsage(THREE.DynamicDrawUsage),
    );
    const index: number[] = [];
    for (let i = 0; i < JOINTS - 1; i++) {
      const at = i * 2;
      index.push(at, at + 1, at + 2, at + 1, at + 3, at + 2);
    }
    geometry.setIndex(index);
    // Along it from the head, in metres, and across, for the lights on its flanks.
    const uvs = Array.from({ length: JOINTS }, (_, i) => [i * EVERY, -1, i * EVERY, 1]).flat();
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    // A row of small cold lights down each flank, that run from its head to its tail.
    const flank = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    flank.side = THREE.DoubleSide;
    const along = uv().x.div(1.9);
    const spot = step(fract(along).sub(0.5).abs(), 0.1).mul(
      step(uv().y.abs().sub(0.62).abs(), 0.13),
    );
    const pulse = step(0.25, sin(along.mul(1.1).sub((this.seconds as unknown as Float).mul(2.6))));
    const lights = spot.mul(step(2.2, uv().x));
    flank.colorNode = mix(
      vec3(0.055, 0.13, 0.22),
      vec3(rime.r, rime.g, rime.b).mul(pulse.mul(0.45).add(0.55)),
      lights,
    );
    flank.maskNode = through
      .max(lights.mul(pulse))
      .mul(step(bayerThreshold(), this.shape))
      .greaterThan(0.5);
    glows(flank, vec3(rime.r, rime.g, rime.b).mul(lights.mul(pulse).mul(0.3)));
    this.body = new THREE.Mesh(geometry, flank);
    this.body.frustumCulled = false;
    this.body.renderOrder = 1;
    this.tail = new THREE.Mesh(tailShape(), dark);
    this.tail.renderOrder = 1;
    const { hide, tips } = headShape();
    const skull = new THREE.Mesh(hide, dark);
    const lit = new THREE.Mesh(tips, pale);
    skull.renderOrder = 1;
    lit.renderOrder = 2;
    this.head.add(skull, lit);

    // The light: a white heart, gold, and a wide scatter of gold over the snow round it.
    const lamp = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    const far = length(uv().sub(0.5)).mul(2 * GLOWS) as unknown as Float;
    const beat = sin((this.seconds as unknown as Float).mul(2.6))
      .mul(0.5)
      .add(0.5)
      .pow(3)
      .mul(0.28)
      .add(0.86);
    const strong = (this.light as unknown as Float).mul(beat);
    const gold = new THREE.Color(PALETTE.lantern);
    const deep = new THREE.Color(PALETTE.sunGold);
    const white = step(far, strong.mul(0.5));
    const core = step(far, strong.mul(1.05));
    const inner = step(far, strong.mul(1.9));
    lamp.colorNode = mix(
      mix(vec3(deep.r, deep.g, deep.b), vec3(gold.r, gold.g, gold.b), inner),
      vec3(1, 0.97, 0.86),
      white,
    );
    const fades = float(1).sub(far.div(strong.mul(GLOWS).max(0.01)));
    const cover = core
      .max(inner.mul(0.66))
      .max(fades.mul(0.5).mul(mix(float(0.7), float(1), seen)));
    lamp.maskNode = cover.mul(step(0.02, strong)).greaterThan(bayerThreshold());
    glows(
      lamp,
      vec3(gold.r, gold.g, gold.b).mul(
        core.mul(0.55).add(inner.mul(0.25)).add(fades.max(0).mul(0.2)),
      ),
    );
    const disc = new THREE.PlaneGeometry(GLOWS * 2, GLOWS * 2).rotateX(-Math.PI / 2);
    this.lamp = new THREE.Mesh(disc, lamp);
    this.lamp.renderOrder = 2;
    this.group.add(this.body, this.tail, this.head, this.lamp);
  }

  /** Lies somewhere at once, its body in a ring round it. */
  put(x: number, z: number): void {
    this.at.set(x, z);
    this.trail.forEach((joint, i) => {
      const angle = i * 0.16;
      joint.set(x + Math.sin(angle) * i * 0.24, z - Math.cos(angle) * i * 0.24);
    });
  }

  /**
   * Swims on towards a spot, and gives how far it still is. `fast` is for a
   * charge. Near the spot it circles slowly, for such a thing never lies still.
   */
  update(
    to: { x: number; z: number },
    options: { delta: number; now: number; fast?: number; light: number; shape: number },
  ): number {
    const { delta, now, fast = SWIMS, light, shape } = options;
    this.seconds.value = now;
    const settle = Math.min(1, delta * 2.2);
    this.light.value += (light - this.light.value) * settle;
    this.shape.value += (shape - this.shape.value) * settle;
    this.group.visible = this.light.value > 0.02 || this.shape.value > 0.02;
    const [dx, dz] = [to.x - this.at.x, to.z - this.at.y];
    const away = Math.hypot(dx, dz);
    const wants = away < 0.4 ? 0.25 : Math.min(fast, 0.6 + away * 2.4);
    this.speed += (wants - this.speed) * Math.min(1, delta * (fast > SWIMS ? 12 : 3.5));
    if (away > 0.05) {
      const way = Math.atan2(dx, dz);
      const turn = Math.atan2(Math.sin(way - this.heading), Math.cos(way - this.heading));
      this.heading += turn * Math.min(1, delta * (fast > SWIMS ? 14 : 3));
      const step = Math.min(away, this.speed * delta);
      this.at.x += (dx / away) * step;
      this.at.y += (dz / away) * step;
    }
    this.follow(now);
    return away;
  }

  /** Every joint keeps its distance from the one before it, so the whole of it runs after the head. */
  private follow(now: number): void {
    const { trail } = this;
    const [first] = trail;
    first?.copy(this.at);
    for (let i = 1; i < JOINTS; i++) {
      const [before, joint] = [trail[i - 1], trail[i]];
      if (!before || !joint) continue;
      const [dx, dz] = [joint.x - before.x, joint.y - before.y];
      const long = Math.hypot(dx, dz) || 1;
      joint.set(before.x + (dx / long) * EVERY, before.y + (dz / long) * EVERY);
    }
    const y = arena.y + 0.022;
    const spots = this.body.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < JOINTS; i++) {
      const [a, b, joint] = [
        trail[Math.max(0, i - 1)],
        trail[Math.min(JOINTS - 1, i + 1)],
        trail[i],
      ];
      if (!a || !b || !joint) continue;
      const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const [nx, nz] = [(b.y - a.y) / long, -(b.x - a.x) / long];
      const t = i / (JOINTS - 1);
      const wide = widthAt(t);
      // It swims, from side to side, more the nearer to the tail.
      const sway = Math.sin(now * 2.4 - i * 0.42) * 0.55 * t;
      spots.setXYZ(i * 2, joint.x + nx * (wide + sway), y, joint.y + nz * (wide + sway));
      spots.setXYZ(i * 2 + 1, joint.x - nx * (wide - sway), y, joint.y - nz * (wide - sway));
      if (i === JOINTS - 1) {
        this.tail.position.set(joint.x + nx * sway, y, joint.y + nz * sway);
        this.tail.rotation.y =
          Math.atan2(b.x - a.x, b.y - a.y) + Math.sin(now * 2.4 - i * 0.42) * 0.3;
      }
    }
    spots.needsUpdate = true;
    this.lamp.position.set(this.at.x, arena.y + 0.05, this.at.y);
    this.head.position.set(this.at.x, y + 0.004, this.at.y);
    this.head.rotation.y = this.heading;
  }
}

/** Flat pieces, each a fan of corners as [x, z], as one shape. */
function flatOf(pieces: readonly (readonly (readonly [number, number])[])[]): THREE.BufferGeometry {
  const positions: number[] = [];
  for (const corners of pieces) {
    for (let i = 1; i < corners.length - 1; i++) {
      for (const corner of [corners[0], corners[i], corners[i + 1]]) {
        const [x, z] = corner ?? [0, 0];
        positions.push(x, 0, z);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/** A limb from one spot to another, so wide at either end. */
function limb(
  [ax, az]: readonly [number, number],
  [bx, bz]: readonly [number, number],
  from: number,
  to: number,
): readonly (readonly [number, number])[] {
  const long = Math.hypot(bx - ax, bz - az) || 1;
  const [nx, nz] = [(bz - az) / long, -(bx - ax) / long];
  return [
    [ax + nx * from, az + nz * from],
    [bx + nx * to, bz + nz * to],
    [bx - nx * to, bz - nz * to],
    [ax - nx * from, az - nz * from],
  ];
}

const tailShape = (): THREE.BufferGeometry =>
  flatOf([
    [
      [0, 0],
      [-2.3, 3.1],
      [-0.9, 2.4],
      [0, 3],
      [0.9, 2.4],
      [2.3, 3.1],
    ],
  ]);

/** Its head and antlers from above, looking to +z, with the light in its chest at the origin. */
function headShape(): { hide: THREE.BufferGeometry; tips: THREE.BufferGeometry } {
  const hide: (readonly (readonly [number, number])[])[] = [
    [
      [-0.62, 1.2],
      [-0.7, 2.3],
      [-0.34, 3.7],
      [0.34, 3.7],
      [0.7, 2.3],
      [0.62, 1.2],
    ],
    limb([0, 0], [0, 1.6], 1.35, 0.6),
  ];
  const tips: (readonly (readonly [number, number])[])[] = [];
  const beam: readonly (readonly [number, number])[] = [
    [0.4, 1.9],
    [1.8, 1.3],
    [3.4, 1.9],
    [4.4, 3.4],
    [4.3, 5],
  ];
  const tines: readonly (readonly [readonly [number, number], readonly [number, number]])[] = [
    [
      [1.8, 1.3],
      [1.7, 3],
    ],
    [
      [3.4, 1.9],
      [3, 3.8],
    ],
    [
      [3.4, 1.9],
      [5.1, 1.2],
    ],
    [
      [4.4, 3.4],
      [6, 3.5],
    ],
    [
      [4.3, 5],
      [3.2, 6.1],
    ],
    [
      [4.3, 5],
      [5, 6.3],
    ],
  ];
  for (const side of [-1, 1]) {
    const at = ([x, z]: readonly [number, number]): readonly [number, number] => [x * side, z];
    beam.slice(1).forEach((to, i) => {
      hide.push(limb(at(beam[i] ?? to), at(to), 0.34 - i * 0.05, 0.3 - i * 0.05));
    });
    for (const [from, to] of tines) {
      hide.push(limb(at(from), at(to), 0.2, 0.13));
      const near: readonly [number, number] = [
        from[0] + (to[0] - from[0]) * 0.72,
        from[1] + (to[1] - from[1]) * 0.72,
      ];
      tips.push(limb(at(near), at(to), 0.14, 0.09));
    }
  }
  return { hide: flatOf(hide), tips: flatOf(tips) };
}
