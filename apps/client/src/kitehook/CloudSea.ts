import type { SeaPlace } from '@fishly/content';
import { BLUFF, BLUFF_CLOUD } from '@fishly/content/lanternquay';
import { inside } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

/** Loose heads of cloud that go over the rest, and how fast, in metres a second. */
const HEADS = 13;
const SPEED = 0.42;
/** The way they go: with the wind, off the land. */
const WAY = { x: 0.92, z: 0.39 } as const;
/** How far one goes from where it comes up to where it sinks in, in metres. */
const LONG = 15;
/** The share of its way over which it rises, and sinks again. */
const RISES = 0.2;
/** Wisps a second that the wind takes off the top. */
const WISPS = 1.6;

/** One mesh that anything can throw a puff from: what the cloud does when something goes in or comes out. */
export interface CloudPuffs {
  puff(x: number, y: number, z: number, count: number): void;
}

/** The sea of cloud under Kitehook Bluff as far as it moves. */
export class CloudSea implements IsleShow, CloudPuffs {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly heads: {
    mesh: THREE.Group;
    x: number;
    z: number;
    size: number;
    offset: number;
  }[];
  private readonly steam = new Steam(56, PALETTE.cloudWhite);
  private due = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
  ) {
    this.place = at.id;
    this.group.name = 'cloud sea';
    const spots = spotsIn(HEADS);
    this.heads = spots.map(({ x, z }, i) => {
      const mesh = models.spawn('cloud-puff', i % 3);
      mesh.rotation.y = i * 1.9;
      mesh.traverse((child) => {
        child.castShadow = false;
        child.raycast = () => {};
      });
      this.group.add(mesh);
      return { mesh, x, z, size: 0.8 + (i % 4) * 0.2, offset: (i * 0.618) % 1 };
    });
    this.group.add(this.steam.mesh);
  }

  puff(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random();
      const size = 0.12 + Math.random() * 0.1;
      this.steam.add({
        x: x + Math.cos(angle) * 0.15,
        y,
        z: z + Math.sin(angle) * 0.15,
        vx: Math.cos(angle) * (0.5 + Math.random() * 0.5),
        vy: 0.5 + Math.random() * 0.7,
        vz: Math.sin(angle) * (0.5 + Math.random() * 0.5),
        life: 0.7 + Math.random() * 0.5,
        from: size,
        to: size * 2.6,
      });
    }
  }

  update({ delta, seconds }: IslesFrame): void {
    const whole = LONG / SPEED;
    for (const { mesh, x, z, size, offset } of this.heads) {
      const share = (seconds / whole + offset) % 1;
      const along = (share - 0.5) * LONG;
      const up = Math.min(1, share / RISES, (1 - share) / RISES);
      const spotX = x + WAY.x * along;
      const spotZ = z + WAY.z * along;
      // Over the edge there is no cloud to come out of.
      mesh.visible = inside(BLUFF_CLOUD, spotX, spotZ);
      mesh.position.set(this.at.x + spotX, BLUFF.cloud - 0.45 + up * 0.55, this.at.z + spotZ);
      mesh.scale.setScalar(size * (0.6 + 0.4 * up));
    }
    for (this.due += WISPS * delta; this.due >= 1; this.due--) {
      const head = this.heads[Math.floor(Math.random() * this.heads.length)];
      if (!head?.mesh.visible) continue;
      const { x, y, z } = head.mesh.position;
      this.steam.add({
        x,
        y: y + 0.2,
        z,
        vx: WAY.x * 0.9,
        vy: 0.25,
        vz: WAY.z * 0.9,
        life: 1.6,
        from: 0.14,
        to: 0.42,
      });
    }
    this.steam.update(delta);
  }
}

/** Spots all over the cloud, always the same. */
function spotsIn(count: number): { x: number; z: number }[] {
  const spots: { x: number; z: number }[] = [];
  for (let i = 1; spots.length < count && i < 400; i++) {
    const x = ((i * 0.7548776662) % 1) * 24 + 1;
    const z = ((i * 0.5698402909) % 1) * 38 - 20;
    if (inside(BLUFF_CLOUD, x, z)) spots.push({ x, z });
  }
  return spots;
}
