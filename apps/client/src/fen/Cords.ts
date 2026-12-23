import { MISTMERE_FEN } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';
import { FEN_AT } from './look';

/** How far a cord hangs down in its middle, for each metre of it, and how thick it is drawn. */
const SAG = 0.02;
const THICK = 0.035;
const PIECES = 8;
const COLOR = 0xc8b07a;

/**
 * The old bell cords, from lamp to lamp, each to the next one nearer the
 * tower and the last to the bell: whoever is lost follows them. All one shape.
 */
export function buildCords(): THREE.Mesh {
  const positions: number[] = [];
  for (const [from, to] of MISTMERE_FEN.cords) {
    const [a, b] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const sag = a.distanceTo(b) * SAG;
    const across = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(THICK);
    const at = (i: number): THREE.Vector3 => {
      const t = i / PIECES;
      const spot = a.clone().lerp(b, t);
      spot.y -= sag * 4 * t * (1 - t);
      return spot;
    };
    for (let i = 0; i < PIECES; i++) {
      const [p, q] = [at(i), at(i + 1)];
      // A flat band and one on its edge, so that it is seen from every side.
      for (const wide of [across, new THREE.Vector3(0, THICK, 0)]) {
        const corners = [
          p.clone().sub(wide),
          q.clone().sub(wide),
          q.clone().add(wide),
          p.clone().add(wide),
        ] as const;
        for (const k of [0, 1, 2, 0, 2, 3] as const) positions.push(...corners[k].toArray());
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new ToonMaterial({ color: COLOR, side: THREE.DoubleSide }));
  mesh.position.set(FEN_AT.x, 0, FEN_AT.z);
  return mesh;
}
