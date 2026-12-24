import type { Corner } from '@fishly/content';
import type { Pool } from '@fishly/content/lanternquay';
import {
  attribute,
  float,
  floor,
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
import { ToonMaterial } from '../render/toon';

/**
 * A stream: a pool whose water goes somewhere. Its bed is painted by its
 * model, as any pool's is, and drawn here is only what moves, each pixel of it
 * whole or not there: broken lines that run down the stream, quicker in the
 * middle than at the banks, and foam that comes and goes along the edge.
 */

const FOAM = 0xfffdf2;
const LIGHT = 0xd3f5e6;
/** Metres a second in the middle. It is a slow stream. */
const PACE = 0.75;

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** How far down a stream a spot is, and how far to the side of its middle, in metres. */
export function downStream(flow: readonly Corner[], x: number, z: number): [number, number] {
  let best = { off: Number.POSITIVE_INFINITY, along: 0, aside: 0 };
  let passed = 0;
  for (let i = 1; i < flow.length; i++) {
    const [ax, az] = flow[i - 1] as Corner;
    const [bx, bz] = flow[i] as Corner;
    const dx = bx - ax;
    const dz = bz - az;
    const length = Math.hypot(dx, dz) || 1;
    const share = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (length * length)));
    const off = Math.hypot(ax + dx * share - x, az + dz * share - z);
    if (off < best.off) {
      const side = Math.sign(dx * (z - az) - dz * (x - ax)) || 1;
      best = { off, along: passed + length * share, aside: off * side };
    }
    passed += length;
  }
  return [best.along, best.aside];
}

/** Tells every corner of a stream's surface how far down it is, and how far aside. */
export function measureStream(shape: THREE.BufferGeometry, pool: Pool): THREE.BufferGeometry {
  const steps = measureStreamSlowly(shape, pool);
  while (!steps.next().done);
  return shape;
}

/** Corners measured before the game is let draw again. */
const AT_ONCE = 400;

/** The same, a little at a time: a river has thousands of corners. */
export function* measureStreamSlowly(
  shape: THREE.BufferGeometry,
  pool: Pool,
): Generator<void, void> {
  const { flow } = pool;
  const corners = shape.getAttribute('position');
  const down = new Float32Array(corners.count * 2);
  if (flow) {
    for (let i = 0; i < corners.count; i++) {
      down.set(downStream(flow, corners.getX(i), corners.getZ(i)), i * 2);
      if (i % AT_ONCE === AT_ONCE - 1) yield;
    }
  }
  shape.setAttribute('down', new THREE.BufferAttribute(down, 2));
}

/** What moves on running water: foam, and lines that run down it, each 0 or 1. Its shape has to know `down` and `inward`. */
export function streamMarks(
  seconds: FloatNode,
  rings: FloatNode,
): { foam: FloatNode; line: FloatNode } {
  const down = attribute('down', 'vec2') as unknown as THREE.Node<'vec2'>;
  const inward = attribute('inward', 'float') as unknown as FloatNode;
  const wander = mx_noise_float(vec3(positionWorld.xz.mul(0.8), seconds.mul(0.2)));
  // Lines about two pixels wide, each as long as it likes, and none beside another.
  const strand = floor(down.y.mul(5).add(wander.mul(0.9)));
  const chance = fract(sin(strand.mul(78.233)).mul(43758.5453));
  const quick = inward.div(2.4).clamp(0.25, 1).mul(PACE);
  const run = down.x
    .mul(0.42)
    .sub(seconds.mul(quick.mul(0.42)))
    .add(chance.mul(9));
  const line = step(fract(run), chance.mul(0.16).add(0.1))
    .mul(step(0.45, chance))
    .mul(step(0.22, inward));
  const bright = step(fract(run.add(0.03)), 0.07)
    .mul(step(0.72, chance))
    .mul(step(0.3, inward));
  // The bank breaks the water here and there, and what it breaks is carried on.
  const lap = mx_noise_float(vec3(vec2(down.x.mul(1.3).sub(seconds.mul(0.5)), down.y.mul(0.4)), 3));
  const rim = step(inward, float(0.09).add(lap.mul(0.12)));
  return { foam: rim.max(bright).max(rings), line };
}

/** `rings` are the circles that bobbers and splashes leave, as pools draw them. */
export function streamMaterial(seconds: FloatNode, rings: FloatNode): ToonMaterial {
  const material = new ToonMaterial();
  const { foam, line } = streamMarks(seconds, rings);
  material.colorNode = mix(colour(LIGHT), colour(FOAM), foam);
  material.opacityNode = foam.max(line);
  material.alphaTest = 0.5;
  return material;
}
