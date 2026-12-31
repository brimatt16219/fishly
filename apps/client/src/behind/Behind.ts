import * as THREE from 'three/webgpu';
import type { Thicket } from '../models/Thicket';
import { Mark } from './glass';
import type { Prepare } from './Hider';
import { type HouseParts, Houses } from './Houses';
import { bodyOf, Patience, type Sight, type Vec } from './hidden';

/** Seconds between two looks at who is hidden. */
const EVERY = 0.08;
/** How large a bobber is beside a body. */
const BOBBER = 0.3;

const across = new THREE.Vector3();
const upward = new THREE.Vector3();
const towards = new THREE.Vector3();
const triple = ({ x, y, z }: THREE.Vector3): Vec => [x, y, z];

/**
 * When a house hides the player it turns see-through, and they are drawn clear of it in their own
 * colours: they, all they hold, and their line with its bobber.
 */
export class BehindHouses {
  readonly houses: Houses;
  private readonly player = new Patience();
  private readonly bobber = new Patience();
  private readonly marks: readonly Mark[];
  private since = 0;
  /** Whether the shaders of the marks have been asked for. */
  private isMade = false;
  /** Milliseconds the last look took, for measuring. */
  took = 0;

  constructor(
    scene: THREE.Scene,
    standing: ReadonlyMap<string, readonly HouseParts[]>,
    thicket: Thicket,
    player: THREE.Object3D,
    line: THREE.Object3D,
    private readonly prepare: Prepare,
  ) {
    this.houses = new Houses(scene, standing, thicket, prepare);
    this.marks = [new Mark(player), new Mark(line)];
  }

  /** Whether the player is hidden just now. */
  get isHidden(): boolean {
    return this.player.isHidden;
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
      for (const mark of this.marks) void this.prepare(mark.sample());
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
      { at: player, size: 1, patience: this.player },
      { at: player && bobber, size: BOBBER, patience: this.bobber },
    ].map(({ at, size, patience }) => ({
      at,
      spots: at ? bodyOf(triple(at), sight, size) : [],
      isHidden: (share: number) => patience.update(since, share),
    }));
    this.houses.look(since, sight, bodies);
    const isMarked = this.houses.isAnyThrough;
    for (const mark of this.marks) mark.show(isMarked);
    this.took = performance.now() - from;
  }
}
