import {
  abs,
  attribute,
  cos,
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
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';

/**
 * The sky that lies under the edge in the Bay of Stars, and that one fishes in: night in flat
 * bands, drifts of light that go through it, and three sizes of stars, of which a few always grow
 * and shrink. Nothing is blended, and it gives its own light, the same by day and by night.
 */
type FloatNode = THREE.Node<'float'>;
type Vec2Node = THREE.Node<'vec2'>;
type Vec3Node = THREE.Node<'vec3'>;
type Vec4Node = THREE.Node<'vec4'>;

const NIGHT = [0x120f3d, 0x1b1757, 0x2a2074, 0x3d2c92] as const;
const DRIFTS = [0x553aa8, 0x8352bf, 0xb774cf] as const;
const BEATS = 8;
const RING = { speed: 0.9, seconds: 2.2, most: 8 } as const;
/** Every so many seconds a star falls, and takes so many over it. */
const FALLS = { every: 7, takes: 1.1, long: 4.2, goes: 26 } as const;

const seconds = uniform(0);
const middle = uniform(new THREE.Vector2());
const rings = uniformArray(
  Array.from({ length: RING.most }, () => new THREE.Vector4(1e5, 1e5, -1000, 0)),
);
let nextRing = 0;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** Once a frame while it is seen. */
export function runStars(time: number): void {
  seconds.value = Math.floor(time * BEATS) / BEATS;
}

/** A ring of light spreads from a spot, as from something that has fallen in. */
export function ringStars(x: number, z: number): void {
  (rings.array[nextRing] as THREE.Vector4).set(x, z, seconds.value, 0);
  nextRing = (nextRing + 1) % RING.most;
}

const hash = (cell: Vec2Node, k: number): FloatNode =>
  fract(sin(cell.x.mul(12.9898).add(cell.y.mul(78.233)).add(k)).mul(4375.85));

/** One star in each cell of a grid that has one: a small square with four rays, in metres. */
function starsOf(xz: Vec2Node, size: number, share: number, big: number, k: number): FloatNode {
  const cell = floor(xz.div(size));
  const spot = vec2(hash(cell, k), hash(cell, k + 1))
    .mul(0.6)
    .add(0.2);
  const off = abs(fract(xz.div(size)).sub(spot)).mul(size);
  const own = hash(cell, k + 2);
  // It goes in and out in three steps, each in its own time.
  const wink = floor(
    sin(seconds.mul(own.add(0.5)).add(own.mul(40)))
      .mul(1.5)
      .add(1.5),
  ).div(3);
  const reach = float(big).mul(wink.mul(0.7).add(0.5));
  return step(off.x.add(off.y).add(off.x.mul(off.y).mul(9 / big)), reach).mul(step(own, share));
}

let material: THREE.MeshBasicNodeMaterial | undefined;

export function starMaterial(x: number, z: number): THREE.MeshBasicNodeMaterial {
  middle.value.set(x, z);
  material ??= build();
  return material;
}

function build(): THREE.MeshBasicNodeMaterial {
  const made = new THREE.MeshBasicNodeMaterial({ fog: false });
  const xz = positionWorld.xz as unknown as Vec2Node;
  const inward = attribute('inward', 'float') as unknown as FloatNode;

  // Deeper towards the middle, in bands whose edges wander.
  const wander = mx_noise_float(vec3(xz.mul(0.16), seconds.mul(0.03)));
  const depth = inward.add(wander.mul(3.4));
  let sky: Vec3Node = colour(NIGHT[3]);
  for (const [i, from] of [1.2, 3.6, 7].entries()) {
    sky = mix(sky, colour(NIGHT[(2 - i) as 0 | 1 | 2]), step(from, depth));
  }
  // A river of light goes across it, slowly, in three steps, torn at its edges.
  const at = xz.sub(middle);
  const across = at.y.add(at.x.mul(0.55)).add(sin(at.x.mul(0.11).add(seconds.mul(0.04))).mul(5));
  const torn = mx_noise_float(vec3(xz.mul(0.22).add(vec2(seconds.mul(0.03), 0)), 3.1)).mul(6.5);
  const fine = mx_noise_float(vec3(xz.mul(0.62), seconds.mul(0.05))).mul(2.2);
  const river = float(7.5).sub(abs(across).add(torn).add(fine));
  sky = mix(sky, colour(DRIFTS[0]), step(0, river));
  sky = mix(sky, colour(DRIFTS[1]), step(3.1, river));
  sky = mix(sky, colour(DRIFTS[2]), step(6, river));

  const small = starsOf(xz, 1.3, 0.55, 0.11, 1);
  const mid = starsOf(xz.add(0.7), 3.1, 0.6, 0.24, 7);
  const large = starsOf(xz.add(1.9), 8.3, 0.75, 0.52, 13);
  const blue = step(0.5, hash(floor(xz.div(3.1)), 31));

  // One falls now and then, down across the river.
  const round = floor(seconds.div(FALLS.every));
  const along = fract(seconds.div(FALLS.every)).mul(FALLS.every / FALLS.takes);
  const way = vec2(cos(float(0.7)), sin(float(0.7)));
  const from = at.sub(
    vec2(hash(vec2(round, 2), 3).sub(0.7).mul(34), hash(vec2(round, 5), 4).sub(0.7).mul(24)),
  );
  const ahead = from.x.mul(way.x).add(from.y.mul(way.y)).sub(along.mul(FALLS.goes));
  const aside = abs(from.x.mul(way.y).sub(from.y.mul(way.x)));
  const trail = step(ahead, 0)
    .mul(step(-FALLS.long, ahead))
    .mul(step(aside, ahead.div(FALLS.long).add(1).mul(0.14)))
    .mul(step(along, 1));

  let ring: FloatNode = float(0);
  for (let i = 0; i < RING.most; i++) {
    const one = rings.element(i) as unknown as Vec4Node;
    const age = seconds.sub(one.z);
    const alive = step(0, age).mul(step(age, RING.seconds));
    const off = abs(length(xz.sub(one.xy)).sub(age.mul(RING.speed)));
    ring = ring.max(step(off, 0.09).mul(alive));
  }
  // Light lies along the broken edge.
  const edge = step(inward, wander.mul(0.25).add(0.22));

  let lit: Vec3Node = sky;
  lit = mix(lit, colour(PALETTE.dreamLilac), small);
  lit = mix(lit, mix(colour(PALETTE.dreamSeamHot), colour(PALETTE.dreamWaterPale), blue), mid);
  lit = mix(lit, colour(PALETTE.dreamSeamHot), large.max(trail));
  lit = mix(lit, colour(PALETTE.dreamRockPale), ring.max(edge));
  made.colorNode = lit;
  glows(made, lit.mul(large.max(trail).max(mid).mul(0.6).add(0.1)));
  return made;
}
