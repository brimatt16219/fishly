import type { SeaPlace } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { IsleShow, IslesFrame } from './IslesShow';
import { Veil } from './veil';

/**
 * Where it hangs from the middle of its place, how high its underside is, and
 * its size against the model's, which is built `LIFT` metres up: in the first picture it is over the sea behind the washing, and
 * hides nothing.
 */
const HANGS = { x: 2, y: 6.6, z: -4 } as const;
const SIZE = 0.75;
const LIFT = 3;
/** How far it strays, and seconds from one side to the other and back. */
const STRAYS = 0.7;
const EVERY = 46;
/** Its long side lies across the first picture. */
const TURN = Math.PI / 4;

/** The one small cloud over Drizzle End, which has never left. */
export class Cloud implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly cloud: THREE.Group;
  private readonly veil = new Veil(2.2, 4);

  constructor(
    models: ModelLibrary,
    private readonly at: SeaPlace,
  ) {
    this.place = at.id;
    this.group.name = 'cloud';
    this.cloud = models.spawn('drizzle-cloud');
    this.veil.cover(this.cloud);
    this.cloud.traverse((part) => {
      // It would only shade the whole place, which the rain has done already.
      part.castShadow = false;
    });
    this.cloud.rotation.y = TURN;
    this.cloud.scale.setScalar(SIZE);
    this.group.add(this.cloud);
  }

  update({ seconds, player, camera }: IslesFrame): void {
    const turn = (seconds / EVERY) * Math.PI * 2;
    this.cloud.position.set(
      this.at.x + HANGS.x + Math.sin(turn) * STRAYS,
      HANGS.y - LIFT * SIZE + Math.sin(turn * 2.3) * 0.18,
      this.at.z + HANGS.z - Math.sin(turn) * STRAYS,
    );
    this.veil.round(player, camera);
  }
}
