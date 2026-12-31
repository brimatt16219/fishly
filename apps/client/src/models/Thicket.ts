import type { Dye } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary, Placement } from './ModelLibrary';

/** The kits of plants. Wherever anything of them stands, it is drawn from here. */
const GROWS = /^(steam-(?!(vent|stones)$)|dawn-|glim-|shore-)/;

/** Whether a model is a plant of the kits, of which a place has hundreds. */
export const isGrowth = (model: string): boolean => GROWS.test(model);

/** One plant that stands somewhere: where, its matrix, and how far out it reaches. */
export interface Plant {
  /** Its shape and colouring. */
  kind: string;
  x: number;
  y: number;
  z: number;
  matrix: Float32Array;
  reach: number;
  /** How far it goes to a side and up from its spot, in metres. */
  wide: number;
  high: number;
  /** Not drawn here just now, because it is seen through (`behind/Houses.ts`). */
  isOut?: boolean;
}

/** All plants of one shape and colouring. */
interface Kind {
  meshes: THREE.InstancedMesh[];
  bases: THREE.InstancedBufferAttribute;
  /** The plants, by the place or part they stand on. */
  plants: Map<string, Plant[]>;
  /** Those of them that are near the picture. */
  near: Plant[];
  /** Whether its shaders are made. Until then none of it is drawn. */
  made: boolean;
}

/** How far the middle of the picture moves before what is drawn is chosen again, in metres. */
const EVERY = 3;
/** Metres past the edge of the picture that are drawn all the same, for shadows and crowns that lean in. */
const MARGIN = 3 + EVERY;
/** The fewest copies room is kept for. It doubles as more are needed. */
const LEAST = 32;
/** A plant lower than this hides nobody who stands behind it. */
const TALL = 1.6;

/**
 * The plants of the kits, hundreds to a place, each drawn as a copy of one
 * shape. A shape is on the graphics card once, however many places use it, and
 * only the copies near the picture are drawn: as the player walks, the nearest
 * are chosen again. A place that is built or taken down only adds or drops a
 * list of spots, so plants take no time while a boat comes near.
 */
