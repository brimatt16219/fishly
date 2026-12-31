import * as THREE from 'three/webgpu';

type Joint = readonly [x: number, y: number, z: number];
/** From where it comes down to the cloud: metres to the side, and heights as a share of the whole. */
const TRUNK: readonly Joint[] = [
  [0, 0, 0],
  [1.3, 0.07, 0.5],
  [-0.4, 0.13, -0.4],
  [1.1, 0.24, 0.9],
  [-1.5, 0.35, 0],
  [0.6, 0.47, -1.2],
  [-0.9, 0.6, 0.6],
  [1.4, 0.74, 0],
  [-0.6, 0.87, -0.7],
  [0.4, 1, 0],
];
const FORKS: readonly (readonly Joint[])[] = [
  [
    [1.1, 0.24, 0.9],
    [3.2, 0.19, 1.6],
    [2.7, 0.13, 2],
    [4.2, 0.08, 2.4],
  ],
  [
    [-1.5, 0.35, 0],
    [-3.6, 0.29, -0.8],
    [-3.1, 0.24, -1],
    [-4.8, 0.2, -1.6],
  ],
];
const WIDE = 0.24;

/**
 * A stroke of lightning, one high: a line with sharp turns and two forks, thinner towards their ends.
 * Every length of it is two strips across one another, so that it is one line from any side.
 */
export function strokeShape(): THREE.BufferGeometry {
  const positions: number[] = [];
  const quad = (a: Joint, b: Joint, from: number, to: number): void => {
    for (const [wx, wz] of [
      [1, 0],
      [0, 1],
    ] as const) {
      const at = ([x, y, z]: Joint, side: number): Joint => [x + wx * side, y, z + wz * side];
      const [p, q, r, s] = [at(a, -from), at(a, from), at(b, to), at(b, -to)];
      positions.push(...p, ...q, ...r, ...p, ...r, ...s);
    }
  };
  for (const [line, first, last] of [
    [TRUNK, WIDE * 0.7, WIDE * 1.3],
    ...FORKS.map((fork) => [fork, WIDE * 0.7, WIDE * 0.15] as const),
  ] as const) {
    const wide = (i: number): number => first + ((last - first) * i) / (line.length - 1);
    line.slice(1).forEach((joint, i) => {
      quad(line[i] ?? joint, joint, wide(i), wide(i + 1));
    });
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.computeVertexNormals();
  return shape;
}
