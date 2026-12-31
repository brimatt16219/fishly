import * as THREE from 'three/webgpu';
import type { Span } from '../models/ModelLibrary';
import type { Plant, Thicket } from '../models/Thicket';
import { glassFor } from './glass';
import { Hider, type Prepare } from './Hider';
import {
  chosen,
  covered,
  MOST,
  mayCover,
  type Seen,
  type Sight,
  shareOf,
  type Vec,
} from './hidden';
import { LOOSE } from './Loose';

/** What makes up one house, or one tree: for each thing the box it stands in, and the triangles that are its own. */
export interface HouseParts {
  /** Whether it is a house, of which only two are seen through at once. A tree or a cart is not. */
  counts: boolean;
  things: readonly { box: THREE.Box3; spans: readonly Span[] }[];
}

/** Farther than this from the player, in metres on the ground, no plant hides them. */
const PLANT_WITHIN = 24;

const triple = ({ x, y, z }: THREE.Vector3): [number, number, number] => [x, y, z];

/** The corners of one thing, as they were joined. Kept from when they are first asked for. */
class Thing {
  private readonly min: Vec;
  private readonly max: Vec;
  private kept: { positions: ArrayLike<number>; index: Uint32Array }[] | undefined;

  constructor(
    box: THREE.Box3,
    readonly spans: readonly Span[],
  ) {
    this.min = triple(box.min);
    this.max = triple(box.max);
  }

  /** Its triangles, one list to a span. They have to be taken before the first time it is seen through. */
  get corners(): { positions: ArrayLike<number>; index: Uint32Array }[] {
    this.kept ??= this.spans.map(({ mesh, start, count }) => ({
      positions: mesh.geometry.getAttribute('position').array,
      index: Uint32Array.from((mesh.geometry.index?.array ?? []).slice(start, start + count)),
    }));
    return this.kept;
  }

  covers(body: readonly Seen[], sight: Sight): number {
    if (!mayCover(body, sight, this.min, this.max)) return 0;
    let bits = 0;
    for (const { positions, index } of this.corners) bits |= covered(body, sight, positions, index);
    return bits;
  }
}

/** Lets go of shapes that share their corners with others. */
function dispose(glass: THREE.Object3D): void {
  glass.traverse((part) => {
    if (part instanceof THREE.Mesh) (part.geometry as THREE.BufferGeometry).dispose();
    if (part instanceof THREE.InstancedMesh) part.dispose();
  });
}

/** Another shape of the same corners, without a list of its own yet. */
function sameCorners(of: THREE.BufferGeometry): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(of.attributes)) {
    geometry.setAttribute(name, attribute as THREE.BufferAttribute);
  }
  geometry.setIndex(of.index);
  geometry.boundingSphere = of.boundingSphere;
  geometry.boundingBox = of.boundingBox;
  return geometry;
}

/**
 * One house. Solid, it is a part of the joined shapes of its cell. To be seen through, its
 * triangles are taken out of their lists and drawn by themselves, which costs the houses that
 * stay solid nothing at all.
 */
class House extends Hider {
  readonly counts: boolean;
  private readonly things: readonly Thing[];
  private group: THREE.Group | undefined;

  constructor(
    { counts, things }: HouseParts,
    private readonly scene: THREE.Scene,
  ) {
    super();
    this.counts = counts;
    this.things = things.map(({ box, spans }) => new Thing(box, spans));
  }

  covers(body: readonly Seen[], sight: Sight): number {
    let bits = 0;
    for (const thing of this.things) bits |= thing.covers(body, sight);
    return bits;
  }

  /** Which kinds of surface it has. */
  get surfaces(): THREE.Material[] {
    return this.things.flatMap(({ spans }) =>
      spans.map(({ mesh }) => mesh.material as THREE.Material),
    );
  }

  /** Lets go of its own shapes. Those it was joined into are let go of with their place. */
  dispose(): void {
    if (!this.group) return;
    this.scene.remove(this.group);
    dispose(this.group);
  }

