import type { Pool } from '@fishly/content/lanternquay';
import {
  abs,
  attribute,
  float,
  fract,
  mix,
  mx_noise_float,
  positionWorld,
  sin,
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
/** The same for one that is lit from below: how far in each lighter one begins. */
const DEEPS = [1.8, 4.2, 6.8] as const;
/** How much of its light a pool gives to the halo round bright things. */
const HALO = 0.34;

/** Seconds between one passing of what is down there and the next, and that it takes to go by. */
const PASSES = { every: 54, takes: 20 } as const;
/** Half as long and half as wide as it is, in metres, and how far it goes. */
const HUGE = { long: 7, wide: 1.5, goes: 56 } as const;
const middleOf = ({ outline }: Pool): { x: number; z: number } => ({
  x: outline.reduce((sum, [x]) => sum + x, 0) / outline.length,
  z: outline.reduce((sum, [, z]) => sum + z, 0) / outline.length,
});
/** Something very large that goes by under the water, from west to east: 1 where it is. */
function shadowOf(
  xz: THREE.Node<'vec2'>,
  seconds: FloatNode,
  origin: { x: number; z: number },
): FloatNode {
  const { long, wide, goes } = HUGE;
  const along = fract(seconds.div(PASSES.every)).mul(PASSES.every / PASSES.takes);
  const x = xz.x
    .sub(origin.x)
    .add(goes / 2)
    .sub(along.mul(goes));
  // It bends as it swims: the more, the nearer to its tail.
  const back = x.div(long).negate().add(1).mul(0.5).clamp(0, 1.6);
  const bend = sin(x.mul(0.42).add(seconds.mul(1.5)))
    .mul(back)
    .mul(0.7);
  const z = xz.y.sub(origin.z).add(bend);
  const body = step(x.div(long).pow2().add(z.div(wide).pow2()), 1);
  const tail = step(abs(x.add(long + 0.9)), 1.3).mul(
    step(abs(z), x.add(long).negate().mul(0.85).add(0.25)),
  );
  const fins = step(abs(x.sub(2)), 0.9).mul(step(abs(z), x.sub(2).mul(-0.9).add(2.1)));
  return body.max(tail).max(fins).mul(step(along, 1));
}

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
  const isThin = pool.glow?.from === 'thin';
  const isDeep = pool.glow?.from === 'deep';
  let water: Vec3Node = mix(colour(rim), colour(deep), depth.div(BANDS.length));
  if (isThin) {
    const shelf = step(0.3, from).add(step(0.8, from)).mul(0.5);
    water = mix(mix(colour(deep), colour(light), 0.34), colour(deep), shelf);
  }
  if (isDeep) {
    let shine: FloatNode = float(0);
    for (const band of DEEPS) shine = shine.add(step(band, from));
    const below = mix(colour(deep).mul(0.6), colour(light), shine.mul(0.1));
    water = mix(below, below.mul(0.42), shadowOf(xz, seconds, middleOf(pool)));
  }

  // The bright net that ripples throw, small bars of light, and glints.
  const net = step(abs(mx_noise_float(vec3(xz.mul(0.95), seconds.mul(0.2)))), 0.035);
  const patch = step(
    0.24,
    mx_noise_float(vec3(xz.mul(vec2(0.5, 1.2)).add(seconds.mul(0.13)), seconds.mul(0.1))),
  );
  const bars = step(fract(xz.y.mul(4).add(xz.x.mul(1.5).floor().mul(0.37))), 0.3).mul(patch);
  const edge = step(inward, float(0.09).add(drift.mul(0.2)));
  const quiet = isThin || isDeep ? 0.5 : 1;
  const shine = net
    .mul(0.42 * quiet)
    .max(bars.mul(0.5 * quiet))
    .max(edge.mul(quiet))
    .max(rings);
  const lit = mix(water, colour(light), shine);
  material.colorNode = lit;
  glows(material, lit.mul(HALO));
  made.set(key, material);
  return material;
}
