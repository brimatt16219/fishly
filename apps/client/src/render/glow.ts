import { mrt, vec4 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/**
 * Marks a material as giving off light. Alongside the picture, the world is
 * drawn into a second picture that holds only what glows; the pipeline blurs
 * that and adds it back as a soft halo. `light` is the colour and strength
 * of the glow, and may change over time.
 *
 * Only for materials drawn in the main world. A material marked this way
 * cannot be drawn on its own, as fish portraits are.
 */
export function glows(material: THREE.NodeMaterial, light: THREE.Node<'vec3'>): void {
  material.mrtNode = mrt({ glow: vec4(light, 1) });
}
