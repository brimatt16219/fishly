import type { LateRules } from '@fishly/content';
import { TOE } from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { LateState } from './state';

const PACK = 'islet-the-toe';
/** How high the grass lies where the toe comes out of it. */
const GRASS = 0.95;
/** Seconds for which a tickled toe curls, and after how many it stirs by itself. */
const CURLS = 2.6;
const SLEEPS = 11;
const SEEN = 120;

export interface ToeHooks {
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
}

/** The toe of the sleeper, that stirs now and then and curls when it is tickled, and the odd water after that. */
export class ToeShow {
  readonly group = new THREE.Group();
  private toe: THREE.Object3D | undefined;
  private curledAt = Number.NEGATIVE_INFINITY;
  private nextSplash = 0;

  constructor(
    private readonly rules: LateRules,
    private readonly models: ModelLibrary,
    private readonly state: LateState,
    private readonly hooks: ToeHooks,
  ) {
    const { toe } = rules;
    this.group.name = 'the-toe';
    this.group.position.set(toe.x + TOE.x, GRASS, toe.z + TOE.z);
  }

  curl(seconds: number): void {
    this.curledAt = seconds;
  }

  update(seconds: number, player: { x: number; z: number }): void {
    const { toe } = this.rules;
    const far = Math.hypot(player.x - toe.x, player.z - toe.z);
    this.group.visible = far < SEEN;
    if (!this.group.visible) return;
    if (!this.toe) {
      if (!this.models.holds(PACK)) return;
      this.toe = this.models.spawn('the-toe');
      this.toe.rotation.order = 'YXZ';
      this.toe.rotation.y = Math.PI / 4;
      this.group.add(this.toe);
    }
    const since = seconds - this.curledAt;
    let bend = 0;
    if (since >= 0 && since < CURLS) {
      bend = Math.sin((since / CURLS) * Math.PI) * 0.16 + Math.sin(since * 26) * 0.03;
    } else {
      // In its sleep it stirs a little, twice, and lies still again.
      const asleep = seconds % SLEEPS;
      if (asleep < 1.2) bend = Math.abs(Math.sin((asleep / 1.2) * Math.PI * 2)) * 0.035;
    }
    this.toe.rotation.x = Math.round(bend * 60) / 60;
    if (seconds < this.state.stirredUntil && far < 45 && seconds >= this.nextSplash) {
      this.nextSplash = seconds + 0.45;
      const angle = Math.random() * Math.PI * 2;
      const out = 15.5 + Math.random() * (toe.reach - 16);
      const x = toe.x + Math.cos(angle) * out;
      const z = toe.z + Math.sin(angle) * out;
      if (Math.random() < 0.4) this.hooks.splash(x, z, 4, 0.8);
      else this.hooks.ripple(x, z);
    }
  }
}
