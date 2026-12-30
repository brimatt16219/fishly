import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** The rounds they fly, from the middle of Highlorn: two under whoever stands on the brink or the arch, and one over the peak. */
const ROUNDS = [
  { x: 42, z: -62, high: 33, wide: 8, rate: 0.24, start: 0 },
  { x: -74, z: -6, high: 20.5, wide: 12, rate: -0.2, start: 2 },
  { x: -72, z: -12, high: 24, wide: 17, rate: -0.15, start: 4.4 },
  { x: 8, z: 26, high: 21, wide: 19, rate: 0.14, start: 1 },
  { x: 26, z: -58, high: 46, wide: 20, rate: 0.12, start: 3 },
] as const;
const SHOULDER = { out: 0.12, up: 0.05 };
/** How far it leans into its round, in radians, and how still it holds its wings. */
const LEANS = 0.32;
const HELD = 0.09;

/** The eagles of Highlorn. They hardly ever beat their wings, and one looks down on most of them. */
export class Eagles {
  readonly group = new THREE.Group();
  private readonly eagles;

  constructor(models: ModelLibrary) {
    this.group.name = 'highlorn-eagles';
    this.eagles = ROUNDS.map((round) => {
      const root = new THREE.Group();
      const right = models.spawn('lorn-eagle', 1);
      const left = models.spawn('lorn-eagle', 2);
      right.position.set(SHOULDER.out, SHOULDER.up, 0);
      left.position.set(-SHOULDER.out, SHOULDER.up, 0);
      root.add(models.spawn('lorn-eagle', 0), right, left);
      root.traverse((child) => {
        child.raycast = () => {};
      });
      this.group.add(root);
      return { root, right, left, round };
    });
  }

  update(seconds: number): void {
    for (const { root, right, left, round } of this.eagles) {
      const { start, rate, wide } = round;
      const turn = start + seconds * rate;
      const way = Math.sign(rate);
      root.position.set(
        round.x + Math.sin(turn) * wide,
        round.high + Math.sin(seconds * 0.13 + start) * 1.6,
        round.z + Math.cos(turn) * wide,
      );
      root.rotation.set(0, turn + (way * Math.PI) / 2, -way * LEANS, 'YXZ');
      // Two or three slow beats now and then, and then nothing for a long time.
      const beats = Math.max(0, Math.sin(seconds * 0.23 + start * 3) - 0.86) / 0.14;
      const lift = HELD + Math.sin(seconds * 5 + start) * 0.5 * beats;
      right.rotation.z = lift;
      left.rotation.z = -lift;
    }
  }
}
