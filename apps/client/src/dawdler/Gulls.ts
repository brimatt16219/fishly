import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

/** How many go about with it. */
const COUNT = 5;
/** A gull's shoulders, either side of its middle and above it, as the flocks over shoals have them. */
const SHOULDER = { out: 0.08, up: 0.06 };

interface Gull {
  root: THREE.Group;
  right: THREE.Object3D;
  left: THREE.Object3D;
  start: number;
  wide: number;
  high: number;
  rate: number;
}

/** The gulls that go round over the Dawdler, all day and all night, for what its feet turn up. */
export class Gulls {
  readonly group = new THREE.Group();
  private readonly gulls: Gull[];

  constructor(models: ModelLibrary) {
    this.gulls = Array.from({ length: COUNT }, (_, i) => {
      const root = new THREE.Group();
      const right = models.spawn('flying-gull-wing-right');
      const left = models.spawn('flying-gull-wing-left');
      right.position.set(SHOULDER.out, SHOULDER.up, 0);
      left.position.set(-SHOULDER.out, SHOULDER.up, 0);
      root.add(models.spawn('flying-gull'), right, left);
      this.group.add(root);
      return {
        root,
        right,
        left,
        start: i * 2.4,
        wide: 5 + ((i * 3.7) % 5),
        high: 7.6 + ((i * 1.9) % 3.4),
        rate: (i % 3 === 0 ? -1 : 1) * (0.34 + i * 0.03),
      };
    });
  }

  update(seconds: number): void {
    this.gulls.forEach(({ root, right, left, start, wide, high, rate }, i) => {
      const turn = start + seconds * rate;
      root.position.set(
        Math.sin(turn) * wide,
        high + Math.sin(seconds * 0.6 + i) * 0.4,
        Math.cos(turn) * wide - 2.5,
      );
      const bank = rate > 0 ? 0.25 : -0.25;
      root.rotation.set(0, turn + (rate > 0 ? Math.PI / 2 : -Math.PI / 2), bank, 'YXZ');
      const beating = Math.sin(seconds * 0.8 + start) > 0.1;
      const lift = beating ? Math.sin(seconds * 10 + start) * 0.6 : 0.12;
      right.rotation.z = lift;
      left.rotation.z = -lift;
    });
  }
}