  protected glass(): THREE.Object3D {
    if (this.group) return this.group;
    this.group = new THREE.Group();
    const byMesh = new Map<THREE.Mesh, Uint32Array[]>();
    for (const { spans, corners } of this.things) {
      for (const [i, { mesh }] of spans.entries()) {
        byMesh.set(mesh, [...(byMesh.get(mesh) ?? []), corners[i]?.index ?? new Uint32Array()]);
      }
    }
    for (const [mesh, lists] of byMesh) {
      const index = new Uint32Array(lists.reduce((sum, { length }) => sum + length, 0));
      let at = 0;
      for (const list of lists) {
        index.set(list, at);
        at += list.length;
      }
      const geometry = sameCorners(mesh.geometry);
      geometry.setIndex(new THREE.BufferAttribute(index, 1));
      this.group.add(...glassFor(mesh, geometry));
    }
    return this.group;
  }

  protected swap(isGlass: boolean): void {
    for (const { spans, corners } of this.things) {
      for (const [i, { mesh, start, count }] of spans.entries()) {
        const list = mesh.geometry.index;
        const index = corners[i]?.index;
        if (!list || !index) continue;
        // All of its triangles become a single point, which draws nothing.
        if (isGlass) (list.array as Uint32Array).fill(index[0] ?? 0, start, start + count);
        else (list.array as Uint32Array).set(index, start);
        list.addUpdateRange(start, count);
        list.needsUpdate = true;
      }
    }
    if (isGlass) this.scene.add(this.glass());
    else if (this.group) this.scene.remove(this.group);
  }

  protected cover(share: number): void {
    for (const part of this.group?.children ?? []) part.userData.cover = share;
  }
}

/** One plant of the kits, which is drawn as a copy of its shape with all others of its kind. */
class Growth extends Hider {
  readonly counts = false;
  private readonly min: Vec;
  private readonly max: Vec;
  private corners: { positions: Float32Array; index: ArrayLike<number> }[] | undefined;
  private group: THREE.Group | undefined;

  constructor(
    private readonly plant: Plant,
    private readonly thicket: Thicket,
    private readonly scene: THREE.Scene,
  ) {
    super();
    const { x, y, z, wide, high } = plant;
    this.min = [x - wide, y - 1, z - wide];
    this.max = [x + wide, y + high, z + wide];
  }

  covers(body: readonly Seen[], sight: Sight): number {
    if (!mayCover(body, sight, this.min, this.max)) return 0;
    this.corners ??= this.thicket.shapesOf(this.plant).map(({ geometry }) => {
      const at = geometry.getAttribute('position').clone();
      at.applyMatrix4(new THREE.Matrix4().fromArray(this.plant.matrix));
      return {
        positions: at.array as Float32Array,
        index: geometry.index?.array ?? Uint32Array.from({ length: at.count }, (_, i) => i),
      };
    });
    let bits = 0;
    for (const { positions, index } of this.corners) bits |= covered(body, sight, positions, index);
    return bits;
  }

  dispose(): void {
    if (this.isThrough) this.swap(false);
    if (this.group) dispose(this.group);
  }

  protected glass(): THREE.Object3D {
    if (this.group) return this.group;
    this.group = new THREE.Group();
    const { x, y, z, matrix } = this.plant;
    for (const mesh of this.thicket.shapesOf(this.plant)) {
      const geometry = sameCorners(mesh.geometry);
      geometry.setAttribute(
        'base',
        new THREE.InstancedBufferAttribute(new Float32Array([x, y, z]), 3),
      );
      const parts = glassFor(mesh, geometry);
      for (const part of parts) {
        (part as THREE.InstancedMesh).setMatrixAt(0, new THREE.Matrix4().fromArray(matrix));
      }
      this.group.add(...parts);
    }
    return this.group;
  }

  protected swap(isGlass: boolean): void {
    this.thicket.leaveOut(this.plant, isGlass);
    if (isGlass) this.scene.add(this.glass());
    else if (this.group) this.scene.remove(this.group);
  }

  protected cover(share: number): void {
    for (const part of this.group?.children ?? []) part.userData.cover = share;
  }
}

