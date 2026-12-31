import type { Pool } from '@fishly/content/lanternquay';
import {
  abs,
  attribute,
  float,
  floor,
  length,
  mix,
  mx_noise_float,
  positionWorld,
  step,
  uniform,
  uniformArray,
  uv,
  vec2,
  vec3,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';

/**
 * Lava. It is slow and gives its own light, so it is the same by day and by
 * night: dark plates of crust that drift, part and close, with the fire showing
 * between them in four steps of the palette. Nothing in it is blended, it moves
 * on a clock of its own of a few steps a second, and one material serves every
 * quality level and both renderers.
 *
 * Whatever floats in it lies in a patch it has cooled, dark with a pale edge,
 * so that a bobber of any colour stands out from the glow, by brightness and
 * not by hue.
 */

type FloatNode = THREE.Node<'float'>;
type Vec3Node = THREE.Node<'vec3'>;
type Vec4Node = THREE.Node<'vec4'>;

/** From crust to core. */
const COLORS = {
  crust: PALETTE.bogWood,
  scale: PALETTE.eye,
  warm: PALETTE.roofDark,
  red: PALETTE.paintRed,
  orange: PALETTE.coralOrange,
  core: PALETTE.coralYellow,
  cooled: PALETTE.belowRock,
  rim: PALETTE.ivoryLight,
} as const;

const colour = (hex: number): Vec3Node => {
  const { r, g, b } = new THREE.Color(hex);
  return vec3(r, g, b);
};

/** How many times a second the picture of it changes. */
const BEATS = 8;
/** Rings spread over it at this many metres a second, and are gone after so many seconds. */
const RING_SPEED = 0.55;
const RING_SECONDS = 2.4;
const MOST_RINGS = 8;
/** How many things can lie in it at once: the player's own bobber, and others' near by. */
const MOST_COOLED = 6;
/** How far the cooled patch round a bobber reaches, in metres, and how wide its pale edge is. */
const COOLED = 0.62;
const EDGE = 0.1;
/** How far from the shore of it the crust is thickest, and how much. */
const SHORE = 0.9;
/** The hottest and the coolest it gets: how wide the cracks are, times the usual. */
const HEAT = { throat: 1.12, slowfire: 0.8 } as const;
/** Under a crust it never sets, and in the giant's chest it is always stirred. */
const HEATS: Readonly<Record<string, number>> = {
  'red-cracks': 2.5,
  'banked-fire': 1.15,
  'heart-fire': 1.4,
  'old-fire': 1.25,
  'woken-fire': 1.25,
};

const seconds = uniform(0);
/** How hot it runs just now, times the usual: it glows as the giant breathes out. */
const heat = uniform(1);
/** Its light at night, when it is all there is to see by. */
const dark = uniform(0);
const far = (): THREE.Vector4 => new THREE.Vector4(1e5, 1e5, -1000, 0);
const rings = uniformArray(Array.from({ length: MOST_RINGS }, far));
const cooled = uniformArray(Array.from({ length: MOST_COOLED }, far));
let nextRing = 0;

/** Once a frame: the clock, how hot it runs, and how dark the hour is, 0 to 1. */
export function runLava(time: number, howHot = 1, night = 0): void {
  seconds.value = Math.floor(time * BEATS) / BEATS;
  heat.value = howHot;
  dark.value = night;
}

/** Starts a slow, thick ring in it. */
export function ringLava(x: number, z: number): void {
  (rings.array[nextRing] as THREE.Vector4).set(x, z, seconds.value, 0);
  nextRing = (nextRing + 1) % MOST_RINGS;
}

/** Says where things float in it now. The patch round each grows as `share` goes to 1. */
export function coolLava(spots: readonly { x: number; z: number; share: number }[]): void {
  cooled.array.forEach((slot, i) => {
    const spot = spots[i];
    (slot as THREE.Vector4).set(spot?.x ?? 1e5, spot?.z ?? 1e5, spot?.share ?? 0, 0);
  });
}

let material: THREE.MeshBasicNodeMaterial | undefined;

/** The one material of all lava, made when the first is built. */
export function lavaMaterial(): THREE.MeshBasicNodeMaterial {
  material ??= build();
  return material;
}

function build(): THREE.MeshBasicNodeMaterial {
  const made = new THREE.MeshBasicNodeMaterial();
  const xz = positionWorld.xz;
  const t = seconds;
  const inward = attribute('inward', 'float') as unknown as FloatNode;
  const own = attribute('heat', 'float') as unknown as FloatNode;

  // The plates: where a slow noise passes through nothing there is a crack.
  // A second, finer one bends the cracks so that they fork.
  const bend = mx_noise_float(vec3(xz.mul(0.85).add(vec2(t.mul(0.05), 0)), t.mul(0.05)));
  const plates = mx_noise_float(
    vec3(xz.mul(0.3).add(vec2(t.mul(-0.016), t.mul(0.022))), t.mul(0.025)),
  );
  const away = abs(plates.add(bend.mul(0.34)));
  // Thicker by the shore, where it stands still.
  const shore = float(1).sub(step(inward, float(SHORE).add(bend.mul(0.5))).mul(0.45));

  let ring: FloatNode = float(0);
  for (let i = 0; i < MOST_RINGS; i++) {
    const one = rings.element(i) as unknown as Vec4Node;
    const age = t.sub(one.z);
    const alive = step(0, age).mul(step(age, RING_SECONDS));
    const off = abs(length(xz.sub(one.xy)).sub(age.mul(RING_SPEED)));
    ring = ring.max(step(off, float(0.13).sub(age.mul(0.04))).mul(alive));
  }

  const width = heat.mul(own).mul(shore);
  const within = (reach: number): FloatNode => step(away, width.mul(reach)) as FloatNode;
  const flecks = step(0.2, bend).mul(step(0.26, away));
  let shown: Vec3Node = mix(colour(COLORS.crust), colour(COLORS.scale), flecks) as Vec3Node;
  shown = mix(shown, colour(COLORS.warm), within(0.24)) as Vec3Node;
  shown = mix(shown, colour(COLORS.red), within(0.16)) as Vec3Node;
  shown = mix(shown, colour(COLORS.orange), within(0.095).max(ring)) as Vec3Node;
  const core = within(0.03);
  shown = mix(shown, colour(COLORS.core), core) as Vec3Node;
  let light: Vec3Node = colour(COLORS.orange)
    .mul(within(0.095).max(ring))
    .mul(0.5)
    .add(colour(COLORS.red).mul(within(0.16)).mul(0.2))
    .add(colour(COLORS.core).mul(core).mul(0.4)) as Vec3Node;

  // What it has cooled round a bobber lies over all of that.
  const ragged = floor(bend.mul(4)).mul(0.03);
  for (let i = 0; i < MOST_COOLED; i++) {
    const spot = cooled.element(i) as unknown as Vec4Node;
    const reach = float(COOLED).add(ragged).mul(spot.z);
    const out = length(xz.sub(spot.xy));
    const patch = step(out, reach);
    const edge = patch.mul(step(reach.sub(EDGE), out));
    shown = mix(shown, mix(colour(COLORS.cooled), colour(COLORS.rim), edge), patch) as Vec3Node;
    light = light.mul(float(1).sub(patch)) as Vec3Node;
  }
  made.colorNode = shown;
  glows(made, light.mul(dark.mul(0.55).add(0.3)) as Vec3Node);
  return made;
}

let running: THREE.MeshBasicNodeMaterial | undefined;

/**
 * Lava that runs down a slope: long tongues of it that slide over one another, hottest in the
 * middle. Its shape needs `uv`, across from 0 to 1 and along in metres, so that it runs whichever
 * way the slope goes.
 */
export function runningLava(): THREE.MeshBasicNodeMaterial {
  if (running) return running;
  running = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  const [across, along] = [uv().x, uv().y];
  const middle = float(1).sub(abs(across.sub(0.5)).mul(2));
  const slow = mx_noise_float(vec2(across.mul(5), along.mul(0.16).sub(seconds.mul(0.32))));
  const fine = mx_noise_float(vec2(across.mul(11), along.mul(0.4).sub(seconds.mul(0.55))));
  const hot = middle.mul(0.75).add(slow.mul(0.5)).add(fine.mul(0.28));
  let shown: Vec3Node = mix(colour(COLORS.crust), colour(COLORS.red), step(0.06, hot)) as Vec3Node;
  shown = mix(shown, colour(PALETTE.lavaOrange), step(0.26, hot)) as Vec3Node;
  shown = mix(shown, colour(PALETTE.lavaGold), step(0.74, hot)) as Vec3Node;
  running.colorNode = shown;
  glows(running, shown.mul(step(0.26, hot)).mul(dark.mul(0.4).add(0.22)) as Vec3Node);
  return running;
}

/** How hot a lava runs, by which water it is. */
export const heatOf = ({ habitat }: Pick<Pool, 'habitat'>): number =>
  habitat === 'throat' ? HEAT.throat : (HEATS[habitat ?? ''] ?? HEAT.slowfire);
