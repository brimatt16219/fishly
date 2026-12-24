import { mrt, output, vec4 } from 'three/tsl';
import * as THREE from 'three/webgpu';

type Mrt = ReturnType<typeof mrt>;

/**
 * Marks a material as giving off light. Alongside the picture, the world is
 * drawn into a second picture that holds only what glows; the pipeline blurs
 * that and adds it back as a soft halo. `light` is the colour and strength
 * of the glow, and may change over time.
 *
 * A see-through material's light is blended by how solid it is, as its colour
 * is, so `light` is what it would give off if it were solid. What it lies on
 * keeps the rest of its own.
 *
 * Only for materials drawn in the main world. A material marked this way
 * cannot be drawn on its own, as fish portraits are.
 */
export function glows(material: THREE.NodeMaterial, light: THREE.Node<'vec3'>): void {
  const given = mrt({ glow: vec4(light, output.a) });
  material.mrtNode = material.mrtNode ? (material.mrtNode as Mrt).merge(given) : given;
}

/** What gives off no light: solid things put out the glow behind them, see-through ones a part of it. */
export const unlit = vec4(0, 0, 0, output.a);

/**
 * Has pictures drawn beside the colour blend as each material does, where three.js would
 * only paint over them. Without `OES_draw_buffers_indexed`, WebGL 2 blends them all like
 * this by itself, so no device needs another way.
 */
export function blended(pictures: Mrt, ...names: readonly string[]): Mrt {
  for (const name of names) {
    pictures.setBlendMode(name, new THREE.BlendMode(THREE.MaterialBlending));
  }
  return pictures;
}
