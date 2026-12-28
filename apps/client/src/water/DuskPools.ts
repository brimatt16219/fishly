import {
  abs,
  attribute,
  float,
  floor,
  mx_noise_float,
  positionWorld,
  step,
  uniform,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { type Float, lay, overlay, type Vec3 } from '../render/light';

/**
 * Pools that shine after dark, as the sea does where small things live in it.
 * A colour is laid over the water that is there already, in flat bands: bright
 * at the rim, thin in the middle, with a net of light that drifts through. By
 * day the sheet is not drawn at all, so it costs nothing then.
 */

/** How far from its rim each fainter band begins, in metres, and how much covers it there. */
const BANDS = [
  [0, 0.62],
  [0.34, 0.4],
  [1.1, 0.24],
] as const;
/** How much of its light goes to the halo round bright things. */
const HALO = 0.5;
/** How dark it has to be before they begin, and in how many flat steps they come on. */
const FROM = 0.3;
const STEPS = 4;
/** Over the water, in metres. */
const OVER = 0.02;

const lit = uniform(0);
const sheets = new Set<THREE.Mesh>();
let material: THREE.MeshBasicNodeMaterial | undefined;

/** How strongly they shine at a darkness from 0 to 1, in flat steps. */
export function duskShine(dark: number): number {
  const share = Math.max(0, Math.min(1, (dark - FROM) / (1 - FROM)));
  return Math.ceil(share * STEPS) / STEPS;
}

/** Once a frame: how dark the hour is, 0 to 1. */
export function runDusk(dark: number): void {
  const shine = duskShine(dark);
  if (shine === lit.value) return;
  lit.value = shine;
  for (const sheet of sheets) sheet.visible = shine > 0;
}

function build(seconds: Float): THREE.MeshBasicNodeMaterial {
  const made = overlay();
  const inward = attribute('inward', 'float') as unknown as Float;
  const tone = attribute('shine', 'vec3') as unknown as Vec3;
  const xz = positionWorld.xz;
  // A few steps a second, so that whole patches change and nothing crawls.
  const beat = floor(seconds.mul(6)).div(6);
  const wander = mx_noise_float(vec3(xz.mul(0.8), beat.mul(0.14)));
  const from = inward.add(wander.mul(0.35));
  let cover = float(BANDS[0][1]) as Float;
  for (let i = 1; i < BANDS.length; i++) {
    const [at, thick] = BANDS[i] as (typeof BANDS)[number];
    const before = (BANDS[i - 1] as (typeof BANDS)[number])[1];
    cover = cover.sub(step(at, from).mul(before - thick)) as Float;
  }
  const net = step(abs(mx_noise_float(vec3(xz.mul(1.1), beat.mul(0.2)))), 0.05);
  lay(made, tone, cover.max(net.mul(0.6)).mul(lit) as Float, lit.mul(HALO) as Float);
  return made;
}

/** The sheet of light over one pool. It shares the shape of the water under it. */
export function duskSheet(shape: THREE.BufferGeometry, tint: number, seconds: Float): THREE.Mesh {
  const { r, g, b } = new THREE.Color(tint);
  const corners = shape.getAttribute('position').count;
  const tones = new Float32Array(corners * 3);
  for (let i = 0; i < corners; i++) tones.set([r, g, b], i * 3);
  shape.setAttribute('shine', new THREE.BufferAttribute(tones, 3));
  material ??= build(seconds);
  const sheet = new THREE.Mesh(shape, material);
  sheet.position.y = OVER;
  sheet.visible = lit.value > 0;
  sheets.add(sheet);
  return sheet;
}
