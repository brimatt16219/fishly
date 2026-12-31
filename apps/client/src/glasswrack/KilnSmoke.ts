import type { SeaPlace } from '@fishly/content';
import { KILN_AT, WRACK_GROUND } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';
import { Steam } from '../isles/Steam';

/** Out of the crooked chimney, from the kiln's own middle. It is turned an eighth. */
const CHIMNEY = { x: -0.52, y: 3.5, z: 0.02 } as const;
const PUFFS = 2.2;
/** Glints a second on the glass of the place, and where: round the trees that lightning left. */
const GLINTS = 1.3;
const TREES = [
  { x: -5.4, z: -6.2, high: 6 },
  { x: -9.6, z: 0.6, high: 2.6 },
  { x: -8.2, z: 5.6, high: 1.8 },
  { x: -0.4, z: -10.2, high: 2.4 },
  { x: -3.4, z: 1.2, high: 1.2 },
  { x: -4.6, z: 7.2, high: 2.2 },
] as const;
const GLINT = [0xffffff, 0xe8fff4, 0xa8f0cf].map((color) => new THREE.Color(color));

/** What moves on Glasswrack: smoke off the kiln, and light that runs over the glass. */
export class KilnSmoke implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private readonly steam = new Steam(20, 0x8f8c96);
  private due = 0;
  private glint = 0;

  constructor(
    private readonly at: SeaPlace,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'kiln smoke';
    this.group.add(this.steam.mesh);
  }

  update({ delta }: IslesFrame): void {
    for (this.due += PUFFS * delta; this.due >= 1; this.due--) {
      this.steam.add({
        x: this.at.x + KILN_AT.x + CHIMNEY.x,
        y: WRACK_GROUND - 0.5 + CHIMNEY.y,
        z: this.at.z + KILN_AT.z + CHIMNEY.z,
        vx: 0.35 + Math.random() * 0.15,
        vy: 0.75 + Math.random() * 0.2,
        vz: -0.1 + Math.random() * 0.2,
        life: 2 + Math.random(),
        from: 0.1,
        to: 0.42,
      });
    }
    this.steam.update(delta);
    this.glint += GLINTS * delta * this.sparks.share;
    if (this.glint < 1) return;
    this.glint -= 1;
    const tree = TREES[Math.floor(Math.random() * TREES.length)] ?? TREES[0];
    const up = Math.random();
    const out = 0.25 + up * 0.18 * tree.high;
    const angle = Math.random() * Math.PI * 2;
    this.sparks.add({
      x: this.at.x + tree.x + Math.cos(angle) * out,
      y: 0.7 + up * tree.high,
      z: this.at.z + tree.z + Math.sin(angle) * out,
      life: 0.5,
      ramp: GLINT,
      shapes: ['dot', 'plus', 'star', 'plus', 'dot'],
    });
  }
}
