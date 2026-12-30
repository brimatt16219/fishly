import type { Dye } from '@fishly/content';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  attribute,
  color,
  floor,
  mix,
  modelPosition,
  positionLocal,
  sin,
  step,
  userData,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { BEHIND } from '../behind/mode';
import { brushed, giveWay } from '../render/giveWay';
import { glows } from '../render/glow';
import { OUTLINE, outlined } from '../render/outline';
import { ToonMaterial } from '../render/toon';
import type { LampLevel } from '../sky/lamps';
import type { Wind } from '../wind/Wind';
import { dyed } from './dyes';
import { fetchModelFile } from './packed';
import { PALETTE } from './palette';
import { oneColour } from './tinted';

/**
 * What a surface of a model does. Most are `solid`. Leaves sway in the wind;
 * lamp glass and windows light up with the lamps at dusk; a flame burns by day
 * as well, and the glow of a plant's tip breathes and sways with its leaves.
 * The Blender scripts give each face one of these, as the name of its material.
 */
export const SLOTS = [
  'solid',
  'leaves',
  'glow',
  'lamp',
  'flame',
  'window',
  'tint',
  'trim',
  'skin',
  'hair',
  'crown',
] as const;
/**
 * Surfaces of a character's parts that take the player's colours: the part's
 * own colour, its second one, skin, hair, and hair that a hat hides. Elsewhere, such as in
 * the gallery, they show the colour they were painted in Blender.
 */
export const CHARACTER_SLOTS = ['tint', 'trim', 'skin', 'hair', 'crown'] as const;
export type CharacterSlot = (typeof CHARACTER_SLOTS)[number];
export type Slot = (typeof SLOTS)[number];

type Point = [number, number, number];

/** One version of a model, as listed in `catalog.json`. */
export interface ModelVariant {
  /** Its name inside the model file. */
  node: string;
  triangles: number;
  /** The corners of the box it fits in, in metres from its origin. */
  min: Point;
  max: Point;
  /**
   * The ground covered by the parts of it below head height, seen from
   * above: [lowest x, lowest z, highest x, highest z]. Missing when all of
   * it is overhead.
   */
  feet?: [number, number, number, number];
  /** Where its lamps shine from. */
  lights: Point[];
}

export interface ModelEntry {
  name: string;
  group: string;
  /**
   * Stands on a surface, has its origin at the sea's surface, hangs from a
   * character's joint, is fixed to a wall behind it, or hangs in the air over
   * everything else.
   */
  sits: 'ground' | 'water' | 'joint' | 'wall' | 'air' | 'free';
  variants: ModelVariant[];
}

export interface Catalog {
  /** The model file each group is in. */
  packs: Record<string, string>;
  models: ModelEntry[];
}

/** Where one copy of a model stands. */
export interface Placement {
  model: string;
  variant?: number;
  x: number;
  y: number;
  z: number;
  /** Turned about the upright axis, in radians. */
  turn?: number;
  /** Its size, where 1 is as built. */
  scale?: number;
  /** Tipped over sideways, in radians, as a boat pulled up a beach is. */
  lean?: number;
  /** Other colours than its own, for a model of the kits (`dyes.ts`). */
  dye?: Dye;
  /** The colour of its `tint` surfaces, as a player has painted it. */
  tint?: number;
}

/** Copies of models, joined together. */
export interface Placed {
  /** One mesh for each kind of surface, however many copies there are. */
  group: THREE.Group;
  /** Where the copies' lamps shine from, in the order the copies were given. */
  lights: THREE.Vector3[];
  /** For each of the things asked for in `apart`: which triangles are its own. */
  spans: Map<Placement, Span[]>;
}

/** What one thing has of a joined shape: from which corner of its list on, and how many. */
export interface Span {
  mesh: THREE.Mesh;
  start: number;
  count: number;
}

/** Surfaces that give light, which no shadow falls on or comes from. */
const SHINES: ReadonlySet<Slot> = new Set(['glow', 'lamp', 'flame']);

