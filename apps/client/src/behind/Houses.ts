import * as THREE from 'three/webgpu';
import type { ModelLibrary, Span } from '../models/ModelLibrary';
import { covered, mayCover, type Seen, type Sight, shareOf } from './hidden';

/** The things that make up one house: for each the box it stands in, and the triangles that are its own. */
export type HouseParts = readonly { box: THREE.Box3; spans: readonly Span[] }[];

/** How much of a house covers what is behind it, step by step as it fades. It comes back the other way. */
const STEPS = [0.75, 0.5, 0.35, 0.24] as const;
const STEP_SECONDS = 0.05;
/** A house takes part in hiding somebody from this share of them on, and no longer below that one. */
const TAKES_PART = 0.2;
const LETS_GO = 0.1;
/** Seconds that a house which hides nobody any more stays see-through. */
const LINGERS = 0.35;
/** Drawn after every light and shade that lies on the ground behind it, or its depth would hide them. */
export const ORDER = 20;

const triple = ({ x, y, z }: THREE.Vector3): [number, number, number] => [x, y, z];

/** The corners of one thing, as they were joined. Kept from when it is first asked for. */
class Thing {
  private readonly min: [number, number, number];
  private readonly max: [number, number, number];
  private corners: { positions: ArrayLike<number>; index: ArrayLike<number> }[] | undefined;

  constructor(
    box: THREE.Box3,
    readonly spans: readonly Span[],
  ) {
    this.min = triple(box.min);
    this.max = triple(box.max);
  }

  covers(body: readonly Seen[], sight: Sight): number {
    if (!mayCover(body, sight, this.min, this.max)) return 0;
    this.corners ??= this.spans.map(({ mesh, start, count }) => ({
      positions: mesh.geometry.getAttribute('position').array,
      index: (mesh.geometry.index?.array ?? []).slice(start, start + count),
    }));
    let bits = 0;
    for (const { positions, index } of this.corners) bits |= covered(body, sight, positions, index);
    return bits;
  }
}

/**
 * One house. Solid, it is a part of the joined shapes of its cell. To be seen through, its
 * triangles are taken out of their lists and drawn by themselves, which costs the houses that
 * stay solid nothing at all.
 */
class House {
  /** How far it has faded: 0 is solid, and then the steps. */
  step = 0;
  wanted = false;
  /** Seconds since it last hid anybody. */
  idle = 0;
  private since = 0;
  private readonly things: readonly Thing[];
  private glass: { group: THREE.Group; own: { span: Span; index: Uint32Array }[] } | undefined;
  private made: 'no' | 'asked' | 'yes' = 'no';

  constructor(
    parts: HouseParts,
    private readonly models: ModelLibrary,
    private readonly scene: THREE.Scene,
  ) {
    this.things = parts.map(({ box, spans }) => new Thing(box, spans));
  }

  covers(body: readonly Seen[], sight: Sight): number {
    return this.things.reduce((bits, thing) => bits | thing.covers(body, sight), 0);
  }

  /** Fades or comes back by a step when it is time. Says whether it is solid and wants to stay so. */
  update(delta: number, prepare: (thing: THREE.Object3D) => Promise<void>): boolean {
    if (!this.wanted && this.step === 0) return true;
    if (this.wanted && this.made !== 'yes') {
      this.ask(prepare);
      return false;
    }
    this.since += delta;
    if (this.since < STEP_SECONDS) return false;
    this.since = 0;
    const next = Math.min(STEPS.length, Math.max(0, this.step + (this.wanted ? 1 : -1)));
    if (next === this.step) return false;
    if (this.step === 0) this.swap(true);
    if (next === 0) this.swap(false);
    this.step = next;
    const cover = STEPS[next - 1];
    if (cover !== undefined) {
      this.glass?.group.traverse((part) => {
        part.userData.cover = cover;
      });
    }
    return false;
  }

  /** Has its shaders made beside the game: until then it stays solid. */
  ask(prepare: (thing: THREE.Object3D) => Promise<void>): void {
    if (this.made !== 'no') return;
    this.made = 'asked';
    this.glass ??= this.build();
    prepare(this.glass.group).then(() => {
      this.made = 'yes';
    });
  }

  /** Which kinds of surface it has. */
  get slots(): string[] {
    return this.things.flatMap(({ spans }) => spans.map(({ mesh }) => mesh.name));
  }

  /** Lets go of its own shapes. Those it was joined into are let go of with their place. */
  dispose(): void {
    if (!this.glass) return;
    this.scene.remove(this.glass.group);
    this.glass.group.traverse((part) => {
      if (part instanceof THREE.Mesh) (part.geometry as THREE.BufferGeometry).dispose();
    });
  }

