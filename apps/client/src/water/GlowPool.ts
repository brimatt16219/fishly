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
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';

/**
 * Water that is the lamp of the room it is in: whole, in flat bands from a pale
 * rim to a deep middle, with light moving over it. It takes no light from anything, so it is the brightest thing in a dark
 * room at every quality level, and a bobber always shows on it.
 */

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** How far from its rim each darker band begins, in metres. */
const BANDS = [0.42, 1.15, 2.1] as const;
/** How much of its light a pool gives to the halo round bright things. */
const HALO = 0.34;

const made = new Map<string, THREE.MeshBasicNodeMaterial>();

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
  const water: Vec3Node = mix(colour(rim), colour(deep), depth.div(BANDS.length));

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
