import { HEART, HOLLOW, inRoom } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';

const WITHIN = 'inside-nodaway';
/** So near the middle of the Hollow one is in it. */
const IN_ROOM = 30;
/** The stones about it: how far out, how high over or under it, which one, and the seconds for one round. */
const STONES = [
  { far: 3.3, up: 0.5, variant: 2, year: 34 },
  { far: 4.1, up: -0.7, variant: 0, year: 48 },
  { far: 3.6, up: 1.3, variant: 1, year: -41 },
  { far: 4.5, up: 0.1, variant: 2, year: 62 },
  { far: 3.1, up: -1.2, variant: 1, year: -29 },
  { far: 4.8, up: 0.9, variant: 0, year: -71 },
  { far: 4, up: 1.8, variant: 1, year: 55 },
] as const;
/** Seconds of one breath of something that is asleep. */
const BREATH = 6.5;

/** What hums in the middle of the rock, over the water of the Hollow: it breathes, and stones go round it. */
export class HeartShow {
  readonly group = new THREE.Group();
  private readonly middle = inRoom(HOLLOW, HEART.x, HEART.z);
  private heart: THREE.Object3D | undefined;
  private stones: readonly THREE.Object3D[] = [];

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'the heart of the rock';
    this.group.position.set(this.middle.x, HEART.y, this.middle.z);
    this.group.visible = false;
  }

  update(seconds: number, player: { x: number; z: number }): void {
    const isIn = Math.hypot(player.x - this.middle.x, player.z - this.middle.z) < IN_ROOM;
    this.group.visible = isIn && this.models.holds(WITHIN);
    if (!this.group.visible) return;
    if (!this.heart) {
      this.heart = this.models.spawn('heart-core');
      this.stones = STONES.map(({ variant }) => this.models.spawn('heart-stone', variant));
      this.group.add(this.heart, ...this.stones);
    }
    const breath = Math.sin((seconds / BREATH) * Math.PI * 2);
    this.heart.position.y = breath * 0.14;
    this.heart.scale.setScalar(1 + breath * 0.035);
    this.heart.rotation.y = seconds * 0.06;
    STONES.forEach(({ far, up, year }, i) => {
      const way = (seconds / year + i / STONES.length) * Math.PI * 2;
      const out = far + breath * 0.18;
      const stone = this.stones[i];
      stone?.position.set(
        Math.cos(way) * out,
        up + Math.sin(way * 2 + i) * 0.3,
        Math.sin(way) * out,
      );
      stone?.rotation.set(seconds * 0.11 + i, way, 0);
    });
  }
}
