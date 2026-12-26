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
  uniform,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import { poolShape, rippleRings } from '../water/Pools';

/**
 * The two waters of Old Daylight that are like no other. The lake is the last
 * light of the old world: it gives light and takes none, and sinks and rises with
 * the evening. The tar lies in black sheets with a skin that shines and hardly moves.
 */

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;

const colour = (paint: Paint): Vec3Node => {
  const { r, g, b } = new THREE.Color(PALETTE[paint]);
  return vec3(r, g, b);
};

/** The clock both run by. */
export const seconds = uniform(0);
/** How high the light stands, 0 to 1, and how far in a breath has come over the water, from its rim: below 0 for none. */
export const strength = uniform(1);
export const breathLine = uniform(-1);

const inward = (): FloatNode => attribute('inward', 'float') as unknown as FloatNode;

/** How far from the bank each band of the light begins, in metres. */
const BANDS = [0.6, 2.4, 5.2, 9] as const;

function lightMaterial(): THREE.MeshBasicNodeMaterial {
  const material = new THREE.MeshBasicNodeMaterial();
  const { xz } = positionWorld;
  const time = seconds as unknown as FloatNode;
  const from = inward().add(mx_noise_float(vec3(xz.mul(0.34), time.mul(0.09))).mul(0.9));
  // Palest at its bank, and gold in its deep.
  const ramp: readonly Paint[] = [
    'sparkWhite',
    'sparkWhite',
    'lampPaper',
    'oddGold',
    'choirGoldPale',
  ];
  let water: Vec3Node = colour(ramp[0] ?? 'sparkWhite');
  BANDS.forEach((band, i) => {
    water = mix(water, colour(ramp[i + 1] ?? 'sunGold'), step(band, from));
  });
  // Slow shapes of a deeper gold go round in it.
  const shapes = step(
    0.3,
    mx_noise_float(vec3(xz.mul(vec2(0.16, 0.24)).add(time.mul(0.05)), time.mul(0.05))),
  );
  water = mix(water, colour('emberGold'), shapes.mul(0.3).mul(step(BANDS[1], from)));
  const net = step(abs(mx_noise_float(vec3(xz.mul(0.7), time.mul(0.14)))), 0.03);
  const bars = step(fract(xz.y.mul(4).add(xz.x.mul(1.5).floor().mul(0.37))), 0.3).mul(
    step(0.26, mx_noise_float(vec3(xz.mul(vec2(0.5, 1.2)).add(time.mul(0.1)), time.mul(0.08)))),
  );
  const breath = step(abs(inward().sub(breathLine)), 0.55);
  const shine = net.mul(0.5).max(bars.mul(0.6)).max(rippleRings()).max(breath);
  const lit = mix(water, colour('sparkWhite'), shine);
  // As it goes down it goes from the middle outwards, and its edge is the last of it, in three flat steps.
  const low = float(1).sub(strength);
  const dark = step(0.12, low)
    .mul(step(float(9).sub(low.mul(5)), from))
    .add(step(0.42, low).mul(step(float(6).sub(low.mul(3.4)), from)))
    .add(step(0.72, low).mul(step(float(3).sub(low.mul(1.6)), from)))
    .div(3);
  const sunk = mix(lit, colour('stormSlate').mul(0.5), dark.mul(0.92));
  material.colorNode = sunk;
  glows(material, sunk.mul(float(0.2).add(strength.mul(0.12))));
  return material;
}

function tarMaterial(): ToonMaterial {
  const material = new ToonMaterial();
  const { xz } = positionWorld;
  const time = seconds as unknown as FloatNode;
  const from = inward().add(mx_noise_float(xz.mul(0.8)).mul(0.3));
  let tar: Vec3Node = mix(colour('blackSandLight'), colour('blackSand'), step(0.35, from));
  tar = mix(tar, colour('wreckTar'), step(1.1, from));
  // A skin in folds, and long flat lights on it that go nowhere.
  const folds = step(abs(mx_noise_float(vec3(xz.mul(0.42), time.mul(0.02)))), 0.045);
  const lights = step(fract(xz.y.mul(2).add(xz.x.mul(0.7).floor().mul(0.31))), 0.34).mul(
    step(0.34, mx_noise_float(vec3(xz.mul(vec2(0.22, 0.6)), time.mul(0.035)))),
  );
  tar = mix(tar, colour('stormSlate'), folds.mul(0.55));
  tar = mix(tar, colour('stormSlateTop'), lights);
  tar = mix(
    tar,
    colour('emberMid'),
    step(0.44, mx_noise_float(vec3(xz.mul(0.3).add(9), time.mul(0.02))))
      .mul(folds)
      .mul(0.8),
  );
  material.colorNode = mix(tar, colour('ashDark'), rippleRings().mul(0.7));
  return material;
}

/** The surfaces of some pools, all of one kind. */
export function surface(pools: readonly Pool[], kind: 'light' | 'tar'): THREE.Group {
  const group = new THREE.Group();
  const material = kind === 'light' ? lightMaterial() : tarMaterial();
  for (const pool of pools) {
    const mesh = new THREE.Mesh(poolShape(pool), material);
    mesh.receiveShadow = kind === 'tar';
    mesh.raycast = () => {};
    group.add(mesh);
  }
  return group;
}