/** How far the top of a tree moves in a full wind, for each metre of its height. */
const LEAF_LEAN = 0.075;
/** How fast glowing tips breathe: once in four seconds. */
const BREATH = (Math.PI * 2) / 4;
/** Groups named so hold the kits that places are put together from, what stands on one islet alone, in the rooms under it, in the aquarium halls or at the altar, a boss, the great fish of the hunts, what is worn against the weather, the animals won by kindness, what a festival lays over the town, gliders, or what rods do at the reel: fetched when needed. */
const LATER_PACKS = [
  'kit-',
  'islet-',
  'inside-',
  'half-pint',
  'aquarium',
  'grotto',
  'ithmere',
  'orrowen',
  'weatherback',
  'clamorne',
  'still-on-line',
  'hunts',
  'weather-gear',
  'festival',
  'pets',
  'gliders',
  'moments',
  'opening',
  'shore',
];
/** Milliseconds before a file that did not come is asked for again. */
const RETRY_MS = 5000;
/** The name of the value that tells a leaf where its own tree stands. */
const BASE = 'base';

type Materials = Record<Slot, THREE.Material> & {
  /** Leaves, and glowing tips, for copies that have been joined together. */
  leavesTogether: THREE.Material;
  glowTogether: THREE.Material;
};

/**
 * What becomes of a surface before the player: nothing, it gives way to them in a round, or it
 * is `glass`: see-through all over, by as much as its mesh says (`userData.cover`).
 */
type Way = 'none' | 'round' | 'glass';

/** Seen through evenly, with the dark line round it that it has when solid. What is nearest of it is laid down before (`near`). */
function glassy<M extends THREE.NodeMaterial>(material: M): M {
  material.transparent = true;
  material.depthWrite = false;
  material.opacityNode = userData('cover', 'float') as unknown as THREE.Node<'float'>;
  outlined(material, OUTLINE.dark);
  return material;
}

/**
 * Every kind of surface there is. With `gives`, whatever is before the player
 * or over them gives way to them, and leaves are brushed aside
 * (`render/giveWay.ts`): for places where things stand close and high.
 */