/** All that may hide the player, and which of it is seen through. */
export class Houses {
  private readonly places = new Map<string, { from: readonly HouseParts[]; houses: House[] }>();
  private readonly plants = new Map<Plant, Growth>();
  /** Kinds of surface whose glass has been asked for before anybody was hidden. */
  private readonly ahead = new Set<THREE.Material>();

  constructor(
    private readonly scene: THREE.Scene,
    /** By place, changed as places come and go (`SeaScene.houses`). */
    private readonly standing: ReadonlyMap<string, readonly HouseParts[]>,
    private readonly thicket: Thicket,
    private readonly prepare: Prepare,
  ) {}

  /** Takes in the places that have come, and lets go of those that have gone. */
  private follow(): void {
    for (const [id, { from, houses }] of this.places) {
      if (this.standing.get(id) === from) continue;
      for (const house of houses) house.dispose();
      this.places.delete(id);
    }
    for (const [id, from] of this.standing) {
      if (this.places.has(id)) continue;
      const houses = from.map((parts) => new House(parts, this.scene));
      this.places.set(id, { from, houses });
      for (const house of houses) {
        const { surfaces } = house;
        if (surfaces.every((one) => this.ahead.has(one))) continue;
        for (const one of surfaces) this.ahead.add(one);
        house.ask(this.prepare);
      }
    }
  }

  /** Takes in the plants about somebody, and lets go of those left behind. */
  private grow(at: readonly THREE.Vector3[]): void {
    const near = new Set<Plant>();
    for (const { x, z } of at) this.thicket.tallNear(x, z, PLANT_WITHIN, near);
    for (const [plant, growth] of this.plants) {
      if (near.has(plant)) continue;
      growth.dispose();
      this.plants.delete(plant);
    }
    for (const plant of near) {
      if (this.plants.has(plant)) continue;
      this.plants.set(plant, new Growth(plant, this.thicket, this.scene));
    }
  }

  private *all(): Generator<Hider> {
    for (const { houses } of this.places.values()) yield* houses;
    yield* this.plants.values();
    yield* LOOSE;
  }

  /**
   * How much of each body is covered, and by what: the player first, then the bobber. Of what
   * covers somebody who `isHidden` some is to be seen through (`chosen`). Call a few times a
   * second, with the seconds since the last time.
   */
  look(
    delta: number,
    sight: Sight,
    bodies: readonly {
      at: THREE.Vector3 | undefined;
      spots: readonly Seen[];
      isHidden: (share: number) => boolean;
    }[],
  ): void {
    this.follow();
    this.grow(bodies.flatMap(({ at }) => (at ? [at] : [])));
    const before: { what: Hider; bits: number[] }[] = [];
    const total = bodies.map(() => 0);
    for (const what of this.all()) {
      const bits = bodies.map(({ spots }) => (spots.length > 0 ? what.covers(spots, sight) : 0));
      if (bits.every((one) => one === 0)) continue;
      before.push({ what, bits });
      for (const [i, one] of bits.entries()) total[i] = (total[i] ?? 0) | one;
    }
    const hidden = bodies.map(({ isHidden }, i) => isHidden(shareOf(total[i] ?? 0)));
    const through = new Set(
      chosen(
        before.map(({ what, bits }) => ({
          what,
          counts: what.counts,
          isThrough: what.isWanted,
          shares: bits.map((one, i) => (hidden[i] ? shareOf(one) : 0)),
        })),
      ),
    );
    // A house that has to give its place to another does so at once.
    const isFull = [...through].filter(({ counts }) => counts).length;
    let room = Math.max(0, MOST - isFull);
    for (const what of this.all()) {
      const isChosen = through.has(what);
      what.want(isChosen, delta, !what.counts || room > 0);
      if (what.counts && !isChosen && what.isWanted) room--;
    }
  }

  /** Has what stands there fade and come back, step by step. Call every frame. */
  update(delta: number): void {
    for (const what of this.all()) what.update(delta, this.prepare);
  }

  /** Whether anything is seen through, or about to be. */
  get isAnyThrough(): boolean {
    for (const one of this.all()) if (one.isThrough || one.isWanted) return true;
    return false;
  }

  /** What is not solid just now. */
  get through(): Hider[] {
    return [...this.all()].filter((one) => one.isThrough);
  }
}
