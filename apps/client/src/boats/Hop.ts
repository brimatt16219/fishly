import type * as THREE from 'three/webgpu';

/** Seconds a hop from shore to deck, or back, takes, and how high it goes in metres. */
const HOP_SECONDS = 0.38;
const HOP_HEIGHT = 0.7;

/** The little jump a player makes between the shore and a deck, instead of being there at once. */
export class Hop {
  private readonly from = { x: 0, y: 0, z: 0 };
  private age = HOP_SECONDS;

  get going(): boolean {
    return this.age < HOP_SECONDS;
  }

  start(from: THREE.Vector3): void {
    this.from.x = from.x;
    this.from.y = from.y;
    this.from.z = from.z;
    this.age = 0;
  }

  /** Moves `at`, where the player is going, to where they have got to on the way. */
  apply(at: THREE.Vector3, delta: number): void {
    if (!this.going) return;
    this.age = Math.min(HOP_SECONDS, this.age + delta);
    const t = this.age / HOP_SECONDS;
    at.x = this.from.x + (at.x - this.from.x) * t;
    at.z = this.from.z + (at.z - this.from.z) * t;
    at.y = this.from.y + (at.y - this.from.y) * t + Math.sin(t * Math.PI) * HOP_HEIGHT;
  }
}
