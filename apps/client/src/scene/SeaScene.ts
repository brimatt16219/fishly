import { INSIDE_ROOMS, OFF_CHART, SEA, type SeaPlace } from '@fishly/content';
import { WALL_WAYS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { HouseParts } from '../behind/Houses';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { Thicket } from '../models/Thicket';
import type { LampLevel, LampSpot, Lamps } from '../sky/lamps';
import { landFalls } from '../water/Pools';
import type { Wind } from '../wind/Wind';
import type { Cell } from './cells';
import {
  type BuiltPlace,
  buildPlace,
  clearPlace,
  clearPlants,
  PLACES,
  type PlaceParts,
} from './places';

/**
 * The world: the sea and whichever places in it are near the player. A place
 * is built as a boat comes towards it, a little in each frame, and taken down
 * once it is well behind, so the sea can hold any number of islands and a
 * phone only ever carries a few. A place too large for that comes in parts
 * (`LargePlaceData`), and each part comes and goes by itself in the same way,
 * as a player walks or sails.
 */

/**
 * Metres from a place's edge at which it is built, and at which it is taken
 * down. At the helm the view reaches about 55 m, and the fastest boat takes nine
 * seconds from the one to the other. The gap between the two keeps a boat that turns
 * about from building the same island over and over.
 */
export const LOAD_WITHIN = 140;
export const UNLOAD_BEYOND = 210;
/**
 * The same for a small place, of which there are many and close together: it
 * is quick to build, and out of every picture well before this.
 */
const SMALL = 45;
export const SMALL_LOAD_WITHIN = 110;
export const SMALL_UNLOAD_BEYOND = 155;
/**
 * However close together places lie, no more than so many of the nearest are
 * built, and so many kept: any further one is far out of the picture.
 */
const MOST_BUILT = 3;
const MOST_KEPT = 5;
/**
 * The same for a part of a large place, from the edge of its ground, and with
 * no number of them that is too many: how many can lie so near follows from
 * how large they are. The first leaves the fastest boat three seconds before
 * any of it could be in the picture.
 */
export const PART_LOAD_WITHIN = 95;
export const PART_UNLOAD_BEYOND = 118;
/**
 * The most milliseconds of a frame spent building what is still far off, what
 * will soon be in the picture, and how near each of those is. Nearer than the
 * last a player cannot wait: they have been put there, and it is built at once.
 */
const BUILD_MS = 3;
const HURRIED_MS = 8;
const HURRY_WITHIN = 58;
/** Within this of a place, and of a part of one, there is no waiting. */
const NOW_WITHIN = LOAD_WITHIN / 4;
const PART_NOW_WITHIN = 22;
/** How many tufts of grass are kept for places that are not standing. They are slow to grow again. */
const TUFTS_KEPT = 80_000;
/** How far a player goes before the falls that throw rings are chosen again, in metres. */
const FALLS_EVERY = 6;
/** The most lamps that shine on the ground at once. The quality level may use fewer. */
const MOST_LIGHTS = 8;

/** The parts of the places that come in parts. */
const PARTS = PLACES.flatMap(({ id, part }) => (part ? [{ id, ...part }] : []));
type Part = Pick<(typeof PARTS)[number], 'id' | 'box' | 'tall'>;
/** The places that are built whole: of the sea, and those that are on no chart. */
const EVERY_PLACE = [...SEA.places, ...OFF_CHART].filter(
  ({ id }) => !PARTS.some(({ of }) => of === id),
);
/** The rooms of insides, which stand only when asked for by name. */
const ROOMS = INSIDE_ROOMS.map(({ sea }) => sea);
/** A wall that is seen edge on hides nothing, and stays. */
const EDGE_ON = -0.1;

/** Metres from a spot to the edge of a place, below nothing inside it. */
const toEdge = (place: SeaPlace, x: number, z: number): number =>
  Math.hypot(place.x - x, place.z - z) - place.radius;

/** Metres from a spot to the ground of a part, nothing on it. */
const toPart = ({ box: [minX, minZ, maxX, maxZ] }: Part, x: number, z: number): number =>
  Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));

/** Which parts of large places should stand for a player at a spot, given those that do, nearest first. */
export function partsWanted(
  parts: readonly Part[],
  standing: (id: string) => boolean,
  x: number,
  z: number,
): string[] {
  return parts
    .map((part) => ({ id: part.id, away: toPart(part, x, z), tall: part.tall ?? 0 }))
    .filter(
      ({ id, away, tall }) => away - tall <= (standing(id) ? PART_UNLOAD_BEYOND : PART_LOAD_WITHIN),
    )
    .sort((a, b) => a.away - b.away)
    .map(({ id }) => id);
}