export class Thicket {
  readonly group = new THREE.Group();
  private readonly kinds = new Map<string, Kind>();
  private readonly holds = new Set<string>();
  private readonly chosen = { x: Number.NaN, z: 0, reach: 0 };
  /** How many stand and how many of them are drawn, for measuring. */
  readonly count = { standing: 0, drawn: 0 };
  /** Makes the shaders of something that is still hidden, beside the game. Without it they are made as it is first drawn. */
  prepare: ((thing: THREE.Object3D) => Promise<void>) | undefined;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'thicket';
  }

  /** Plants what stands on a place or a part of one, a little at a time. */
  *plant(id: string, placements: readonly Placement[]): Generator<void, void> {
    const position = new THREE.Vector3();
    const turn = new THREE.Quaternion();
    const angles = new THREE.Euler(0, 0, 0, 'YXZ');
    const size = new THREE.Vector3();
    const matrix = new THREE.Matrix4();
    const lists = new Map<string, Plant[]>();
    let tried = 0;
    for (const spot of placements) {
      if (++tried % 150 === 0) yield;
      const { model, variant = 0, dye, scale = 1 } = spot;
      const key = `${model} ${variant} ${dye ?? ''}`;
      if (!this.kinds.has(key)) {
        this.kinds.set(key, this.kindOf(model, variant, dye));
        yield;
      }
      const list = lists.get(key) ?? [];
      lists.set(key, list);
      const { min, max } = this.models.entry(model).variants[variant] ?? {
        min: [0, 0, 0] as const,
        max: [0, 0, 0] as const,
      };
      turn.setFromEuler(angles.set(0, spot.turn ?? 0, spot.lean ?? 0));
      matrix.compose(position.set(spot.x, spot.y, spot.z), turn, size.set(scale, scale, scale));
      const wide = scale * Math.max(-min[0], max[0], -min[2], max[2]);
      list.push({
        kind: key,
        wide: wide * Math.SQRT2 + scale * max[1] * Math.sin(Math.abs(spot.lean ?? 0)),
        high: scale * max[1],
        x: spot.x,
        y: spot.y,
        z: spot.z,
        matrix: new Float32Array(matrix.elements),
        // What is tall is seen from farther below it.
        reach: wide + scale * max[1] * 1.6,
      });
    }
    yield;
    for (const [key, list] of lists) this.kinds.get(key)?.plants.set(id, list);
    this.holds.add(id);
    this.chosen.x = Number.NaN;
  }

  /** Lets go of all that stands on a place. */
  clear(id: string): void {
    if (!this.holds.delete(id)) return;
    for (const kind of this.kinds.values()) kind.plants.delete(id);
    this.chosen.x = Number.NaN;
  }

  /** Chooses what is drawn: all within `reach` metres of the middle of the picture. Call every frame. */
  update(x: number, z: number, reach: number): void {
    const { chosen } = this;
    if (Math.hypot(chosen.x - x, chosen.z - z) < EVERY && chosen.reach === reach) return;
    Object.assign(chosen, { x, z, reach });
    const far = reach + MARGIN;
    this.count.standing = 0;
    this.count.drawn = 0;
    for (const kind of this.kinds.values()) {
      const near: Plant[] = [];
      for (const list of kind.plants.values()) {
        this.count.standing += list.length;
        for (const plant of list) {
          if ((plant.x - x) ** 2 + (plant.z - z) ** 2 < (far + plant.reach) ** 2) near.push(plant);
        }
      }
      if (!kind.made) near.length = 0;
      this.count.drawn += near.length;
      kind.near = near;
      this.fill(kind);
    }
  }

  /** The plants as tall as a person that stand within so many metres of a spot, of those near the picture. Puts them into `out`. */
  tallNear(x: number, z: number, within: number, out: Set<Plant>): void {
    for (const { near } of this.kinds.values()) {
      for (const plant of near) {
        if (plant.high < TALL) continue;
        if (Math.hypot(plant.x - x, plant.z - z) < within) out.add(plant);
      }
    }
  }

  /** What a plant is drawn with. */
  shapesOf({ kind }: Plant): readonly THREE.InstancedMesh[] {
    return this.kinds.get(kind)?.meshes ?? [];
  }

  /** Has one plant not drawn, for whoever draws it in another way, or drawn again. */
  leaveOut(plant: Plant, isOut: boolean): void {
    plant.isOut = isOut;
    const kind = this.kinds.get(plant.kind);
    if (kind) this.fill(kind);
  }

  private kindOf(model: string, variant: number, dye?: Dye): Kind {
    const bases = new THREE.InstancedBufferAttribute(new Float32Array(LEAST * 3), 3);
    const meshes = this.models.growth(model, variant, dye).map(({ geometry, material, glows }) => {
      geometry.setAttribute('base', bases);
      const mesh = new THREE.InstancedMesh(geometry, material, LEAST);
      mesh.name = `${model} ${variant}`;
      mesh.castShadow = !glows;
      mesh.receiveShadow = !glows;
      // Chosen here by what is near the picture, all of them at once.
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.count = 0;
      mesh.raycast = () => {};
      this.group.add(mesh);
      return mesh;
    });
    const kind: Kind = { meshes, bases, plants: new Map(), near: [], made: !this.prepare };
    if (this.prepare) {
      Promise.all(meshes.map(this.prepare)).then(() => {
        kind.made = true;
        this.chosen.x = Number.NaN;
      });
    }
    return kind;
  }

  private fill(kind: Kind): void {
    const near = kind.near.filter(({ isOut }) => !isOut);
    if (near.length > kind.bases.count) this.widen(kind, near.length);
    const { meshes, bases } = kind;
    for (const [i, { x, y, z }] of near.entries()) bases.setXYZ(i, x, y, z);
    bases.needsUpdate = true;
    for (const mesh of meshes) {
      const array = mesh.instanceMatrix.array as Float32Array;
      for (const [i, { matrix }] of near.entries()) array.set(matrix, i * 16);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.count = near.length;
      mesh.visible = near.length > 0;
    }
  }

  /** Makes room for more copies. The shapes stay; only the lists of spots are new. */
  private widen(kind: Kind, least: number): void {
    let room = kind.bases.count;
    while (room < least) room *= 2;
    kind.bases = new THREE.InstancedBufferAttribute(new Float32Array(room * 3), 3);
    kind.meshes = kind.meshes.map((old) => {
      const geometry = old.geometry.clone();
      geometry.setAttribute('base', kind.bases);
      const mesh = new THREE.InstancedMesh(geometry, old.material, room);
      mesh.name = old.name;
      mesh.castShadow = old.castShadow;
      mesh.receiveShadow = old.receiveShadow;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      this.group.remove(old);
      this.group.add(mesh);
      old.geometry.dispose();
      old.dispose();
      return mesh;
    });
  }
}
