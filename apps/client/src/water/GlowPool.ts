import type { Pool } from '@fishly/content/lanternquay';
import {
  abs,
  attribute,
  float,
  fract,
  mix,
  mx_noise_float,
  positionWorld,
  step,
  uniformArray,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';

/**
 * Water that is the lamp of the room it is in: whole, in flat bands from a pale
 * rim to a deep middle, with light moving over it and dark shapes swimming in
 * it. It takes no light from anything, so it is the brightest thing in a dark
 * room at every quality level, and a bobber always shows on it.
 */

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;
type Vec4Node = THREE.Node<'vec4'>;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** How far from its rim each darker band begins, in metres. */
const BANDS = [0.42, 1.15, 2.1] as const;
/** How much of its light a pool gives to the halo round bright things. */
const HALO = 0.34;
/** Half the length and half the width of a shape that swims in it, in metres. */
const SHAPE = { long: 0.52, wide: 0.17 } as const;

interface Swimming {
  shapes: THREE.Vector4[];
  middle: { x: number; z: number };
  roams: { x: number; z: number };
}

const made = new Map<string, THREE.MeshBasicNodeMaterial>();
const swimming: Swimming[] = [];

/** Moves the shapes in every pool on. Set once a frame. */
export function swimInPools(seconds: number): void {
  for (const { shapes, middle, roams } of swimming) {
    shapes.forEach((shape, i) => {
      // Slow loops of two unequal turns, each its own, so that they never keep pace.
      const turn = seconds * (0.11 + 0.023 * i) + i * 2.1;
      const other = turn * 1.37 + i;
      const x = middle.x + Math.cos(turn) * roams.x * (1 - 0.12 * (i % 3));
      const z = middle.z + Math.sin(other) * roams.z * (1 - 0.1 * (i % 2));
      const dx = -Math.sin(turn) * roams.x;
      const dz = Math.cos(other) * 1.37 * roams.z;
      const long = Math.hypot(dx, dz) || 1;
      shape.set(x, z, dx / long, dz / long);
    });
  }
}

/** The surface of one pool that glows. Made once for each, and kept. */
export function glowMaterial(
  pool: Pool,
  seconds: FloatNode,
  rings: FloatNode,
): THREE.MeshBasicNodeMaterial {
  const key = `${pool.outline[0]?.join()} ${pool.y}`;
  const known = made.get(key);
  if (known) return known;
  const { rim, deep, light } = pool.glow ?? { rim: 0xffffff, deep: 0x88ccdd, light: 0xffffff };
  const material = new THREE.MeshBasicNodeMaterial();
  const xz = positionWorld.xz;
  const inward = attribute('inward', 'float') as unknown as FloatNode;
  const drift = mx_noise_float(vec3(xz.mul(0.7), seconds.mul(0.16))).mul(0.3);
  const from = inward.add(drift);
  let depth: FloatNode = float(0);
  for (const band of BANDS) depth = depth.add(step(band, from));
  let water: Vec3Node = mix(colour(rim), colour(deep), depth.div(BANDS.length));

  const count = Math.min(8, pool.shapes ?? 0);
  if (count > 0) {
    const xs = pool.outline.map(([x]) => x);
    const zs = pool.outline.map(([, z]) => z);
    const [left, right] = [Math.min(...xs), Math.max(...xs)];
    const [back, front] = [Math.min(...zs), Math.max(...zs)];
    const shapes = Array.from({ length: count }, () => new THREE.Vector4());
    swimming.push({
      shapes,
      middle: { x: (left + right) / 2, z: (back + front) / 2 },
      roams: { x: (right - left) / 2 - 1.1, z: (front - back) / 2 - 1 },
    });
    const at = uniformArray(shapes);
    let dark: FloatNode = float(0);
    for (let i = 0; i < count; i++) {
      const shape = at.element(i) as unknown as Vec4Node;
      const off = xz.sub(shape.xy);
      const along = off.dot(shape.zw).div(SHAPE.long);
      const across = off.x.mul(shape.w).sub(off.y.mul(shape.z)).div(SHAPE.wide);
      const body = step(along.mul(along).add(across.mul(across)), 1);
      // A tail behind it, which wags.
      const back2 = along.add(1.22);
      const wag = seconds
        .mul(5 + i)
        .sin()
        .mul(0.5);
      const tail = step(abs(back2), 0.3).mul(step(abs(across.sub(wag)), back2.mul(-1.6).add(0.75)));
      dark = dark.max(body).max(tail);
    }
    water = mix(water, colour(deep).mul(0.62), dark.mul(0.85));
  }

  // The bright net that ripples throw, small bars of light, and glints.
  const net = step(abs(mx_noise_float(vec3(xz.mul(0.95), seconds.mul(0.2)))), 0.035);
  const patch = step(
    0.24,
    mx_noise_float(vec3(xz.mul(vec2(0.5, 1.2)).add(seconds.mul(0.13)), seconds.mul(0.1))),
  );
  const bars = step(fract(xz.y.mul(4).add(xz.x.mul(1.5).floor().mul(0.37))), 0.3).mul(patch);
  const edge = step(inward, float(0.09).add(drift.mul(0.2)));
  const shine = net.mul(0.42).max(bars.mul(0.5)).max(edge).max(rings);
  const lit = mix(water, colour(light), shine);
  material.colorNode = lit;
  glows(material, lit.mul(HALO));
  made.set(key, material);
  return material;
}
