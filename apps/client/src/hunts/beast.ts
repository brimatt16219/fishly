import type { Hunt } from '@fishly/content';
import type { HuntMood, OnWay } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { HuntSound } from '../audio/huntRecipes';
import type { Spark } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { bodyMaterial, type Level, levelOf, lightMaterial, ON_WATER, poolOfLight } from './glow';

/** The models' own file, sent for as one comes near. */
export const HUNTS_PACK = 'hunts';

export interface BeastWorld {
  models: ModelLibrary;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
  spark: (spark: Spark) => void;
  playAt: (sound: HuntSound, x: number, z: number, note?: number) => void;
  shake: (pixels: number, seconds: number) => void;
  /** How high the ground or the planks are at a spot, if there are any. */
  ground: (x: number, z: number) => number | undefined;
}

/** A great fish as the page has it this frame. */
export interface Sighted {
  hunt: Hunt;
  mood: HuntMood;
  /** Seconds it has been so. */
  since: number;
  along: number;
  at: OnWay;
  strength: number;
  lines: number;
  count: number;
  taken: readonly number[];
  /** Metres along its way where it comes up next, or 0. */
  next: number;
  /** The mark on the player's own bar, 0 to 1, while they have a line on it. */
  pull: number | undefined;
  /** Where the one is that is on the player's own hook, of those that everybody lands for themselves. */
  hooked?: THREE.Vector3 | undefined;
  /** Seconds that the player has been pulling at that one. */
  fought?: number;
  /** Where the player stands, and how often they have done its work well. */
  player?: THREE.Vector3;
  worked?: number;
}

/**
 * A great fish as this page draws it. A new hunt has a class of its own in this
 * folder, and a line in `makeBeast`.
 */
export abstract class Beast {
  readonly group = new THREE.Group();
  /** What lies on the water, which the water must not show again as its mirror. */
  readonly light = new THREE.Group();
  /** Where lamps shine from it, for the lights on the ground. */
  readonly spots: THREE.Vector3[] = [];
  /** How much of it is there, and how brightly it shines, 0 to 1 and over. */
  protected readonly there: Level = levelOf(0);
  protected readonly shine: Level = levelOf(1);
  protected readonly seconds: Level = levelOf(0);
  protected readonly body: THREE.Material;
  protected readonly lit = lightMaterial(this.there, this.shine, this.seconds);
  private isBuilt = false;
  /** Seconds it has been drawn for: it comes up over the first few. */
  protected age = 0;
  private wasMood = '';

  /** `own`: the share of its colour that it has by itself, also at night. */
  constructor(
    protected readonly world: BeastWorld,
    own = 0.12,
  ) {
    this.body = bodyMaterial(this.there, own);
  }

  protected abstract build(): void;
  protected abstract draw(sees: Sighted, seconds: number, delta: number): void;
  /** Where a line on it is fast, for somebody who stands at a spot. */
  abstract hook(sees: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3;

  update(sees: Sighted, seconds: number, delta: number): void {
    const { models } = this.world;
    if (!this.isBuilt) {
      models.fetch(HUNTS_PACK);
      if (!models.holds(HUNTS_PACK)) return;
      this.build();
      this.isBuilt = true;
    }
    this.seconds.value = seconds;
    // On joining in the middle of it, it has long been there.
    if (this.age === 0 && sees.since > 6) this.age = 10;
    this.age += delta;
    this.draw(sees, seconds, delta);
    const { mood } = sees;
    if (mood === this.wasMood) return;
    const before = this.wasMood;
    this.wasMood = mood;
    if (before !== '' && sees.since < 1.5) this.turned(sees, before);
  }

  /** It has gone from one thing to the next: what is heard and felt of that. */
  protected turned(_sees: Sighted, _before: string): void {}

  /** A round of light on the water, which is moved to where it belongs. */
  protected pool(color: THREE.ColorRepresentation, reach: number, level: Level): THREE.Mesh {
    const { geometry, material } = poolOfLight(color, reach, level);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = ON_WATER;
    mesh.renderOrder = 2;
    this.light.add(mesh);
    return mesh;
  }

  /** Something flat under it on the water, such as its shade. */
  protected flat(material: THREE.Material, wide: number, long: number): THREE.Mesh {
    const plane = new THREE.PlaneGeometry(wide, long);
    plane.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(plane, material);
    mesh.renderOrder = 1;
    this.light.add(mesh);
    return mesh;
  }

  /** Splashes in a ring. */
  protected splashes(at: { x: number; z: number }, out: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const way = (i / count) * Math.PI * 2;
      this.world.splash(at.x + Math.sin(way) * out, at.z + Math.cos(way) * out, 6, 1.7);
    }
  }

  /** Sparks that fly up from a spot and fall. */
  protected sparks(
    ramp: readonly THREE.Color[],
    x: number,
    y: number,
    z: number,
    count: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const way = Math.random() * Math.PI * 2;
      const fast = 0.6 + Math.random();
      this.world.spark({
        x,
        y,
        z,
        vx: Math.sin(way) * fast,
        vy: 1.2 + Math.random() * 1.4,
        vz: Math.cos(way) * fast,
        gravity: 4,
        life: 0.8,
        ramp,
        shapes: ['star', 'plus', 'dot'],
      });
    }
  }

  /** A model in the materials of this beast, which come and go with it. */
  protected dressed(name: string, variant = 0): THREE.Group {
    const group = this.world.models.spawn(name, variant);
    for (const part of group.children) {
      if (part instanceof THREE.Mesh) {
        part.material = part.castShadow === false ? this.lit : this.body;
      }
    }
    return group;
  }

  dispose(): void {
    this.group.removeFromParent();
    this.light.removeFromParent();
    for (const root of [this.group, this.light]) {
      root.traverse((part) => {
        // The models' shapes are the library's; what was made here goes.
        if (part instanceof THREE.InstancedMesh) part.dispose();
        else if (part instanceof THREE.Mesh && root === this.light) part.geometry.dispose();
      });
    }
    this.body.dispose();
    this.lit.dispose();
  }
}

/** Colours of the palette for sparks, from first to last. */
export const rampOf = (...names: (keyof typeof PALETTE)[]): THREE.Color[] =>
  names.map((name) => new THREE.Color(PALETTE[name]));

export const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Moves a value towards another, as fast as `rate` a second allows. */
export const towards = (value: number, target: number, rate: number, delta: number): number =>
  value + (target - value) * Math.min(1, delta * rate);
