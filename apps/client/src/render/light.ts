import { float, floor, fract, positionGeometry, sin, step, uniform, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from './glow';

/*
 * How light, mist and shade are laid over the picture: blended in a few flat steps with a
 * hard edge to each. A pattern of dots there reads as a net (the owner, 2026-12-24).
 */

export type Float = THREE.Node<'float'>;
export type Vec3 = THREE.Node<'vec3'>;

/** How far out a round of light goes, as a share of its reach, and how much covers what is there. */
export type Ring = readonly [out: number, cover: number];

/** Light that lies on something, in three rings: a bright middle and two that are fainter. */
export const POOL: readonly Ring[] = [
  [0.36, 0.55],
  [0.66, 0.21],
  [0.98, 0.07],
];

/** The share from 0 to 1 in so many flat steps, the outermost of them nothing. */
export const inSteps = (share: Float, steps: number): Float =>
  floor(share.mul(steps).add(0.5)).div(steps) as Float;

/** How much covers a spot `away` from the middle. The rings are given from the inmost outwards. */
export function rings(away: Float, of: readonly Ring[] = POOL): Float {
  // Each ring lies under those within it, so it is what it has more than the next one out that is added.
  return of
    .map(([out, cover], i) => step(away, out).mul(cover - (of[i + 1]?.[1] ?? 0)))
    .reduce((all, one) => all.add(one)) as Float;
}

/** A colour laid over what is there: see-through, out of the depth picture, and after the sea. */
export function overlay(
  options: THREE.MeshBasicNodeMaterialParameters = {},
): THREE.MeshBasicNodeMaterial {
  return new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, ...options });
}

/** Lays a colour on what is under it, as thick as `cover`, and lets it shine as much. */
export function lay(
  material: THREE.MeshBasicNodeMaterial,
  tone: Vec3,
  cover: Float,
  shine: number | Float = 0,
): void {
  const thick = cover.clamp(0, 1);
  material.colorNode = tone;
  material.opacityNode = thick;
  material.maskNode = thick.greaterThan(0.01);
  // The glow picture blends as the colour does, by the same cover.
  if (shine !== 0) glows(material, tone.mul(shine) as Vec3);
}

/** The side of a block in which something solid comes and goes, in metres. */
const BLOCK = 0.34;

/**
 * Which pixels of something solid are there while it comes or goes: it is put together, and
 * falls apart, by whole blocks of its own, never by dots.
 */
export function inBlocks(there: Float, size = BLOCK): THREE.Node<'bool'> {
  const block = floor(positionGeometry.div(size));
  const turn = fract(sin(block.dot(vec3(12.9898, 78.233, 37.719))).mul(43758.5453));
  return there.greaterThan(turn.mul(0.98).add(0.01)) as unknown as THREE.Node<'bool'>;
}

/** A colour for a shader, as light. */
export function toneOf(color: THREE.ColorRepresentation): Vec3 {
  return uniform(new THREE.Color(color)) as unknown as Vec3;
}

export const share = (value: number): Float => float(value) as Float;
