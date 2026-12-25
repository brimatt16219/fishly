import * as THREE from 'three/webgpu';

/** A jagged line from the cloud to the top of a tree, as flat pieces that are seen from any side. */
export function boltShape(): THREE.BufferGeometry {
  const joints: [number, number][] = [
    [0, 0],
    [0.7, 3.2],
    [-0.5, 5.6],
    [0.5, 9.4],
    [-0.8, 12.4],
    [0.3, 17],
    [-0.4, 24],
  ];
  const positions: number[] = [];
  const quad = (a: [number, number], b: [number, number], wide: number, turned: boolean): void => {
    // The other way round, so that from the way one mostly looks the two lie on one line.
    const at = ([x, y]: [number, number], side: number): [number, number, number] =>
      turned ? [0, y, -x - side * wide] : [x + side * wide, y, 0];
    const [p, q, r, s] = [at(a, -1), at(a, 1), at(b, 1), at(b, -1)];
    positions.push(...p, ...q, ...r, ...p, ...r, ...s);
  };
  for (const turned of [false, true]) {
    joints.forEach((joint, i) => {
      const next = joints[i + 1];
      if (next) quad(joint, next, 0.16, turned);
    });
    // One fork, part of the way.
    quad([-0.5, 5.6], [-2.2, 3.4], 0.1, turned);
    quad([-2.2, 3.4], [-1.9, 1.8], 0.08, turned);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.computeVertexNormals();
  return shape;
}
