import { Fn, float, mrt, normalView, vec4 } from 'three/tsl';
import type * as THREE from 'three/webgpu';

/**
 * What the outline pass does where a surface ends before something farther off. It is written
 * as the length of the surface's direction, which the pass reads anyway. A `shape` is somebody
 * seen through a wall (`behind/Shape.ts`), with a light rim wherever it ends.
 */
export const OUTLINE = { dark: 1, none: 2, light: 3, shape: 4 } as const;

/**
 * Whether what is drawn with a material has directions of its own to tell the outline pass.
 * Light and mist laid over a thing have none: what lies under them keeps its edges.
 */
export const hasSides = ({ transparent, depthWrite }: THREE.Material): boolean =>
  !transparent || depthWrite;

/** What everything writes into the picture of directions unless it says otherwise. */
export const directions = Fn((builder: THREE.NodeBuilder) => {
  const { material } = builder as unknown as { material: THREE.Material };
  return vec4(normalView, hasSides(material) ? 1 : 0);
})() as unknown as THREE.Node<'vec4'>;

/** Gives a material another outline than the dark one. `kind` may differ from pixel to pixel. */
export function outlined(material: THREE.NodeMaterial, kind: number | THREE.Node<'float'>): void {
  const normal = vec4(normalView.mul(typeof kind === 'number' ? float(kind) : kind), 1);
  const given = mrt({ normal });
  material.mrtNode = material.mrtNode
    ? (material.mrtNode as ReturnType<typeof mrt>).merge(given)
    : given;
}
