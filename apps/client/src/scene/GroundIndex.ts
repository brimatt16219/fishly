import * as THREE from 'three/webgpu';

/** The most squares a shape is cut into along each side. */
const MOST_SQUARES = 64;
/** How far from upright a shape may lean and still be looked up, as a share of its scale. */
const LEAN = 1e-6;
/** Whatever cannot be looked up has a line dropped on it, from this high and this far. */
const LINE_FROM = 200;
const LINE_LENGTH = 500;
/** Corners to a triangle, three numbers each. */
const TRIANGLE = 9;

/** The triangles of one shape that face up, sorted into squares seen from above. */
interface Squares {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
  across: number;
  along: number;
  /** Squares to a unit of length. */
  perX: number;
  perZ: number;
  /** Where the list of each square starts in `items`; one more than there are squares. */
  starts: Uint32Array;
  /** Which triangles are over each square. */
  items: Uint32Array;
  corners: Float32Array;
  /** The shape it was made of, to see that it has not changed since. */
  position: THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
  version: number;
}

const versionOf = (position: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): number =>
  position instanceof THREE.InterleavedBufferAttribute ? position.data.version : position.version;

/**
 * Which way the triangles of a mesh have to face for a line from above to
 * meet them: 1 up, -1 down, 0 either. `undefined` if it cannot be looked up.
 */
function facing(mesh: THREE.Mesh): 1 | -1 | 0 | undefined {
  const { material, geometry } = mesh;
  if (Array.isArray(material) || !material) return undefined;
  if (mesh instanceof THREE.SkinnedMesh || mesh instanceof THREE.InstancedMesh) return undefined;
  if (mesh instanceof THREE.BatchedMesh || geometry.morphAttributes.position) return undefined;
  if (geometry.drawRange.start !== 0 || geometry.drawRange.count !== Number.POSITIVE_INFINITY)
    return undefined;
  if (material.side === THREE.DoubleSide) return 0;
  return material.side === THREE.BackSide ? -1 : 1;
}

/** Whether a mesh stands upright, so that straight down is straight down in its own space too. */
function isUpright({ elements: e }: THREE.Matrix4): boolean {
  const up = e[5] ?? 0;
  const least = up * LEAN;
  return (
    up > 0 &&
    Math.abs(e[1] ?? 0) <= least &&
    Math.abs(e[9] ?? 0) <= least &&
    Math.abs(e[4] ?? 0) <= least &&
    Math.abs(e[6] ?? 0) <= least
  );
}

function squaresOf(geometry: THREE.BufferGeometry, faces: 1 | -1 | 0): Squares | undefined {
  const position = geometry.getAttribute('position') as Squares['position'] | undefined;
  if (!position) return undefined;
  const index = geometry.getIndex();
  const count = index ? index.count : position.count;
  const found: number[] = [];
  let [minX, minZ, maxX, maxZ] = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i + 2 < count; i += 3) {
    const a = index ? index.getX(i) : i;
    const b = index ? index.getX(i + 1) : i + 1;
    const c = index ? index.getX(i + 2) : i + 2;
    const [ax, az, bx, bz] = [
      position.getX(a),
      position.getZ(a),
      position.getX(b),
      position.getZ(b),
    ];
    const [cx, cz] = [position.getX(c), position.getZ(c)];
    // Twice its area seen from above: more than nothing if it faces up.
    const up = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    if (up === 0 || up * faces < 0) continue;
    found.push(ax, position.getY(a), az, bx, position.getY(b), bz, cx, position.getY(c), cz);
    minX = Math.min(minX, ax, bx, cx);
    maxX = Math.max(maxX, ax, bx, cx);
    minZ = Math.min(minZ, az, bz, cz);
    maxZ = Math.max(maxZ, az, bz, cz);
  }
  const corners = new Float32Array(found);
  const triangles = corners.length / TRIANGLE;
  // Squares as square as they come, about as many as there are triangles.
  const [width, depth] = [Math.max(maxX - minX, 1e-6), Math.max(maxZ - minZ, 1e-6)];
  const side = Math.sqrt((width * depth) / Math.max(triangles, 1));
  const cut = (length: number): number =>
    Math.max(1, Math.min(MOST_SQUARES, Math.ceil(length / side) || 1));
  const [across, along] = [cut(width), cut(depth)];
  const [perX, perZ] = [across / width, along / depth];
  const starts = new Uint32Array(across * along + 1);
  const eachSquare = (t: number, visit: (square: number) => void): void => {
    const at = (k: number): number => corners[t * TRIANGLE + k] ?? 0;
    const lowI = Math.max(0, Math.floor((Math.min(at(0), at(3), at(6)) - minX) * perX));
    const highI = Math.min(across - 1, Math.floor((Math.max(at(0), at(3), at(6)) - minX) * perX));
    const lowJ = Math.max(0, Math.floor((Math.min(at(2), at(5), at(8)) - minZ) * perZ));
    const highJ = Math.min(along - 1, Math.floor((Math.max(at(2), at(5), at(8)) - minZ) * perZ));
    for (let j = Math.min(lowJ, along - 1); j <= highJ; j++)
      for (let i = Math.min(lowI, across - 1); i <= highI; i++) visit(j * across + i);
  };
  for (let t = 0; t < triangles; t++)
    eachSquare(t, (square) => {
      starts[square + 1] = (starts[square + 1] ?? 0) + 1;
    });
  for (let k = 0; k < across * along; k++) starts[k + 1] = (starts[k + 1] ?? 0) + (starts[k] ?? 0);
  const next = starts.slice();
  const items = new Uint32Array(starts[across * along] ?? 0);
  for (let t = 0; t < triangles; t++)
    eachSquare(t, (square) => {
      const to = next[square] ?? 0;
      items[to] = t;
      next[square] = to + 1;
    });
  const box = { minX, minZ, maxX, maxZ, across, along, perX, perZ };
  return { ...box, starts, items, corners, position, version: versionOf(position) };
}

