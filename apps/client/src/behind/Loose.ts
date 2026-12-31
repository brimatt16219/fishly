import * as THREE from 'three/webgpu';
import { glassFor } from './glass';
import { Hider } from './Hider';
import { covered, type Seen, type Sight, type Vec } from './hidden';

/** Everything that moves or stands by itself and may hide the player. */
export const LOOSE = new Set<Loose>();

/** Says that something may hide the player: a cloud, a ship on her ropes, a great roof. It turns see-through as a whole. */
export function seenThrough(thing: THREE.Object3D): void {
  LOOSE.add(new Loose(thing));
}

/** Lets go of whatever stands within something that is taken down for good. */
export function forget(within: THREE.Object3D): void {
  for (const one of LOOSE) if (one.isIn(within)) LOOSE.delete(one);
}

const turned = new THREE.Matrix3();
const seen = new THREE.Vector3();
/** What a way is for the corners of a mesh as they are before it is placed. */
const within = ([x, y, z]: Vec): Vec => {
  seen.set(x, y, z).applyMatrix3(turned);
  return [seen.x, seen.y, seen.z];
};

/** One of them. What is built onto it later belongs to it as well. */
class Loose extends Hider {
  readonly counts = false;
  private readonly parts = new Map<THREE.Mesh, THREE.Mesh[]>();
  /** The layers of its meshes while they are left out. */
  private readonly layers = new Map<THREE.Mesh, number>();

  constructor(private readonly thing: THREE.Object3D) {
    super();
  }

  isIn(whole: THREE.Object3D): boolean {
    let top: THREE.Object3D | null = this.thing;
    while (top && top !== whole) top = top.parent;
    return top === whole;
  }

  private get isShown(): boolean {
    let top = this.thing;
    while (top.visible && top.parent) top = top.parent;
    return top.visible && top instanceof THREE.Scene;
  }

  covers(body: readonly Seen[], sight: Sight): number {
    if (!this.isShown) return 0;
    let bits = 0;
    this.thing.traverseVisible((part) => {
      if (!this.isPart(part)) return;
      const e = part.matrixWorld.elements;
      const at: Vec = [e[12] ?? 0, e[13] ?? 0, e[14] ?? 0];
      turned.setFromMatrix4(part.matrixWorld).transpose();
      const along = (way: Vec): number => way[0] * at[0] + way[1] * at[1] + way[2] * at[2];
      const [across, up, near] = [along(sight.right), along(sight.up), along(sight.towards)];
      const { index, attributes } = part.geometry as THREE.BufferGeometry;
      const positions = attributes.position?.array;
      if (!positions || !index) return;
      bits |= covered(
        body.map(([x, y, z]): Seen => [x - across, y - up, z - near]),
        { right: within(sight.right), up: within(sight.up), towards: within(sight.towards) },
        positions,
        index.array,
      );
    });
    return bits;
  }

  protected glass(): THREE.Object3D {
    const group = new THREE.Group();
    this.thing.traverse((part) => {
      if (this.isPart(part)) group.add(...glassFor(part));
    });
    return group;
  }

  protected swap(isGlass: boolean): void {
    if (!isGlass) {
      for (const [mesh, parts] of this.parts) {
        mesh.remove(...parts);
        mesh.layers.mask = this.layers.get(mesh) ?? 1;
      }
      this.parts.clear();
      this.layers.clear();
      return;
    }
    const meshes: THREE.Mesh[] = [];
    this.thing.traverse((part) => {
      if (this.isPart(part)) meshes.push(part);
    });
    for (const mesh of meshes) {
      // They hang on what they stand for, and move with it. It is drawn on no layer itself.
      const parts = glassFor(mesh);
      this.parts.set(mesh, parts);
      this.layers.set(mesh, mesh.layers.mask);
      mesh.add(...parts);
      mesh.layers.mask = 0;
    }
  }

  protected cover(share: number): void {
    for (const parts of this.parts.values()) for (const part of parts) part.userData.cover = share;
  }

  private isPart(part: THREE.Object3D): part is THREE.Mesh {
    if (!(part instanceof THREE.Mesh) || part instanceof THREE.InstancedMesh) return false;
    if (Array.isArray(part.material)) return false;
    return part.material.depthWrite && part.material.colorWrite;
  }
}
