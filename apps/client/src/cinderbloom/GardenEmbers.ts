import type { SeaPlace } from '@fishly/content';
import { BEDS_GROUND } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import type { IsleShow, IslesFrame } from '../isles/IslesShow';

/** Motes a second over the beds, by day; after dark there are twice as many. */
const MOTES = 2.4;
/** They rise anywhere between the walk round the pool and the wall. */
const FROM = 4.4;
const TO = 7.6;
const EMBER = [0xffe9c0, 0xffb347, 0xff6a3c, 0x8a3a2a].map((color) => new THREE.Color(color));

/** What moves at Cinderbloom Beds: small embers that let go of the flowers and drift up. */
export class GardenEmbers implements IsleShow {
  readonly group = new THREE.Group();
  readonly place: string;
  private due = 0;

  constructor(
    private readonly at: SeaPlace,
    private readonly sparks: Sparks,
  ) {
    this.place = at.id;
    this.group.name = 'garden embers';
  }

  update({ delta, hour }: IslesFrame): void {
    const isDark = hour >= 18.5 || hour < 5.5;
    this.due += MOTES * (isDark ? 2 : 1) * delta * this.sparks.share;
    for (; this.due >= 1; this.due--) {
      const angle = Math.random() * Math.PI * 2;
      const out = FROM + Math.random() * (TO - FROM);
      this.sparks.add({
        x: this.at.x + Math.sin(angle) * out,
        y: BEDS_GROUND + 0.5 + Math.random() * 0.4,
        z: this.at.z + Math.cos(angle) * out,
        vx: 0.12 + Math.random() * 0.15,
        vy: 0.35 + Math.random() * 0.35,
        vz: (Math.random() - 0.5) * 0.2,
        life: 1.6 + Math.random(),
        ramp: EMBER,
        shapes: ['dot', 'pair', 'dot', 'dot'],
      });
    }
  }
}