function createMaterials(wind: Wind, lampLevel: LampLevel, kind: Way = 'none'): Materials {
  const gives = kind === 'round';
  const way = <M extends THREE.NodeMaterial>(material: M): M =>
    gives ? giveWay(material) : kind === 'glass' ? glassy(material) : material;
  // In the trials of `?behind=` only leaves still open in a round: houses are never cut.
  const wall = <M extends THREE.NodeMaterial>(material: M): M =>
    gives && BEHIND !== 'round' ? material : way(material);
  const solid = wall(new ToonMaterial({ vertexColors: true }));

  // Leaves lean with the gusts, further the higher up they are, so a crown
  // rocks on its trunk without changing shape. Every leaf of a tree has to
  // feel the same gust, which is the one where the tree stands.
  type Place = Parameters<Wind['pushNode']>[0];
  type Height = typeof positionLocal.y;
  const swaying = (place: Place, height: Height) => {
    const sway = wind.pushNode(place).mul(height).mul(LEAF_LEAN);
    return positionLocal.add(vec3(wind.direction.x.mul(sway), 0, wind.direction.y.mul(sway)));
  };
  const leafMaterial = (place: Place, height: Height): ToonMaterial => {
    const material = way(new ToonMaterial({ vertexColors: true }));
    material.positionNode = swaying(place, height);
    return material;
  };
  const leaves = leafMaterial(modelPosition.xz, positionLocal.y);
  // When copies are joined together every leaf is already at its place in
  // the world, so each one carries the spot where its own tree stands.
  const base = attribute(BASE, 'vec3');
  const leavesTogether = leafMaterial(base.xz, positionLocal.y.sub(base.y));
  if (gives) {
    leavesTogether.positionNode = swaying(base.xz, positionLocal.y.sub(base.y)).add(
      brushed(base, positionLocal.y.sub(base.y)),
    );
  }

  // The tips of glowing plants breathe slowly, each stand in its own time, in
  // three steps of light. By day they only show their colour.
  const glowMaterial = (place: Place, height: Height): THREE.MeshBasicNodeMaterial => {
    const material = way(new THREE.MeshBasicNodeMaterial());
    material.positionNode = swaying(place, height);
    const breath = sin(wind.seconds.mul(BREATH).add(place.x.mul(0.9)).add(place.y.mul(1.7)));
    const strength = floor(breath.mul(0.5).add(0.5).mul(2.99)).mul(0.14).add(0.72);
    const tip = vertexColor().rgb.mul(strength);
    material.colorNode = tip.mul(lampLevel.mul(0.3).add(0.7));
    glows(material, tip.mul(lampLevel.mul(0.75)));
    return material;
  };
  const glow = glowMaterial(modelPosition.xz, positionLocal.y);
  const glowTogether = glowMaterial(base.xz, positionLocal.y.sub(base.y));

  // Lamp glass is dull by day, and its own colour and glowing at night.
  const lamp =
    kind === 'glass' ? way(new THREE.MeshBasicNodeMaterial()) : new THREE.MeshBasicNodeMaterial();
  const lit = vertexColor().rgb;
  lamp.colorNode = mix(color(PALETTE.lanternUnlit), lit, lampLevel);
  glows(lamp, lit.mul(lampLevel));

  // A flame shows its colour at every hour, and glows more in the dark.
  const flame =
    kind === 'glass' ? way(new THREE.MeshBasicNodeMaterial()) : new THREE.MeshBasicNodeMaterial();
  flame.colorNode = lit;
  glows(flame, lit.mul(lampLevel.mul(0.7).add(0.3)));

  const window = wall(new ToonMaterial({ vertexColors: true }));
  const windowLight = color(PALETTE.windowLit).mul(lampLevel);
  // Glass is dark, and all of it lights up. Paper on the wall of a room is pale, and keeps its colour.
  const paper = step(0.3, vertexColor().r).mul(step(0.18, vertexColor().b));
  const papered = vertexColor()
    .rgb.mul(vec3(1, 0.72, 0.42))
    .mul(lampLevel)
    .mul(0.62);
  window.emissiveNode = mix(windowLight.mul(0.9), papered, paper);
  glows(window, mix(windowLight.mul(0.55), papered.mul(0.34), paper));

  return {
    solid,
    leaves,
    glow,
    lamp,
    flame,
    window,
    tint: solid,
    trim: solid,
    skin: solid,
    hair: solid,
    crown: solid,
    leavesTogether,
    glowTogether,
  };
}

export interface Piece {
  slot: Slot;
  geometry: THREE.BufferGeometry;
}

/** One piece of one copy: its shape, and where the copy stands. */
interface Part {
  geometry: THREE.BufferGeometry;
  matrix: THREE.Matrix4;
  /** Whose it is, if that is asked for. */
  of?: Placement;
  dye?: Dye;
  tint?: number;
}

/**
 * Joins pieces into one shape, each moved to where its copy stands. With
 * `bases`, every corner also carries the spot its own copy stands on, which
 * is how a leaf knows which tree it belongs to.
 */
/** Corners joined between two pauses, about a millisecond of work. */
const CORNERS_A_STEP = 1500;

function* join(parts: readonly Part[], bases: boolean): Generator<void, THREE.BufferGeometry> {
  let corners = 0;
  let indices = 0;
  for (const { geometry } of parts) {
    const count = geometry.getAttribute('position').count;
    corners += count;
    indices += geometry.index ? geometry.index.count : count;
  }
  const positions = new Float32Array(corners * 3);
  const normals = new Float32Array(corners * 3);
  const colours = new Float32Array(corners * 3);
  const stands = bases ? new Float32Array(corners * 3) : undefined;
  const index = new Uint32Array(indices);

  const point = new THREE.Vector3();
  let corner = 0;
  let next = 0;
  let rested = 0;
  for (const { geometry, matrix, dye, tint } of parts) {
    if (corner - rested > CORNERS_A_STEP) {
      rested = corner;
      yield;
    }
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const colour =
      tint !== undefined
        ? oneColour(position.count, tint)
        : dye
          ? dyed(geometry, dye)
          : geometry.getAttribute('color');
    for (let i = 0; i < position.count; i++) {
      const at = (corner + i) * 3;
      point.fromBufferAttribute(position, i).applyMatrix4(matrix).toArray(positions, at);
      point.fromBufferAttribute(normal, i).transformDirection(matrix).toArray(normals, at);
      // `getX` gives the colour as a number from 0 to 1 however the file stored it.
      colours[at] = colour.getX(i);
      colours[at + 1] = colour.getY(i);
      colours[at + 2] = colour.getZ(i);
      stands?.set(matrix.elements.slice(12, 15), at);
    }
    const source = geometry.index;
    const count = source ? source.count : position.count;
    for (let i = 0; i < count; i++) index[next + i] = corner + (source ? source.getX(i) : i);
    next += count;
    corner += position.count;
  }

  const joined = new THREE.BufferGeometry();
  joined.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  joined.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  joined.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  if (stands) joined.setAttribute(BASE, new THREE.BufferAttribute(stands, 3));
  joined.setIndex(new THREE.BufferAttribute(index, 1));
  // Asked for as soon as it is drawn, and too long over a large shape for the same frame.
  yield;
  joined.computeBoundingBox();
  yield;
  joined.computeBoundingSphere();
  return joined;
}