/** Which places should stand, nearest first, for a player at a spot, given those that do. */
export function placesWanted(
  places: readonly SeaPlace[],
  standing: (id: string) => boolean,
  x: number,
  z: number,
): string[] {
  return places
    .map((place) => ({
      id: place.id,
      away: toEdge(place, x, z),
      small: place.radius < SMALL,
    }))
    .filter(({ id, away, small }) =>
      standing(id)
        ? away <= (small ? SMALL_UNLOAD_BEYOND : UNLOAD_BEYOND)
        : away <= (small ? SMALL_LOAD_WITHIN : LOAD_WITHIN),
    )
    .sort((a, b) => a.away - b.away)
    .filter(({ id }, i) => i < (standing(id) ? MOST_KEPT : MOST_BUILT))
    .map(({ id }) => id);
}

/** The room of an inside that the player is in, and those behind doors near them. */
export interface RoomsWanted {
  here?: string;
  near: readonly string[];
}

export class SeaScene {
  readonly scene = new THREE.Scene();
  /** The lantern lights and how brightly they burn. The sky turns them up at dusk. */
  readonly lamps: Lamps & { spots: LampSpot[] };
  /**
   * What stands now, in lists that change in place as places come and go:
   * grass and reeds, the land, docks and stairs, and the cells of everything
   * else.
   */
  readonly plants: THREE.InstancedMesh[] = [];
  readonly ground: THREE.Object3D[] = [];
  readonly decks: THREE.Object3D[] = [];
  readonly cells: Cell[] = [];
  /** The houses that stand, by the place they stand on, for whatever fades them (`behind/Houses.ts`). */
  readonly houses = new Map<string, readonly HouseParts[]>();
  /** Told of plants as they are put into the world, to thin them for the quality level. */
  onPlants: (plants: readonly THREE.InstancedMesh[]) => void = () => {};
  /** The longest step of building a place while sailing, in milliseconds, for measuring. */
  longestStep = 0;

  /** Makes the shaders of something that is still hidden, beside the game (`PixelPipeline.prepare`). */
  set prepare(prepare: (thing: THREE.Object3D) => Promise<void>) {
    this.making = prepare;
    this.thicket.prepare = prepare;
  }
  private making: ((thing: THREE.Object3D) => Promise<void>) | undefined;

  /** The plants of the kits, on whatever stands. */
  readonly thicket: Thicket;

  private readonly built = new Map<string, BuiltPlace>();
  /** Plants of places that have been taken down, kept for the next visit, the longest kept first. */
  private readonly grown = new Map<string, readonly THREE.InstancedMesh[]>();
  private building: { id: string; steps: Generator<void, BuiltPlace> } | undefined;
  /** What has been built and is still to be shown, a shape to a frame: a graphics card takes each in as it is first drawn. */
  private hidden: { id: string; shape: THREE.Object3D; made?: 'asked' | 'done' }[] = [];
  /** Where the falls were last chosen from. */
  private fallsFrom: { x: number; z: number } | undefined;
  private readonly packs = new Map<string, readonly string[]>();

  constructor(
    private readonly models: ModelLibrary,
    private readonly wind: Wind,
    level: LampLevel,
    start: { x: number; z: number },
  ) {
    this.scene.background = new THREE.Color(PALETTE.deepWater);
    this.thicket = new Thicket(models);
    this.scene.add(this.thicket.group);
    // A few lights, moved to the lanterns nearest the player as they walk.
    // Their number never changes, as every surface is drawn for that many.
    const lights = Array.from({ length: MOST_LIGHTS }, () => new THREE.PointLight());
    this.scene.add(...lights);
    this.lamps = { lights, level, spots: [] };
    this.finish(start.x, start.z);
    lights.forEach((light, index) => {
      light.position.copy(this.lamps.spots[index] ?? new THREE.Vector3(start.x, 3, start.z));
    });
  }

  /** The places and parts of places that stand now, for tests. */
  get standing(): string[] {
    return [...this.built.keys()];
  }

  /** What is heard now and then on what stands. */
  get sounds(): NonNullable<PlaceParts['sounds']> {
    return this.standing.flatMap((id) => this.partsOf(id).sounds ?? []);
  }

