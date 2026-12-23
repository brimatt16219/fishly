import { INSIDE_ROOMS, OFF_CHART, SEA, type SeaPlace } from '@fishly/content';
import { WALL_WAYS } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { LampLevel, LampSpot, Lamps } from '../sky/lamps';
import type { Wind } from '../wind/Wind';
import type { Cell } from './cells';
import { type BuiltPlace, buildPlace, clearPlace, PLACES, type PlaceParts } from './places';

/**
 * The world: the sea and whichever places in it are near the player. A place
 * is built as a boat comes towards it, a little in each frame, and taken down
 * once it is well behind, so the sea can hold any number of islands and a
 * phone only ever carries a few.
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
/** The most milliseconds of a frame spent building a place that is still far off. */
const BUILD_MS = 3;
/** The most lamps that shine on the ground at once. The quality level may use fewer. */
const MOST_LIGHTS = 8;

/** The places of the sea, and those that are on no chart. */
const EVERY_PLACE = [...SEA.places, ...OFF_CHART];
/** The rooms of insides, which stand only when asked for by name. */
const ROOMS = INSIDE_ROOMS.map(({ sea }) => sea);
/** A wall that is seen edge on hides nothing, and stays. */
const EDGE_ON = -0.1;

/** Metres from a spot to the edge of a place, below nothing inside it. */
const toEdge = (place: SeaPlace, x: number, z: number): number =>
  Math.hypot(place.x - x, place.z - z) - place.radius;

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
  /** Told of plants as they are put into the world, to thin them for the quality level. */
  onPlants: (plants: readonly THREE.InstancedMesh[]) => void = () => {};
  /** The longest step of building a place while sailing, in milliseconds, for measuring. */
  longestStep = 0;

  private readonly built = new Map<string, BuiltPlace>();
  /** Plants of places that have been taken down, kept for the next visit. */
  private readonly grown = new Map<string, readonly THREE.InstancedMesh[]>();
  private building: { id: string; steps: Generator<void, BuiltPlace> } | undefined;

  constructor(
    private readonly models: ModelLibrary,
    private readonly wind: Wind,
    level: LampLevel,
    start: { x: number; z: number },
  ) {
    this.scene.background = new THREE.Color(PALETTE.deepWater);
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

  /** The places that stand now, for tests. */
  get standing(): string[] {
    return [...this.built.keys()];
  }

  /** Builds and takes down what the player's place asks for, a little at a time. Call every frame. */
  update(x: number, z: number, rooms: RoomsWanted = { near: [] }): void {
    const isKnown = (id: string): boolean => ROOMS.some((room) => room.id === id);
    const out = placesWanted(EVERY_PLACE, (id) => this.built.has(id), x, z);
    // The room the player is in first, for nothing else is seen from there.
    const inside = [...(rooms.here ? [rooms.here] : []), ...rooms.near];
    const wanted = [...new Set(inside.filter(isKnown)), ...out];
    for (const id of [...this.built.keys()]) if (!wanted.includes(id)) this.takeDown(id);
    if (this.building && !wanted.includes(this.building.id)) this.building = undefined;
    if (!this.building) {
      const id = wanted.find((one) => !this.built.has(one) && this.ready(one));
      if (id) this.building = { id, steps: this.stepsOf(id) };
    }
    const { building } = this;
    if (!building) return;
    // A player who was put down on an island cannot wait for it.
    const here = EVERY_PLACE.find((place) => place.id === building.id);
    const near =
      building.id === rooms.here ||
      (rooms.here === undefined && here !== undefined && toEdge(here, x, z) < LOAD_WITHIN / 4);
    const from = performance.now();
    let before = from;
    for (;;) {
      const step = building.steps.next();
      const now = performance.now();
      if (!near) this.longestStep = Math.max(this.longestStep, now - before);
      before = now;
      if (step.done) {
        this.building = undefined;
        this.putUp(building.id, step.value);
        return;
      }
      if (!near && now - from > BUILD_MS) return;
    }
  }

  /** Builds the place at a spot now, all of it, if its models are here. */
  private finish(x: number, z: number): void {
    const [id] = placesWanted(EVERY_PLACE, (one) => this.built.has(one), x, z);
    if (!id || this.built.has(id) || !this.ready(id)) return;
    const steps = this.stepsOf(id);
    for (;;) {
      const step = steps.next();
      if (step.done) {
        this.putUp(id, step.value);
        return;
      }
    }
  }

  /** Whether a place's models are here. If they are not, they are sent for. */
  private ready(id: string): boolean {
    const { pack, alsoPack } = this.partsOf(id);
    const missing = [pack, alsoPack].filter((one) => one !== undefined && !this.models.holds(one));
    for (const one of missing) if (one) this.models.fetch(one);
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
    return buildPlace(this.partsOf(id), this.models, this.wind, this.grown.get(id));
  }

  private putUp(id: string, place: BuiltPlace): void {
    this.built.set(id, place);
    this.grown.set(id, place.plants);
    this.scene.add(place.group, ...place.plants);
    this.onPlants(place.plants);
    this.relist();
  }

  private takeDown(id: string): void {
    const place = this.built.get(id);
    if (!place) return;
    this.built.delete(id);
    this.scene.remove(place.group, ...place.plants);
    clearPlace(place);
    this.relist();
  }

  private relist(): void {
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