/**
 * Every scenery model, loaded once. The models are built in Blender by the
 * scripts in `tools/models` (`pnpm models`) and arrive as a few files, one per
 * group, with a catalogue of what is in them. An islet's own file comes later,
 * when a boat nears it, and the aquarium halls' when a player nears their doors. Copies of a model share its
 * shape and its materials, so a hundred barrels cost little more than one.
 */
export class ModelLibrary {
  private readonly pieces = new Map<string, Piece[]>();
  private readonly entries = new Map<string, ModelEntry>();
  private readonly materials: Materials;
  /** The same for what gives way to a player. */
  private readonly giving: Materials;
  /** The same for a house that is seen through, made when the first one is. */
  private glass: Materials | undefined;
  private near: { still: THREE.Material; sways: THREE.Material } | undefined;
  private readonly loader = new GLTFLoader();
  /** The groups whose files are here, and those sent for. */
  private readonly held = new Set<string>();
  private readonly asked = new Set<string>();

  private constructor(
    readonly catalog: Catalog,
    private readonly base: string,
    private readonly wind: Wind,
    private readonly lampLevel: LampLevel,
  ) {
    this.materials = createMaterials(wind, lampLevel);
    this.giving = createMaterials(wind, lampLevel, 'round');
    for (const entry of catalog.models) this.entries.set(entry.name, entry);
  }