  /** What should stand for a player at a spot, nearest first, and how far off each is. */
  private wanted(x: number, z: number): { id: string; away: number; isPart: boolean }[] {
    const isBuilt = (id: string): boolean => this.built.has(id);
    const wanted = [
      ...placesWanted(EVERY_PLACE, isBuilt, x, z).map((id) => {
        const place = EVERY_PLACE.find((one) => one.id === id);
        return { id, away: place ? toEdge(place, x, z) : 0, isPart: false };
      }),
      ...partsWanted(PARTS, isBuilt, x, z).map((id) => {
        const part = PARTS.find((one) => one.id === id);
        return { id, away: part ? toPart(part, x, z) : 0, isPart: true };
      }),
    ];
    return wanted.sort((a, b) => a.away - b.away);
  }

  /**
   * Builds and takes down what the player's place asks for, a little at a
   * time. Call every frame. `rooms` are those of insides that are asked for by
   * name, and `seen` is what the camera looks at, where that is somewhere
   * else, as in a flight over a place.
   */
  update(
    x: number,
    z: number,
    { rooms = { near: [] }, seen }: { rooms?: RoomsWanted; seen?: { x: number; z: number } } = {},
  ): void {
    const wanted = this.wanted(x, z);
    for (const one of seen ? this.wanted(seen.x, seen.z) : []) {
      if (!wanted.some(({ id }) => id === one.id)) wanted.push(one);
    }
    // In a room nothing out of doors is seen, so nobody waits for that.
    if (rooms.here) for (const one of wanted) one.away = LOAD_WITHIN;
    // The room the player is in first, for nothing else is seen from there.
    const isKnown = (id: string): boolean => ROOMS.some((room) => room.id === id);
    const inside = [...new Set([...(rooms.here ? [rooms.here] : []), ...rooms.near])];
    wanted.unshift(
      ...inside.filter(isKnown).map((id) => ({
        id,
        away: id === rooms.here ? 0 : LOAD_WITHIN,
        isPart: false,
      })),
    );
    const isWanted = (id: string): boolean => wanted.some((one) => one.id === id);
    for (const id of [...this.built.keys()]) if (!isWanted(id)) this.takeDown(id);
    if (this.building && !isWanted(this.building.id)) {
      this.thicket.clear(this.building.id);
      this.building = undefined;
    }
    this.chooseFalls(x, z);
    if (!this.building) {
      const next = wanted.find(({ id }) => !this.built.has(id) && this.ready(id));
      if (next) this.building = { id: next.id, steps: this.stepsOf(next.id) };
    }
    const { building } = this;
    const { away = 0, isPart = false } = wanted.find(({ id }) => id === building?.id) ?? {};
    const isNow = building !== undefined && away < (isPart ? PART_NOW_WITHIN : NOW_WITHIN);
    // A frame shows something or builds something, and never does both.
    if (this.show(wanted) && !isNow) return;
    if (!building) return;
    const most = isPart && away < HURRY_WITHIN ? HURRIED_MS : BUILD_MS;
    const from = performance.now();
    let before = from;
    for (;;) {
      const step = building.steps.next();
      const now = performance.now();
      if (!isNow) this.longestStep = Math.max(this.longestStep, now - before);
      before = now;
      if (step.done) {
        this.building = undefined;
        this.putUp(building.id, step.value, isNow);
        return;
      }
      if (!isNow && now - from > most) return;
    }
  }

  /** Shows the next shape of what is built, or all of a place that the player stands on. Says whether it did. */
  private show(wanted: readonly { id: string; away: number; isPart: boolean }[]): boolean {
    const [first] = this.hidden;
    if (!first) return false;
    const one = wanted.find(({ id }) => id === first.id);
    const isNow = one !== undefined && one.away < (one.isPart ? PART_NOW_WITHIN : NOW_WITHIN);
    if (this.making && !isNow && first.made !== 'done') {
      if (!first.made) {
        first.made = 'asked';
        this.making(first.shape).then(() => {
          first.made = 'done';
        });
      }
      return false;
    }
    first.shape.visible = true;
    this.hidden.shift();
    if (isNow) {
      for (const { id, shape } of this.hidden) if (id === first.id) shape.visible = true;
      this.hidden = this.hidden.filter(({ id }) => id !== first.id);
    }
    return true;
  }

  /** Has the falls near the player throw their rings. */
  private chooseFalls(x: number, z: number): void {
    const { fallsFrom } = this;
    if (fallsFrom && Math.hypot(fallsFrom.x - x, fallsFrom.z - z) < FALLS_EVERY) return;
    this.fallsFrom = { x, z };
    landFalls(
      this.standing.flatMap((id) => this.partsOf(id).falls ?? []),
      x,
      z,
    );
  }

