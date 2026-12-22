import { oneTurn, type Pose } from '@fishly/shared';

/** How quickly a drawn boat settles onto where it should be: a larger number is quicker. */
const STIFFNESS = 10;

/**
 * Draws a boat sailed by another page. The room's reports arrive at uneven
 * times, which a passenger would see as the whole sea stuttering, so the boat
 * follows them as if on a spring that never overshoots.
 */
export class Follow {
  private vx = 0;
  private vz = 0;
  private turning = 0;

  /** Moves `at` toward `to`. */
  step(at: Pose, to: Pose, delta: number): void {
    if (delta <= 0) return;
    const keep = Math.exp(-STIFFNESS * delta);
    const settle = (off: number, speed: number): [off: number, speed: number] => {
      const pull = (speed + STIFFNESS * off) * delta;
      return [(off + pull) * keep, (speed - STIFFNESS * pull) * keep];
    };
    const [x, vx] = settle(at.x - to.x, this.vx);
    const [z, vz] = settle(at.z - to.z, this.vz);
    const [turn, turning] = settle(oneTurn(at.facing - to.facing), this.turning);
    at.x = to.x + x;
    at.z = to.z + z;
    at.facing = oneTurn(to.facing + turn);
    this.vx = vx;
    this.vz = vz;
    this.turning = turning;
  }

  /** Takes up the way a boat has on, when this page stops sailing it. */
  take(was: Pose, at: Pose, delta: number): void {
    if (delta <= 0) return;
    this.vx = (at.x - was.x) / delta;
    this.vz = (at.z - was.z) / delta;
    this.turning = oneTurn(at.facing - was.facing) / delta;
  }
}
