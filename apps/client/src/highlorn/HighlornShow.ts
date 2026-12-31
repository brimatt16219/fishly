import type { SeaPlace } from '@fishly/content';
import { HIGHLORN_LEVEL, HIGHLORN_SHAPE, UPBEAT_AT } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import { UPBEAT_TURN } from '../isles/upbeatShade';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { Eagles } from './Eagles';
import { FallMist } from './FallMist';

/** The dark cloud over the Upbeat: how high its heads hang over the sea, and how many turn there. */
const STORM = { high: 58, round: 20, far: 18, arms: 3, long: 5 } as const;
/** Puffs of mist a second all along the cliffs. */
const MIST = 3.4;
/** Which of the heads of cloud is a dark one. */
const DARK = 3;

/** Highlorn as far as it moves: mist under the falls and against the rock, and the storm that turns over the tarn. */
export class HighlornShow implements IsleShow {
  readonly group = new THREE.Group();
  private readonly eagles: Eagles;
  readonly place: string;
  private readonly storm = new THREE.Group();
  private readonly mist = new Steam(40, PALETTE.cloudBlue, 0.4);
  private readonly feet: FallMist;
  private readonly ahead = new THREE.Vector3();
  private mistDue = 0;

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
  ) {
    this.place = at.id;
    this.group.name = 'highlorn';
    // One whole ring round its dry middle, and arms that trail behind as it turns.
    const heads = [
      ...Array.from({ length: STORM.round }, (_, i) => ({
        angle: (i / STORM.round) * Math.PI * 2,
        far: STORM.far + (((i * 7) % 5) - 1.5) * 1.7,
        size: 0.95 + ((i * 3) % 5) * 0.17,
      })),
      ...Array.from({ length: STORM.arms * STORM.long }, (_, i) => {
        const along = Math.floor(i / STORM.arms) + 1;
        const arm = ((i % STORM.arms) / STORM.arms) * Math.PI * 2;
        return {
          angle: arm - along * 0.27,
          far: STORM.far + along * 3.1,
          size: 1.55 - along * 0.2,
        };
      }),
    ];
    for (const [i, { angle, far, size }] of heads.entries()) {
      const head = models.spawn('lorn-cloud', DARK);
      head.position.set(Math.sin(angle) * far, ((i * 7) % 5) * 0.8, Math.cos(angle) * far);
      head.rotation.y = angle;
      head.scale.setScalar(size);
      head.traverse((child) => {
        child.castShadow = false;
        child.raycast = () => {};
      });
      this.storm.add(head);
    }
    this.storm.position.set(UPBEAT_AT.x, STORM.high, UPBEAT_AT.z);
    this.feet = new FallMist(
      HIGHLORN_SHAPE.falls.map((fall) => {
        const angle = (((fall as { turn?: number }).turn ?? 0) * Math.PI) / 180;
        return {
          x: at.x + fall.x + Math.sin(angle) * fall.out,
          y: fall.to,
          z: at.z + fall.z + Math.cos(angle) * fall.out,
          width: fall.width,
          high: fall.from - fall.to,
        };
      }),
    );
    this.eagles = new Eagles(models);
    this.eagles.group.position.set(at.x, 0, at.z);
    this.group.add(this.eagles.group, this.storm, this.feet.mesh, this.mist.mesh);
  }

  /** What goes into the old cloud or comes out of it throws a few puffs. */
  puff(x: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const out = 0.4 + Math.random() * 1.3;
      this.mist.add({
        x: x + Math.sin(angle) * 0.2,
        y: HIGHLORN_LEVEL.cloud + 0.1,
        z: z + Math.cos(angle) * 0.2,
        vx: Math.sin(angle) * out,
        vy: 0.7 + Math.random() * 0.8,
        vz: Math.cos(angle) * out,
        life: 0.9 + Math.random() * 0.7,
        from: 0.18,
        to: 0.42 + Math.random() * 0.3,
      });
    }
  }

  update({ delta, seconds, camera }: IslesFrame): void {
    this.storm.rotation.y = seconds * UPBEAT_TURN;
    this.eagles.update(seconds);
    const { x, z } = this.at;
    camera.getWorldDirection(this.ahead);
    this.feet.update(seconds, Math.atan2(-this.ahead.x, -this.ahead.z));
    for (this.mistDue += MIST * delta; this.mistDue >= 1; this.mistDue--) {
      // Along the cliff over the clouds, where it is thrown up against the rock.
      const [cx = 0, , cz = 0] =
        UNDER_THE_CLIFF[Math.floor(Math.random() * UNDER_THE_CLIFF.length)] ?? [];
      this.mist.add({
        x: x + cx + (Math.random() - 0.5) * 2,
        y: HIGHLORN_LEVEL.cloud + 0.2,
        z: z + cz + (Math.random() - 0.5) * 2,
        vx: 0.5,
        vy: 0.55 + Math.random() * 0.4,
        vz: 0.2,
        life: 6 + Math.random() * 4,
        from: 0.7,
        to: 1.9,
      });
    }
    this.mist.update(delta);
  }
}

/** The heads of cloud that lie level, right under the cliff. */
const UNDER_THE_CLIFF = HIGHLORN_SHAPE.cloudHeads.filter(
  ([, y = 0]) => y > HIGHLORN_LEVEL.cloud - 0.5,
);