  /** Builds the place at a spot now, all of it, if its models are here. */
  private finish(x: number, z: number): void {
    const [next] = this.wanted(x, z);
    if (!next || this.built.has(next.id) || !this.ready(next.id)) return;
    const steps = this.stepsOf(next.id);
    for (;;) {
      const step = steps.next();
      if (step.done) {
        this.putUp(next.id, step.value, true);
        return;
      }
    }
  }

  /** The model files that a place needs: its own, or for a part whichever hold what stands on it. */
  private packsOf(id: string): readonly string[] {
    const known = this.packs.get(id);
    if (known) return known;
    const place = this.partsOf(id);
    const { shore, cliffs, lawn, walkways, things, afloat } = place;
    const sides = (place.sides ?? []).map((side) => side.things);
    const used = [shore, cliffs, lawn, walkways, things, afloat, ...sides].flatMap((list) =>
      list.map(({ model }) => this.models.entry(model).group),
    );
    // The kits are everybody's, and so are the parts of a big island: a place has whichever of them it stands something up from.
    const groups = place.part
      ? used
      : [
          ...[place.pack, place.alsoPack].flatMap((pack) => pack ?? []),
          ...used.filter((group) => /^(kit|islet)-/.test(group)),
        ];
    const packs = [...new Set(groups)];
    this.packs.set(id, packs);
    return packs;
  }

  /** Whether a place's models are here. If they are not, they are sent for. */
  private ready(id: string): boolean {
    const missing = this.packsOf(id).filter((pack) => !this.models.holds(pack));
    for (const pack of missing) this.models.fetch(pack);
    return missing.length === 0;
  }

  /** Leaves out the walls of rooms that stand between the camera and the floor. Call every frame. */
  faceCamera(yaw: number): void {
    for (const { sides } of this.built.values()) {
      for (const { way, group } of sides) {
        group.visible = Math.cos((way / WALL_WAYS) * Math.PI * 2 - yaw) > EDGE_ON;
      }
    }
  }

  private partsOf(id: string): PlaceParts {
    const parts = PLACES.find((place) => place.id === id);
    if (!parts) throw new Error(`Nothing is known of the place ${id}`);
    return parts;
  }

  private stepsOf(id: string): Generator<void, BuiltPlace> {
    return buildPlace(this.partsOf(id), this.models, this.wind, this.thicket, this.grown.get(id));
  }

  private putUp(id: string, place: BuiltPlace, isNow: boolean): void {
    this.built.set(id, place);
    if (place.houses.length > 0) this.houses.set(id, place.houses);
    this.grown.delete(id);
    if (!isNow) {
      for (const shape of [...place.group.children, ...place.plants]) {
        shape.visible = false;
        this.hidden.push({ id, shape });
      }
    } else for (const plant of place.plants) plant.visible = true;
    this.scene.add(place.group, ...place.plants);
    this.onPlants(place.plants);
    this.relist();
  }

  private takeDown(id: string): void {
    const place = this.built.get(id);
    if (!place) return;
    this.built.delete(id);
    this.houses.delete(id);
    this.hidden = this.hidden.filter((one) => one.id !== id);
    this.scene.remove(place.group, ...place.plants);
    this.thicket.clear(id);
    clearPlace(place);
    this.grown.set(id, place.plants);
    this.forget();
    this.relist();
  }

  /** Lets go of the plants of the places left longest ago, once more are kept than a phone should carry. */
  private forget(): void {
    const tufts = (plants: readonly THREE.InstancedMesh[]): number =>
      plants.reduce((sum, { instanceMatrix }) => sum + instanceMatrix.count, 0);
    let kept = [...this.grown.values()].reduce((sum, plants) => sum + tufts(plants), 0);
    for (const [id, plants] of [...this.grown]) {
      if (kept <= TUFTS_KEPT) return;
      if (id === this.building?.id) continue;
      kept -= tufts(plants);
      this.grown.delete(id);
      clearPlants(plants);
    }
  }

  private relist(): void {
    this.fallsFrom = undefined;
    const all = [...this.built.values()];
    const fill = <T>(list: T[], items: readonly T[]): void => {
      list.splice(0, list.length, ...items);
    };
    fill(
      this.plants,
      all.flatMap((place) => place.plants),
    );
    fill(
      this.ground,
      all.flatMap((place) => place.ground),
    );
    fill(
      this.decks,
      all.flatMap((place) => place.decks),
    );
    fill(
      this.cells,
      all.flatMap((place) => place.cells),
    );
    fill(
      this.lamps.spots,
      all.flatMap((place) => place.spots),
    );
  }
}
