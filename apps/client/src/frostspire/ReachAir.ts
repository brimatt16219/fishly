import { FROST } from '@fishly/content';
import { step } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { Falling, type FallingFrame } from '../weather/Falling';
import { REACH_AT } from './look';

/** What the air is measured by, but for how fast and how much. */
export interface AirFrame extends Omit<FallingFrame, 'velocity' | 'density'> {
  wind: THREE.Vector2;
  blown: number;
  /** The share of what drifts that is drawn. */
  share: number;
}

const MOST = 1100;
/** The ground and the water close by it, half its length along x and z. */
const HALF = { x: 186, z: 126 } as const;

/**
 * Snow over the Reach and nowhere else: a few slow flakes at most hours, and
 * in a whiteout so many, and so nearly flat, that one goes from flag to flag.
 * What tells of a bite is drawn over it.
 */
export class ReachAir {
  readonly group = new THREE.Group();
  private readonly flakes: Falling;
  private readonly streaks: Falling;
  private readonly velocity = new THREE.Vector3();

  constructor() {
    const within = (xz: THREE.Node<'vec2'>): THREE.Node<'float'> =>
      step(xz.x.sub(REACH_AT.x).abs(), HALF.x).mul(step(xz.y.sub(REACH_AT.z).abs(), HALF.z));
    this.flakes = new Falling({ most: MOST, opacity: 1, within });
    this.flakes.size.value.set(2, 2);
    this.flakes.sway.value = 0.35;
    this.flakes.setColors([0xffffff, 0xe6f0fa, 0xc8dcf0]);
    this.streaks = new Falling({ most: MOST, opacity: 0.55, streaks: true, within });
    this.streaks.size.value.set(1, 7);
    this.streaks.setColors([0xffffff, 0xeaf3fb, 0xd3e4f4]);
    this.group.add(this.flakes.mesh, this.streaks.mesh);
  }

  /** `near` is how much of the Reach's air there is here, and `white` how thick a blizzard, both 0 to 1. */
  update(delta: number, seconds: number, near: number, white: number, frame: AirFrame): void {
    this.group.visible = near > 0;
    if (near <= 0) return;
    const { wind, blown, share } = frame;
    this.velocity.set(
      wind.x * (0.4 + blown + white * 5.5),
      -(0.75 + white * 1.5),
      wind.y * (0.4 + blown + white * 5.5),
    );
    this.flakes.update(delta, seconds, {
      ...frame,
      velocity: this.velocity,
      density: (26 + white * 150) * share * near,
    });
    this.velocity.set(wind.x * 13, -4.5, wind.y * 13);
    this.streaks.update(delta, seconds, {
      ...frame,
      velocity: this.velocity,
      density: white * 170 * share * near,
    });
    this.streaks.mesh.visible = white > 0.02;
  }
}

export const REACH_LAKE = { x: FROST.lake.x, z: FROST.lake.z } as const;