  private build(): NonNullable<House['glass']> {
    const group = new THREE.Group();
    const own = this.things.flatMap(({ spans }) =>
      spans.map((span) => ({
        span,
        index: Uint32Array.from(
          (span.mesh.geometry.index?.array ?? []).slice(span.start, span.start + span.count),
        ),
      })),
    );
    const byMesh = new Map<THREE.Mesh, Uint32Array[]>();
    for (const { span, index } of own) {
      byMesh.set(span.mesh, [...(byMesh.get(span.mesh) ?? []), index]);
    }
    for (const [mesh, lists] of byMesh) {
      const index = new Uint32Array(lists.reduce((sum, { length }) => sum + length, 0));
      let at = 0;
      for (const list of lists) {
        index.set(list, at);
        at += list.length;
      }
      const geometry = new THREE.BufferGeometry();
      for (const [name, attribute] of Object.entries(mesh.geometry.attributes)) {
        geometry.setAttribute(name, attribute as THREE.BufferAttribute);
      }
      geometry.setIndex(new THREE.BufferAttribute(index, 1));
      geometry.boundingSphere = mesh.geometry.boundingSphere;
      geometry.boundingBox = mesh.geometry.boundingBox;
      const { near, surface } = this.models.seenThrough(mesh.name);
      for (const [order, material] of [near, surface].entries()) {
        const part = new THREE.Mesh(geometry, material);
        part.name = mesh.name;
        part.renderOrder = ORDER + order;
        part.layers.mask = mesh.layers.mask;
        // Its shadow stays as it was: whoever stands behind it stands in its shade.
        part.castShadow = order === 1 && mesh.name !== 'lamp' && mesh.name !== 'flame';
        part.receiveShadow = mesh.receiveShadow;
        part.raycast = () => {};
        part.userData.cover = STEPS[0];
        group.add(part);
      }
    }
    return { group, own };
  }

  /** Takes it out of the joined shapes and shows its own, or the other way round. */
  private swap(isGlass: boolean): void {
    if (!this.glass) return;
    for (const { span, index } of this.glass.own) {
      const list = span.mesh.geometry.index;
      if (!list) continue;
      // All of its triangles become a single point, which draws nothing.
      if (isGlass)
        (list.array as Uint32Array).fill(index[0] ?? 0, span.start, span.start + span.count);
      else (list.array as Uint32Array).set(index, span.start);
      list.addUpdateRange(span.start, span.count);
      list.needsUpdate = true;
    }
    if (isGlass) this.scene.add(this.glass.group);
    else this.scene.remove(this.glass.group);
  }
}

/** Every house that stands, and which of them are seen through. */
export class Houses {
  /** Makes shaders ahead (`PixelPipeline.prepare`). */
  prepare: (thing: THREE.Object3D) => Promise<void> = () => Promise.resolve();
  private readonly places = new Map<string, { from: readonly HouseParts[]; houses: House[] }>();
  /** Kinds of surface whose glass has been asked for before anybody was hidden. */
  private readonly ahead = new Set<string>();

  constructor(
    private readonly models: ModelLibrary,
    private readonly scene: THREE.Scene,
    /** By place, changed as places come and go (`SeaScene.houses`). */
    private readonly standing: ReadonlyMap<string, readonly HouseParts[]>,
    private readonly fades: boolean,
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
      const houses = from.map((parts) => new House(parts, this.models, this.scene));
      this.places.set(id, { from, houses });
      if (!this.fades) continue;
      for (const house of houses) {
        if (house.slots.every((slot) => this.ahead.has(slot))) continue;
        for (const slot of house.slots) this.ahead.add(slot);
        house.ask(this.prepare);
      }
    }
  }

  private *all(): Generator<House> {
    for (const { houses } of this.places.values()) yield* houses;
  }

  /**
   * How much of each body is covered, and by whom. Houses that cover somebody who `isHidden` are
   * to fade. Call a few times a second, with the seconds since the last time.
   */
  look(
    delta: number,
    sight: Sight,
    bodies: readonly { spots: readonly Seen[]; isHidden: (share: number) => boolean }[],
  ): void {
    this.follow();
    const seen = bodies.map(({ spots }) => {
      const by: { house: House; share: number }[] = [];
      let bits = 0;
      for (const house of this.all()) {
        const own = house.covers(spots, sight);
        if (own) by.push({ house, share: shareOf(own) });
        bits |= own;
      }
      return { by, share: shareOf(bits) };
    });
    const hides = new Map<House, number>();
    for (const [i, { by, share }] of seen.entries()) {
      if (!bodies[i]?.isHidden(share)) continue;
      for (const one of by) hides.set(one.house, Math.max(one.share, hides.get(one.house) ?? 0));
    }
    if (!this.fades) return;
    for (const house of this.all()) {
      const share = hides.get(house) ?? 0;
      if (share >= (house.wanted ? LETS_GO : TAKES_PART)) {
        house.wanted = true;
        house.idle = 0;
      } else if (house.wanted) {
        house.idle += delta;
        if (house.idle > LINGERS) house.wanted = false;
      }
    }
  }

  /** Has the houses fade and come back, step by step. Call every frame. */
  update(delta: number): void {
    if (!this.fades) return;
    for (const house of this.all()) house.update(delta, this.prepare);
  }

  /** How many are not solid just now, for measuring. */
  get faded(): number {
    return [...this.all()].filter(({ step }) => step > 0).length;
  }
}