  /** Takes in the models of one file. */
  private add(group: string, file: THREE.Object3D): void {
    for (const node of file.children) {
      const pieces: Piece[] = [];
      node.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const name = (child.material as THREE.Material).name;
        const slot = SLOTS.find((candidate) => candidate === name);
        if (!slot) throw new Error(`Model ${node.name} has a surface of unknown kind "${name}"`);
        pieces.push({ slot, geometry: child.geometry as THREE.BufferGeometry });
      });
      this.pieces.set(node.name, pieces);
    }
    this.held.add(group);
  }

  /** Whether the models of a group are here. */
  holds(group: string): boolean {
    return this.held.has(group);
  }

  /**
   * Sends for the models of a group, once. If they do not come, as when the
   * connection drops at sea, asking again a little later tries again.
   */
  fetch(group: string): void {
    const file = this.catalog.packs[group];
    if (this.holds(group) || this.asked.has(group) || !file) return;
    this.asked.add(group);
    this.open(file).then(
      (scene) => this.add(group, scene),
      () => setTimeout(() => this.asked.delete(group), RETRY_MS),
    );
  }

  /** Fetches one file and reads what is in it. */
  private async open(file: string): Promise<THREE.Object3D> {
    const bytes = await fetchModelFile(this.base + file, import.meta.env.PROD);
    return (await this.loader.parseAsync(bytes, this.base)).scene;
  }

  /** Loads every model but the islets' and the halls', whose files are fetched as a player nears them, unless `all`. */
  static async load(
    wind: Wind,
    lampLevel: LampLevel,
    all = false,
    base = `${import.meta.env.BASE_URL}models/`,
    /** Told the share of the packs that are there, from 0 to 1. */
    onProgress: (share: number) => void = () => {},
  ): Promise<ModelLibrary> {
    const response = await fetch(`${base}catalog.json`);
    if (!response.ok) throw new Error('The model catalogue is missing. Run `pnpm models`.');
    const catalog = (await response.json()) as Catalog;
    const library = new ModelLibrary(catalog, base, wind, lampLevel);
    const packs = Object.entries(catalog.packs).filter(
      ([group]) => all || !LATER_PACKS.some((later) => group.startsWith(later)),
    );
    let there = 0;
    await Promise.all(
      packs.map(async ([group, file]) => {
        library.add(group, await library.open(file));
        onProgress(++there / packs.length);
      }),
    );
    return library;
  }

  /** The same as `entry`, or nothing for a model that is not in the catalogue. */
  known(name: string): ModelEntry | undefined {
    return this.entries.get(name);
  }

  /** What the catalogue says about a model. */
  entry(name: string): ModelEntry {
    const entry = this.entries.get(name);
    if (!entry) throw new Error(`There is no model called ${name}`);
    return entry;
  }

  private version(name: string, variant: number): { version: ModelVariant; pieces: Piece[] } {
    const entry = this.entry(name);
    const version = entry.variants[variant % entry.variants.length];
    const pieces = version && this.pieces.get(version.node);
    if (!version || !pieces) throw new Error(`Model ${name} is in the catalogue but not its file`);
    return { version, pieces };
  }

  /**
   * Stands many copies of models in the world, joined together. Everything
   * given in one call becomes a single shape for each kind of surface, so a
   * whole village goes to the graphics card in three or four calls instead
   * of hundreds. What is joined cannot be moved afterwards; use `spawn` for
   * anything that has to move on its own.
   */
  place(placements: readonly Placement[]): Placed {
    const steps = this.placeSlowly(placements);
    for (;;) {
      const step = steps.next();
      if (step.done) return step.value;
    }
  }

  /**
   * The same, a little at a time, for building while the game is drawn. What
   * `gives` leaves out whatever of it stands before a player or over them. The
   * things in `apart` can be told from the rest afterwards, by their spans, and
   * their leaves are as whole as they are.
   */
  *placeSlowly(
    placements: readonly Placement[],
    gives = false,
    apart?: ReadonlySet<Placement>,
  ): Generator<void, Placed> {
    const materials = gives ? this.giving : this.materials;
    const parts = new Map<Slot, Part[]>();
    const kept = new Map<Slot, Part[]>();
    const spans = new Map<Placement, Span[]>();
    const lights: THREE.Vector3[] = [];
    const position = new THREE.Vector3();
    const turn = new THREE.Quaternion();
    const angles = new THREE.Euler(0, 0, 0, 'YXZ');
    const size = new THREE.Vector3();
    for (const spot of placements) {
      const { version, pieces } = this.version(spot.model, spot.variant ?? 0);
      const scale = spot.scale ?? 1;
      turn.setFromEuler(angles.set(0, spot.turn ?? 0, spot.lean ?? 0));
      const matrix = new THREE.Matrix4().compose(
        position.set(spot.x, spot.y, spot.z),
        turn,
        size.set(scale, scale, scale),
      );
      for (const { slot, geometry } of pieces) {
        const isKept = apart?.has(spot) === true && gives && (slot === 'leaves' || slot === 'glow');
        const lists = isKept ? kept : parts;
        const list = lists.get(slot) ?? [];
        const tint = slot === 'tint' ? spot.tint : undefined;
        list.push({
          geometry,
          matrix,
          ...(apart?.has(spot) && { of: spot }),
          ...(spot.dye && { dye: spot.dye }),
          ...(tint !== undefined && { tint }),
        });
        lists.set(slot, list);
      }
      for (const [x, y, z] of version.lights) {
        lights.push(new THREE.Vector3(x, y, z).applyMatrix4(matrix));
      }
    }

    const group = new THREE.Group();
    for (const [slot, list, isKept] of SLOTS.flatMap((slot) =>
      [parts.get(slot), kept.get(slot)].map((list, i) => [slot, list, i === 1] as const),
    )) {
      if (!list) continue;
      // What sways has to know which of the copies it belongs to.
      const sways = slot === 'leaves' || slot === 'glow';
      const together = slot === 'glow' ? 'glowTogether' : 'leavesTogether';
      const mesh = new THREE.Mesh(
        yield* join(list, sways),
        (isKept ? this.materials : materials)[sways ? together : slot],
      );
      mesh.name = slot;
      mesh.castShadow = !SHINES.has(slot);
      mesh.receiveShadow = !SHINES.has(slot);
      group.add(mesh);
      let start = 0;
      for (const { geometry, of } of list) {
        const count = geometry.index?.count ?? geometry.getAttribute('position').count;
        if (of) spans.set(of, [...(spans.get(of) ?? []), { mesh, start, count }]);
        start += count;
      }
    }
    return { group, lights, spans };
  }

  /**
   * What a joined shape of this kind of surface is drawn with while it is seen through: first how
   * near it is, without a colour, and then its nearest side alone.
   */
  seenThrough(slot: string): { near: THREE.Material; surface: THREE.Material } {
    this.glass ??= createMaterials(this.wind, this.lampLevel, 'glass');
    const sways = slot === 'leaves' || slot === 'glow';
    if (!this.near) {
      const near = () => new THREE.MeshBasicNodeMaterial({ transparent: true, colorWrite: false });
      this.near = { still: near(), sways: near() };
      // It has to sway as its leaves do, or they would hide themselves.
      const { positionNode } = this.glass.leavesTogether as THREE.NodeMaterial;
      (this.near.sways as THREE.NodeMaterial).positionNode = positionNode;
    }
    const known = SLOTS.find((one) => one === slot) ?? 'solid';
    return {
      near: sways ? this.near.sways : this.near.still,
      surface:
        this.glass[
          known === 'leaves' ? 'leavesTogether' : known === 'glow' ? 'glowTogether' : known
        ],
    };
  }

  /**
   * One plant as two shapes at most, for drawing many of it at once: what of it
   * is lit, trunk and leaves together, and what glows. Whoever draws them gives
   * every copy its `base`, the spot it stands on, as an attribute of that name.
   */
  growth(
    name: string,
    variant = 0,
    dye?: Dye,
  ): { geometry: THREE.BufferGeometry; material: THREE.Material; glows: boolean }[] {
    const { pieces } = this.version(name, variant);
    const still = new THREE.Matrix4();
    return [false, true].flatMap((glows) => {
      const parts = pieces
        .filter(({ slot }) => (slot === 'glow') === glows)
        .map(({ geometry }): Part => ({ geometry, matrix: still, ...(dye && { dye }) }));
      if (parts.length === 0) return [];
      const steps = join(parts, false);
      let step = steps.next();
      while (!step.done) step = steps.next();
      const material = this.giving[glows ? 'glowTogether' : 'leavesTogether'];
      return [{ geometry: step.value, material, glows }];
    });
  }

  /** The shapes of a model, one for each kind of surface, to build with. */
  partsOf(name: string, variant = 0): readonly Piece[] {
    return this.version(name, variant).pieces;
  }

  /** Whether a model is here. If its file has yet to come, it is sent for. */
  ready(name: string): boolean {
    const group = this.entries.get(name)?.group;
    if (!group) return false;
    if (!this.holds(group)) this.fetch(group);
    return this.holds(group);
  }

  /** Whether the catalogue has a model of this name. */
  has(name: string): boolean {
    return this.entries.has(name);
  }

  /** A new copy of a model, standing at the origin, in other colours if a dye is given. */
  spawn(name: string, variant = 0, dye?: Dye): THREE.Group {
    const { version, pieces } = this.version(name, variant);
    const group = new THREE.Group();
    group.name = version.node;
    for (const { slot, geometry: own } of pieces) {
      const geometry = dye ? own.clone().setAttribute('color', dyed(own, dye)) : own;
      const mesh = new THREE.Mesh(geometry, this.materials[slot]);
      // By this the small pictures know a flame, which keeps its colour, from lamp glass.
      mesh.name = slot;
      mesh.castShadow = !SHINES.has(slot);
      mesh.receiveShadow = !SHINES.has(slot);
      group.add(mesh);
    }
    return group;
  }
}
