import type * as THREE from 'three/webgpu';

/** Seconds the camera takes out to the tower, rests there and comes back. */
const OUT = 1.6;
const REST = 1.7;
const BACK = 1.6;
const smooth = (t: number): number => t * t * (3 - 2 * t);

/**
 * The first time a player comes to a place: the camera leaves them for a few
 * seconds, goes to what the place is remembered by, and comes back.
 */
export class FirstSight {
  private begun: number | undefined;

  begin(seconds: number): void {
    this.begun = seconds;
  }

  get going(): boolean {
    return this.begun !== undefined;
  }

  /** Moves what the camera looks at towards the sight. */
  lead(focus: THREE.Vector3, sight: { x: number; y: number; z: number }, seconds: number): void {
    if (this.begun === undefined) return;
    const t = seconds - this.begun;
    if (t > OUT + REST + BACK) {
      this.begun = undefined;
      return;
    }
    const share =
      t < OUT ? smooth(t / OUT) : t < OUT + REST ? 1 : smooth(1 - (t - OUT - REST) / BACK);
    focus.x += (sight.x - focus.x) * share;
    focus.y += (sight.y - focus.y) * share;
    focus.z += (sight.z - focus.z) * share;
  }
}
