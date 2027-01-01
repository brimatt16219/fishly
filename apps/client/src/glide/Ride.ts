import { GLIDES } from '@fishly/content';
import { carryOf, type GlidePath, glidePaths } from '@fishly/shared';
import type * as THREE from 'three/webgpu';
import { buildBlobShadow } from '../character/BlobShadow';
import type { Character } from '../character/Character';

/** Every way down, measured once for this page. */
export const GLIDE_PATHS: ReadonlyMap<string, GlidePath> = glidePaths(GLIDES);

/** Seconds between two looks for the ground under them, which are dear. */
const LOOK_EVERY = 0.12;
/** This high over the ground they are drawn as large, and their shadow as small and light, as they get. */
const HIGHEST = 14;
const GROWS = 0.3;
const SHADOW = { near: 1.5, far: 0.8, dark: 0.5, light: 0.26 };
/** Steps that the shadow gets lighter by, not to creep. */
const STEPS = 6;
/** The room's word that a ride is over comes a little before or after the page has drawn it. */
const NEARLY = 1.6;

export interface RideWorld {
  models: { ready(name: string): boolean; spawn(name: string): THREE.Object3D };
  /** What is under a spot, however far below, or nothing over the sea. */
  ground: (x: number, z: number) => number | undefined;
  /** Where the shadow goes: a thing that the water does not reflect and that is no ground. */
  group: THREE.Object3D;
}

/**
 * Somebody on their way down by glider, the player's own or another's: the room says when
 * they set off, and the rest is worked out here. The camera has no perspective, so how high
 * they are is told by the shadow under them and by their size.
 */
export class Ride {
  private wing: THREE.Object3D | undefined;
  private readonly shadow = buildBlobShadow();
  private floor: number;
  private floorTo: number;
  private lookedAt = Number.NEGATIVE_INFINITY;
  isOver = false;
  /** Nothing carries them but the little that they weigh. */
  readonly isLeap: boolean;

  constructor(
    readonly path: GlidePath,
    private readonly character: Character,
    private readonly style: string,
    private readonly world: RideWorld,
    /** How long they have been under way. */
    public seconds = 0,
  ) {
    this.floor = path.at(seconds).y;
    this.floorTo = this.floor;
    this.shadow.visible = true;
    world.group.add(this.shadow);
    this.isLeap = carryOf(GLIDES, path.course.id)?.kind === 'leap';
    character.hangOn(undefined, this.isLeap);
  }

  /** Moves them on, and says which way they face. */
  step(delta: number): number {
    const { root } = this.character;
    if (this.isOver) return root.rotation.y;
    this.seconds += delta;
    const { path } = this;
    const { x, y, z, facing, bank } = path.at(this.seconds);
    this.hang();
    this.character.bank = bank;
    root.position.set(x, y, z);
    root.rotation.y = facing;
    this.look(x, z);
    this.floor += (this.floorTo - this.floor) * Math.min(1, delta * 12);
    const high = Math.min(1, Math.max(0, y - this.floor) / HIGHEST);
    root.scale.setScalar(1 + GROWS * high);
    this.shadow.position.set(x, Math.min(this.floor, y) + 0.05, z);
    this.shadow.scale.setScalar(SHADOW.near + (SHADOW.far - SHADOW.near) * high);
    const step = Math.round(high * STEPS) / STEPS;
    (this.shadow.material as THREE.MeshBasicNodeMaterial).opacity =
      SHADOW.dark + (SHADOW.light - SHADOW.dark) * step;
    this.shadow.visible = root.visible;
    if (this.seconds >= path.seconds) this.end();
    return facing;
  }

  /** The room says that they are down: the last of it is drawn to the end, more is not. */
  over(): void {
    if (this.path.seconds - this.seconds > NEARLY) this.end();
  }

  end(): void {
    if (this.isOver) return;
    this.isOver = true;
    this.character.letGo();
    this.character.root.scale.setScalar(1);
    this.shadow.removeFromParent();
    this.shadow.geometry.dispose();
    (this.shadow.material as THREE.Material).dispose();
  }

  /** The glider itself, as soon as its model is here. */
  private hang(): void {
    if (this.wing || this.isLeap) return;
    const carry = carryOf(GLIDES, this.path.course.id);
    if (carry?.kind === 'wind') return;
    const name = carry ? 'lorn-hook' : `glider-${this.style}`;
    if (this.world.models.ready(name)) {
      this.wing = this.world.models.spawn(name);
      this.character.hangOn(this.wing);
    }
  }

  private look(x: number, z: number): void {
    if (this.seconds - this.lookedAt < LOOK_EVERY) return;
    this.lookedAt = this.seconds;
    this.floorTo = Math.max(0, this.world.ground(x, z) ?? 0);
  }
}