/**
 * Says how high everything is that a line straight down would meet at a spot.
 *
 * A line dropped the usual way tests every triangle of every shape it goes
 * through the box of, and the land and the docks of a large island have tens
 * of thousands. So each shape is sorted once into squares seen from above, and
 * a spot tests only what lies over its own square. The answers are the same as
 * those of `THREE.Raycaster`, hidden shapes and all.
 */
export class GroundIndex {
  private readonly known = new WeakMap<THREE.BufferGeometry, Map<number, Squares | undefined>>();
  private readonly ray = new THREE.Raycaster();
  private readonly from = new THREE.Vector3();
  private readonly down = new THREE.Vector3(0, -1, 0);
  private readonly hits: THREE.Intersection[] = [];

  /** Adds to `heights` how high these surfaces are at a spot, in no order. */
  add(surfaces: readonly THREE.Object3D[], x: number, z: number, heights: number[]): void {
    for (const surface of surfaces) {
      if (surface instanceof THREE.Mesh) this.addMesh(surface, x, z, heights);
      if (surface.children.length > 0) this.add(surface.children, x, z, heights);
    }
  }

  private addMesh(mesh: THREE.Mesh, x: number, z: number, heights: number[]): void {
    const faces = facing(mesh);
    if (faces === undefined || !isUpright(mesh.matrixWorld)) {
      this.drop(mesh, x, z, heights);
      return;
    }
    const squares = this.squares(mesh.geometry, faces);
    if (!squares) return;
    const e = mesh.matrixWorld.elements;
    const [xx = 1, , xz = 0, , , yy = 1, , , zx = 0, , zz = 1, , tx = 0, ty = 0, tz = 0] = e;
    const turned = xx * zz - zx * xz;
    if (turned === 0) return;
    // The same spot in the shape's own space.
    const ownX = ((x - tx) * zz - (z - tz) * zx) / turned;
    const ownZ = ((z - tz) * xx - (x - tx) * xz) / turned;
    const { minX, minZ, maxX, maxZ, across, along, perX, perZ, starts, items, corners } = squares;
    if (!(ownX >= minX && ownX <= maxX && ownZ >= minZ && ownZ <= maxZ)) return;
    const i = Math.min(across - 1, Math.floor((ownX - minX) * perX));
    const j = Math.min(along - 1, Math.floor((ownZ - minZ) * perZ));
    const square = j * across + i;
    for (let k = starts[square] ?? 0; k < (starts[square + 1] ?? 0); k++) {
      const t = (items[k] ?? 0) * TRIANGLE;
      const ax = (corners[t] ?? 0) - ownX;
      const az = (corners[t + 2] ?? 0) - ownZ;
      const bx = (corners[t + 3] ?? 0) - ownX;
      const bz = (corners[t + 5] ?? 0) - ownZ;
      const cx = (corners[t + 6] ?? 0) - ownX;
      const cz = (corners[t + 8] ?? 0) - ownZ;
      // How much each corner counts there: all of one sign if the spot is inside.
      const a = bz * cx - bx * cz;
      const b = cz * ax - cx * az;
      const c = az * bx - ax * bz;
      if (!((a >= 0 && b >= 0 && c >= 0) || (a <= 0 && b <= 0 && c <= 0))) continue;
      const all = a + b + c;
      if (all === 0) continue;
      const y =
        (a * (corners[t + 1] ?? 0) + b * (corners[t + 4] ?? 0) + c * (corners[t + 7] ?? 0)) / all;
      heights.push(y * yy + ty);
    }
  }

  private squares(geometry: THREE.BufferGeometry, faces: 1 | -1 | 0): Squares | undefined {
    let sides = this.known.get(geometry);
    if (!sides) {
      sides = new Map();
      this.known.set(geometry, sides);
    }
    const old = sides.get(faces);
    const position = geometry.getAttribute('position') as Squares['position'] | undefined;
    if (old && old.position === position && old.version === versionOf(old.position)) return old;
    const made = squaresOf(geometry, faces);
    sides.set(faces, made);
    return made;
  }

  /** The slow way, for a shape that leans or bends. */
  private drop(mesh: THREE.Mesh, x: number, z: number, heights: number[]): void {
    this.ray.far = LINE_LENGTH;
    this.ray.set(this.from.set(x, LINE_FROM, z), this.down);
    this.hits.length = 0;
    this.ray.intersectObject(mesh, false, this.hits);
    for (const { point } of this.hits) heights.push(point.y);
  }
}
