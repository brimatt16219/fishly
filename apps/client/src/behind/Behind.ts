import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { type HouseParts, Houses } from './Houses';
import { bodyOf, Patience, type Sight, type Vec } from './hidden';
import type { Behind as Mode } from './mode';
import { Shape } from './Shape';

/** Seconds between two looks at who is hidden. */
const EVERY = 0.08;
/** How large a bobber is beside a body. */
const BOBBER = 0.3;

const across = new THREE.Vector3();
const upward = new THREE.Vector3();
const towards = new THREE.Vector3();
const triple = ({ x, y, z }: THREE.Vector3): Vec => [x, y, z];

/** The two trials for a player behind a house (`mode.ts`): the house fades, or they shine through. */
export class BehindHouses {
  readonly houses: Houses;
  private readonly player: { patience: Patience; shape: Shape };
  private readonly bobber: { patience: Patience; shape: Shape };
  private since = 0;
  /** Whether the shader of a shape has been asked for. */
  private isMade = false;
  /** Milliseconds the last look took, for measuring. */
  took = 0;

  constructor(
    mode: Exclude<Mode, 'round'>,
    models: ModelLibrary,
    scene: THREE.Scene,
    standing: ReadonlyMap<string, readonly HouseParts[]>,
    player: THREE.Object3D,
    bobber: THREE.Object3D,
    private readonly prepare: (thing: THREE.Object3D) => Promise<void>,
  ) {
    this.houses = new Houses(models, scene, standing, mode === 'fade');
    this.houses.prepare = prepare;
    const one = (of: THREE.Object3D) => ({
      patience: new Patience(),
      shape: new Shape(of, mode === 'shape' ? 'flat' : 'rim'),
    });
    this.player = one(player);
    this.bobber = one(bobber);
  }

  /** Whether the player is hidden just now. */
  get isHidden(): boolean {
    return this.player.patience.isHidden;
  }

  /** Call every frame. `player` is nothing while the picture is not about them. */
  update(
    delta: number,
    camera: THREE.Camera,
    player: THREE.Vector3 | undefined,
    bobber: THREE.Vector3 | undefined,
  ): void {
    // Only once there is a picture of them: before, the renderer is not ready to make anything.
    if (player && !this.isMade) {
      this.isMade = true;
      void this.prepare(this.player.shape.sample());
    }
    this.houses.update(delta);
    this.since += delta;
    if (this.since < EVERY) return;
    const { since } = this;
    this.since = 0;
    const from = performance.now();
    camera.matrixWorld.extractBasis(across, upward, towards);
    const sight: Sight = {
      right: triple(across),
      up: triple(upward),
      towards: triple(towards),
    };
    const bodies = [
      { at: player, size: 1, who: this.player },
      { at: bobber, size: BOBBER, who: this.bobber },
    ].map(({ at, size, who }) => ({
      spots: at ? bodyOf(triple(at), sight, size) : [],
      isHidden: (share: number) => who.patience.update(since, share),
    }));
    this.houses.look(since, sight, bodies);
    for (const { patience, shape } of [this.player, this.bobber]) shape.show(patience.isHidden);
    this.took = performance.now() - from;
  }
}
