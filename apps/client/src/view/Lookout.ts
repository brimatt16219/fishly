import { onQuay } from '@fishly/content';
import type { Spot3 } from './flight';

/** How fast the glass is swung over the island, in metres a second. */
const SWINGS = 15;
/** How far from the middle of the island it can be turned, in metres. */
const REACHES = 70;
/** The same once the light goes as far as it used to. */
const REACHES_FAR = 140;
const MIDDLE = { x: 0, z: -4 };
/** Where it points first: down over the harbour, from where it stands. */
const FIRST: Spot3 = { ...onQuay('boatDock', 3, -4), y: 1 };

/**
 * The spyglass on top of the lighthouse. While somebody looks through it the
 * camera is not with them but out over the real harbour, as it is at that
 * moment, and what would walk them about turns the glass instead.
 */
export class Lookout {
  private at: Spot3 | undefined;
  private last: Spot3 = FIRST;
  /** Whether the great light is turned up again, so that one sees twice as far by it. */
  far = false;

  /** Whether the player is at the glass. */
  get on(): boolean {
    return this.at !== undefined;
  }

  /** What the camera looks at, or nothing. */
  get focus(): Spot3 | undefined {
    return this.at;
  }

  open(): void {
    this.at = { ...this.last };
  }

  close(): void {
    if (this.at) this.last = this.at;
    this.at = undefined;
  }

  /** Swings it. The way is given in the world, at most one metre long. */
  turn(x: number, z: number, delta: number): void {
    const { at } = this;
    if (!at) return;
    const toX = at.x + x * SWINGS * delta;
    const toZ = at.z + z * SWINGS * delta;
    const away = Math.hypot(toX - MIDDLE.x, toZ - MIDDLE.z);
    const reach = this.far ? REACHES_FAR : REACHES;
    const share = away > reach ? reach / away : 1;
    at.x = MIDDLE.x + (toX - MIDDLE.x) * share;
    at.z = MIDDLE.z + (toZ - MIDDLE.z) * share;
  }
}
