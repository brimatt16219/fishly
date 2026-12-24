import { instanceIndex, length, mx_noise_float, step, uniform, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { Level } from '../hunts/glow';
import { glows } from '../render/glow';

/** How far out each ring of the light goes, and how much of it there is within: the rings lie over each other. */
const RINGS = [
  [0.2, 0.42],
  [0.44, 0.2],
  [0.72, 0.1],
  [1, 0.06],
] as const;

/**
 * Light that comes up through water from a lamp let down into it: flat rings
 * with a crisp edge that wavers, added to the sea as the light of a lantern is,
 * so that the waves and what is mirrored in them still show. For copies side
 * by side, each of which wavers in its own time.
 */
export function underwaterLight(
  color: THREE.ColorRepresentation,
  reach: number,
  level: Level,
  seconds: Level,
): { geometry: THREE.BufferGeometry; material: THREE.Material } {
  const geometry = new THREE.PlaneGeometry(reach * 2, reach * 2);
  geometry.rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
  material.blending = THREE.AdditiveBlending;
  const tone = uniform(new THREE.Color(color)) as unknown as THREE.Node<'vec3'>;
  const from = uv().sub(0.5).mul(2);
  const own = instanceIndex.toFloat().mul(5.3);
  const waver = mx_noise_float(vec3(from.mul(3.4), seconds.mul(0.32).add(own))).mul(0.13);
  // Less at the rim, or the rim would be cut off by the plane.
  const away = length(from).mul(1.12).add(waver);
  const strength = RINGS.map(([out, share]) => step(away, out).mul(share)).reduce((a, b) =>
    a.add(b),
  );
  material.colorNode = tone.mul(strength).mul(level);
  glows(material, tone.mul(step(away, RINGS[0][0])).mul(level).mul(0.5));
  return { geometry, material };
}
