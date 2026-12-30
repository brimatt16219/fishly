import type { SeaPlace } from '@fishly/content';
import { HIGHLORN_LEVEL, HIGHLORN_SHAPE, UPBEAT_AT } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';
import { UPBEAT_TURN } from '../isles/upbeatShade';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

/** The dark cloud over the Upbeat: how high its heads hang over the sea, and how many turn there. */
const STORM = { high: 58, round: 20, far: 18, arms: 3, long: 5 } as const;
/** Puffs of mist a second at the foot of every fall into the sea, and all along the cliffs. */
const SPRAY = 3.4;
const MIST = 3.4;
/** Which of the heads of cloud is a dark one. */
const DARK = 3;

/** Highlorn as far as it moves: mist under the falls and against the rock, and the storm that turns over the tarn. */
export class HighlornShow implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly storm = new THREE.Group();
  private readonly spray = new Steam(96, PALETTE.cloudWhite);
  private readonly mist = new Steam(40, PALETTE.cloudBlue);
  private readonly falls = HIGHLORN_SHAPE.falls.map((fall) => {
    const angle = (((fall as { turn?: number }).turn ?? 0) * Math.PI) / 180;
    return {
      x: fall.x + Math.sin(angle) * fall.out,
      z: fall.z + Math.cos(angle) * fall.out,
      y: fall.to,
      // Along the lip.
      along: { x: Math.cos(angle), z: -Math.sin(angle) },
      width: fall.width,
      high: fall.from - fall.to,
    };
  });
  private sprayDue = 0;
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
    this.group.add(this.storm, this.spray.mesh, this.mist.mesh);
  }

  update({ delta, seconds }: IslesFrame): void {
    this.storm.rotation.y = seconds * UPBEAT_TURN;
    const { x, z } = this.at;
    for (this.sprayDue += SPRAY * this.falls.length * delta; this.sprayDue >= 1; this.sprayDue--) {
      const fall = this.falls[Math.floor(Math.random() * this.falls.length)];
      if (!fall) continue;
      const aside = (Math.random() - 0.5) * fall.width;
      const size = Math.min(1.7, 0.35 + fall.high / 26);
      this.spray.add({
        x: x + fall.x + fall.along.x * aside,
        y: fall.y + 0.2,
        z: z + fall.z + fall.along.z * aside,
        vx: (Math.random() - 0.3) * 0.9 * size,
        vy: (0.6 + Math.random() * 0.9) * size,
        vz: (Math.random() - 0.3) * 0.9 * size,
        life: 1.6 + Math.random() * 1.4,
        from: 0.35 * size,
        to: 1.5 * size,
      });
    }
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
    this.spray.update(delta);
    this.mist.update(delta);
  }
}

/** The heads of cloud that lie level, right under the cliff. */
const UNDER_THE_CLIFF = HIGHLORN_SHAPE.cloudHeads.filter(
  ([, y = 0]) => y > HIGHLORN_LEVEL.cloud - 0.5,
);
