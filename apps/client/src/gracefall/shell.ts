import { uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { aboutPlayer, giveWay } from '../render/giveWay';
import { ToonMaterial } from '../render/toon';

/** The great dome of Gracefall as it stands among the models. */
export const SHELL = { model: 'grace-dome', variant: 0 } as const;
/** How far round the player it opens in metres, in how many steps, and in how many seconds. */
const OPENS = { reach: 46, steps: 9, seconds: 0.5 } as const;
/** Seconds between two looks at whether it hides the player, and how high over their feet it is looked from. */
const LOOKS = { every: 0.15, high: 1 } as const;

/**
 * The shell of the great dome. Seen from the north or the west it stands before half of the palace,
 * where a round about the player would be a peephole. So all of it that stands before them gives way
 * while it hides them: its foot stays, and so does whatever of it lies behind them.
 */
class DomeShell {
  private readonly reach = uniform(0);
  readonly material = giveWay(
    new ToonMaterial({ vertexColors: true }),
    aboutPlayer(this.reach as unknown as THREE.Node<'float'>),
  );
  /** Where it stands now, if the palace is built. */
  stands: THREE.Object3D | undefined;
  private readonly ray = new THREE.Raycaster();
  private readonly from = new THREE.Vector3();
  private readonly way = new THREE.Vector3();
  private share = 0;
  private hides = false;
  private due = 0;

  /** Call every frame near it. */
  update(delta: number, player: THREE.Vector3, camera: THREE.Camera): void {
    this.due -= delta;
    if (this.due <= 0) {
      this.due = LOOKS.every;
      this.from.copy(player).setY(player.y + LOOKS.high);
      this.ray.set(this.from, this.way.setFromMatrixColumn(camera.matrixWorld, 2));
      this.hides = !!this.stands && this.ray.intersectObject(this.stands, true).length > 0;
    }
    const step = delta / OPENS.seconds;
    this.share = Math.min(1, Math.max(0, this.share + (this.hides ? step : -step)));
    this.reach.value = (Math.ceil(this.share * OPENS.steps) / OPENS.steps) * OPENS.reach;
  }
}

export const domeShell = new DomeShell();
