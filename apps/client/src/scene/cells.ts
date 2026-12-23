import * as THREE from 'three/webgpu';

/**
 * The island is cut into square cells, so that only the cells on screen are
 * drawn and a line dropped onto the ground only has to test the triangles in
 * one cell.
 */

/**
 * The side of a cell, in metres. Each cell is drawn as a few shapes, one per
 * kind of surface, so fewer, larger cells mean fewer draws. A phone held
 * upright sees ground up to about 35 m away; 40 m cells put 3 or 4 in view.
 */
export const CELL = 40;

/** Corners of triangles sorted between two pauses. */
const CORNERS_A_STEP = 1500;

/** The name of the cell a spot is in. */
export function cellOf(x: number, z: number, size = CELL): string {
  return `${Math.floor(x / size)},${Math.floor(z / size)}`;
}

/** Sorts things into the cells they stand in. */
export function byCell<T extends { x: number; z: number }>(
  items: readonly T[],
  size = CELL,
): Map<string, T[]> {
  const cells = new Map<string, T[]>();
  for (const item of items) {
    const key = cellOf(item.x, item.z, size);
    const list = cells.get(key) ?? [];
    list.push(item);
    cells.set(key, list);
  }
  return cells;
}

/**
 * Copies the triangles of some surfaces into one invisible shape per cell,
 * for dropping lines onto. A triangle that crosses into several cells is in
 * each of them. The shapes are in world space and are never drawn. It stops
 * for breath as it goes, as everything does that builds a place.
 */
export function* surfacesByCell(
  objects: readonly THREE.Object3D[],
  size = CELL,
): Generator<void, (x: number, z: number) => THREE.Object3D[]> {
  const cells = new Map<string, number[]>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (const object of objects) {
    object.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) meshes.push(child);
    });
    for (const child of meshes) {
      const geometry = child.geometry as THREE.BufferGeometry;
      const position = geometry.getAttribute('position');
      const index = geometry.getIndex();
      const count = index ? index.count : position.count;
      for (let i = 0; i < count; i += 3) {
        if (i % CORNERS_A_STEP === CORNERS_A_STEP - 3) yield;
        const corner = (k: number) => (index ? index.getX(i + k) : i + k);
        a.fromBufferAttribute(position, corner(0)).applyMatrix4(child.matrixWorld);
        b.fromBufferAttribute(position, corner(1)).applyMatrix4(child.matrixWorld);
        c.fromBufferAttribute(position, corner(2)).applyMatrix4(child.matrixWorld);
        const lowI = Math.floor(Math.min(a.x, b.x, c.x) / size);
        const highI = Math.floor(Math.max(a.x, b.x, c.x) / size);
        const lowJ = Math.floor(Math.min(a.z, b.z, c.z) / size);
        const highJ = Math.floor(Math.max(a.z, b.z, c.z) / size);
        for (let ci = lowI; ci <= highI; ci++) {
          for (let cj = lowJ; cj <= highJ; cj++) {
            const key = `${ci},${cj}`;
            const list = cells.get(key) ?? [];
            list.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
            cells.set(key, list);
          }
        }
      }
    }
  }
  // Only ever hit from above, like the ground the plants grow on.
  const material = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const meshes = new Map<string, THREE.Object3D[]>();
  for (const [key, positions] of cells) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.updateMatrixWorld(true);
    meshes.set(key, [mesh]);
  }
  return (x, z) => meshes.get(cellOf(x, z, size)) ?? [];
}

/** One cell's joined shapes and the box they fill. */
export interface Cell {
  group: THREE.Group;
  box: THREE.Box3;
}

/** The farthest a shadow is drawn from what casts it, in metres. */
const SHADOW_REACH = 8;
const frustum = new THREE.Frustum();
const viewMatrix = new THREE.Matrix4();
const grown = new THREE.Box3();

/**
 * Lets a cell cast shadows only when it is in the camera's view or near
 * enough to it to throw a shadow into it. The sun's shadow box is much wider
 * than the view, and every shape in it is drawn again for the shadows.
 */
export function castNearView(cells: readonly Cell[], camera: THREE.Camera): void {
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(
    viewMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
  );
  for (const cell of cells) {
    const cast = frustum.intersectsBox(grown.copy(cell.box).expandByScalar(SHADOW_REACH));
    if (cell.group.userData.cast === cast) continue;
    cell.group.userData.cast = cast;
    cell.group.traverse((part) => {
      if (part instanceof THREE.Mesh && part.name !== 'lamp' && part.name !== 'flame')
        part.castShadow = cast;
    });
  }
}
