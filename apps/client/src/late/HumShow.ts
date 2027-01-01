import type { LateRules } from '@fishly/content';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import type { LateState } from './state';

/** From the middle of the rock to its foot, and to the bank of its crater. */
const FOOT = 21;
const BANK = 28.5;
const SEEN = 120;
/** Seconds that one ring of the hum takes to go out over the water, and how many there are at once. */
const RING = 2.6;
const COUNT = 3;
/** How long it hums loudly after a knock. */
const LOUD = 2.6;

export interface HumHooks {
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
}

/** The rock as it hums after a knock: rings of light go out from its foot over the water that it lies in. */
export class HumShow {
  readonly group = new THREE.Group();
  private readonly rings: readonly THREE.Mesh[];
  private knockedAt = Number.NEGATIVE_INFINITY;
  private nextSplash = 0;

  constructor(
    private readonly rules: LateRules,
    private readonly state: LateState,
    private readonly hooks: HumHooks,
  ) {
    const { toe } = rules;
    this.group.name = 'the hum';
    this.group.position.set(toe.x, 0.62, toe.z);
    const light = new THREE.MeshBasicNodeMaterial({ color: PALETTE.dreamSeamHot, fog: false });
    this.rings = Array.from({ length: COUNT }, () => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.988, 1, 40).rotateX(-Math.PI / 2),
        light,
      );
      ring.visible = false;
      return ring;
    });
    this.group.add(...this.rings);
  }

  knock(seconds: number): void {
    this.knockedAt = seconds;
  }

  update(seconds: number, player: { x: number; z: number }): void {
    const { toe } = this.rules;
    const far = Math.hypot(player.x - toe.x, player.z - toe.z);
    const hums = seconds < this.state.stirredUntil;
    this.group.visible = far < SEEN && hums;
    if (!this.group.visible) return;
    const loud = seconds - this.knockedAt < LOUD;
    this.rings.forEach((ring, i) => {
      const share = (seconds / RING + i / COUNT) % 1;
      ring.visible = loud || i === 0;
      const out = FOOT + (BANK - FOOT) * (Math.floor(share * 16) / 16);
      ring.scale.set(out, 1, out);
    });
    if (far > 48 || seconds < this.nextSplash) return;
    this.nextSplash = seconds + 0.45;
    const way = Math.random() * Math.PI * 2;
    const out = FOOT + 1 + Math.random() * (BANK - FOOT - 2);
    const x = toe.x + Math.cos(way) * out;
    const z = toe.z + Math.sin(way) * out;
    if (Math.random() < 0.4) this.hooks.splash(x, z, 4, 0.8);
    else this.hooks.ripple(x, z);
  }
}
