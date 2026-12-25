import type { WalkMap } from '@fishly/shared';
import type * as THREE from 'three/webgpu';

/** What an indoor place is told each frame. */
export interface IndoorFrame {
  delta: number;
  seconds: number;
  now: number;
  player: THREE.Vector3;
  yaw: number;
  /** The hour of the island's day. */
  hour: number;
  camera: THREE.Camera;
  canvas: HTMLCanvasElement;
}

/** A floor far off beyond the sea that a player walks on: an aquarium hall, or the altar's grotto. */
export interface Indoors {
  /** Where players may walk. */
  readonly walk: WalkMap;
  /** Whether there is something to look at yet. */
  readonly ready: boolean;
  /** Where its lamps shine from, in the world. */
  readonly spots: readonly THREE.Vector3[];
  /** Whether somebody at a spot can be seen from in here. `inside` is where the room has them. */
  sees(inside: string, x: number, z: number): boolean;
  update(at: IndoorFrame): void;
}
