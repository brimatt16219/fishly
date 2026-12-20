import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { color, mix, modelPosition, positionLocal, vec3, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { LampLevel } from '../sky/lamps';
import type { Wind } from '../wind/Wind';
import { PALETTE } from './palette';

/**
 * What a surface of a model does. Most are `solid`. Leaves sway in the wind;
 * lamp glass and windows light up with the lamps at dusk. The Blender scripts
 * give each face one of these, as the name of its material.
 */
export const SLOTS = ['solid', 'leaves', 'lamp', 'window'] as const;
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
  /** Where its lamps shine from. */
  lights: Point[];
}

export interface ModelEntry {
  name: string;
  group: string;
  /** Stands on a surface, or has its origin at the sea's surface. */
  sits: 'ground' | 'water';
  variants: ModelVariant[];
}

export interface Catalog {
  /** The model file each group is in. */
  packs: Record<string, string>;
  models: ModelEntry[];
}

/** How far the top of a tree moves in a full wind, for each metre of its height. */
const LEAF_LEAN = 0.075;

function createMaterials(wind: Wind, lampLevel: LampLevel): Record<Slot, THREE.Material> {
  const solid = new ToonMaterial({ vertexColors: true });

  // Leaves lean with the gusts, further the higher up they are, so a crown
  // rocks on its trunk without changing shape.
  const leaves = new ToonMaterial({ vertexColors: true });
  const sway = wind.pushNode(modelPosition.xz).mul(positionLocal.y).mul(LEAF_LEAN);
  leaves.positionNode = positionLocal.add(
    vec3(wind.direction.x.mul(sway), 0, wind.direction.y.mul(sway)),
  );

  // Lamp glass is dull by day, and its own colour and glowing at night.
  const lamp = new THREE.MeshBasicNodeMaterial();
  const lit = vertexColor().rgb;
  lamp.colorNode = mix(color(PALETTE.lanternUnlit), lit, lampLevel);
  glows(lamp, lit.mul(lampLevel));

  const window = new ToonMaterial({ vertexColors: true });
  const windowLight = color(PALETTE.windowLit).mul(lampLevel);
  window.emissiveNode = windowLight.mul(0.9);
  glows(window, windowLight.mul(0.55));

  return { solid, leaves, lamp, window };
}

interface Piece {
  slot: Slot;
  geometry: THREE.BufferGeometry;
}

/**
 * Every scenery model, loaded once. The models are built in Blender by the
 * scripts in `tools/models` (`pnpm models`) and arrive as a few files, one per
 * group, with a catalogue of what is in them. Copies of a model share its
 * shape and its materials, so a hundred barrels cost little more than one.
 */
export class ModelLibrary {
  private readonly pieces = new Map<string, Piece[]>();
  private readonly entries = new Map<string, ModelEntry>();
  private readonly materials: Record<Slot, THREE.Material>;

  private constructor(
    readonly catalog: Catalog,
    files: readonly THREE.Object3D[],
    wind: Wind,
    lampLevel: LampLevel,
  ) {
    this.materials = createMaterials(wind, lampLevel);
    for (const entry of catalog.models) this.entries.set(entry.name, entry);
    for (const file of files) {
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
    }
  }

  static async load(
    wind: Wind,
    lampLevel: LampLevel,
    base = `${import.meta.env.BASE_URL}models/`,
  ): Promise<ModelLibrary> {
    const response = await fetch(`${base}catalog.json`);
    if (!response.ok) throw new Error('The model catalogue is missing. Run `pnpm models`.');
    const catalog = (await response.json()) as Catalog;
    const loader = new GLTFLoader();
    const files = await Promise.all(
      Object.values(catalog.packs).map(async (file) => (await loader.loadAsync(base + file)).scene),
    );
    return new ModelLibrary(catalog, files, wind, lampLevel);
  }

  /** What the catalogue says about a model. */
  entry(name: string): ModelEntry {
    const entry = this.entries.get(name);
    if (!entry) throw new Error(`There is no model called ${name}`);
    return entry;
  }

  /** A new copy of a model, standing at the origin. */
  spawn(name: string, variant = 0): THREE.Group {
    const entry = this.entry(name);
    const version = entry.variants[variant % entry.variants.length];
    const pieces = version && this.pieces.get(version.node);
    if (!version || !pieces) throw new Error(`Model ${name} is in the catalogue but not its file`);
    const group = new THREE.Group();
    group.name = version.node;
    for (const { slot, geometry } of pieces) {
      const mesh = new THREE.Mesh(geometry, this.materials[slot]);
      mesh.castShadow = slot !== 'lamp';
      mesh.receiveShadow = slot !== 'lamp';
      group.add(mesh);
    }
    return group;
  }
}
