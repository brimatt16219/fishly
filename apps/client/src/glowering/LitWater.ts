import { INSIDE_ROOMS } from '@fishly/content';
import * as THREE from 'three/webgpu';
import type { GloweringEffect } from '../audio/gloweringRecipes';
import { PALETTE, type Paint } from '../models/palette';

/** The caves whose water lights up: what its lights are coloured. */
const LIT: Readonly<Record<string, readonly [Paint, Paint]>> = {
  'glow-shallows': ['glowTealPale', 'glowLimePale'],
  'glow-last': ['glowDawnPale', 'glowVioletPale'],
};
const RINGS = 40;
/** Seconds that a ring of light is seen, and how wide it gets. */
const LASTS = 1.8;
const WIDE = 2.3;
const LIGHTS = 22;
const STEP = 0.95;

export interface LitWaterOptions {
  isWater: (x: number, z: number) => boolean;
  play: (effect: GloweringEffect, x: number, z: number, note?: number) => void;
}
interface Ring {
  x: number;
  z: number;
  began: number;
  size: number;
  hue: 0 | 1;
}
interface Swimmer {
  x: number;
  z: number;
  way: number;
  pace: number;
  /** How far it is seen, 0 to 1: it dives before it comes to a shore. */
  seen: number;
  size: number;
}

/**
 * Water that lights up wherever it is touched: a ring under every step beside it and every cast, and
 * lights that wander in it. Those are fish, and nobody can tell from them which: the page does not
 * know it, so they are all alike but for their size, which is by chance.
 */
export class LitWater {
  readonly group = new THREE.Group();
  private readonly rings: THREE.InstancedMesh;
  private readonly lights: THREE.InstancedMesh;
  private readonly live: Ring[] = [];
  private readonly swimmers: Swimmer[] = [];
  private room = '';
  private now = 0;
  private from = { x: 0, z: 0 };
  private steps = 0;
  private float: { x: number; z: number; until: number } | undefined;
  private readonly place = new THREE.Matrix4();
  private readonly at = new THREE.Vector3();
  private readonly turn = new THREE.Quaternion();
  private readonly size = new THREE.Vector3();
  private readonly tint = new THREE.Color();
  private readonly hues = [new THREE.Color(), new THREE.Color()] as const;

  constructor(private readonly options: LitWaterOptions) {
    // Light is added to what lies under it, so a ring that is black is not seen at all.
    const material = new THREE.MeshBasicNodeMaterial({
      ...{ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false },
    });
    this.rings = new THREE.InstancedMesh(
      new THREE.RingGeometry(0.8, 1, 20).rotateX(-Math.PI / 2),
      material,
      RINGS,
    );
    this.lights = new THREE.InstancedMesh(
      new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2),
      material,
      LIGHTS * 2,
    );
    for (const mesh of [this.rings, this.lights]) {
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.renderOrder = 3;
      this.group.add(mesh);
    }
  }

  /** Something fell on the water, such as a float. */
  splash(x: number, z: number): void {
    if (!this.group.visible || !LIT[this.room] || !this.options.isWater(x, z)) return;
    this.ring(x, z, 1.35, 0);
    this.float = { x, z, until: this.now + 9 };
  }

  private ring(x: number, z: number, size: number, hue: 0 | 1): void {
    if (this.live.length >= RINGS) this.live.shift();
    this.live.push({ x, z, began: this.now, size, hue });
  }

  update(room: string, delta: number, seconds: number, player: { x: number; z: number }): void {
    this.now = seconds;
    const light = LIT[room];
    if (room !== this.room) {
      this.room = room;
      this.live.length = 0;
      this.swimmers.length = 0;
      this.from = { x: player.x, z: player.z };
      if (light) {
        this.hues[0].set(PALETTE[light[0]]);
        this.hues[1].set(PALETTE[light[1]]);
      }
    }
    const isLit = light !== undefined;
    this.rings.visible = this.lights.visible = isLit;
    if (!isLit) return;
    this.step(player);
    this.swim(delta, player);
    this.draw();
  }

  /** A step beside the water, or over it on a stone, goes on in it as light. */
  private step(player: { x: number; z: number }): void {
    const [dx, dz] = [player.x - this.from.x, player.z - this.from.z];
    const far = Math.hypot(dx, dz);
    if (far < STEP) return;
    this.from = { x: player.x, z: player.z };
    if (far > 4) return;
    this.steps++;
    let nearest: { x: number; z: number; far: number } | undefined;
    for (let i = 0; i < 24; i++) {
      const reach = 0.5 + 0.55 * Math.floor(i / 8);
      const a = ((i % 8) / 8) * Math.PI * 2;
      const [x, z] = [player.x + Math.sin(a) * reach, player.z + Math.cos(a) * reach];
      if (this.options.isWater(x, z)) {
        nearest = { x, z, far: reach };
        break;
      }
    }
    if (!nearest) return;
    this.ring(nearest.x, nearest.z, 1 - nearest.far * 0.25, this.steps % 2 ? 1 : 0);
    this.options.play('litStep', nearest.x, nearest.z, this.steps % 9);
  }

  private swim(delta: number, player: { x: number; z: number }): void {
    const { isWater } = this.options;
    for (let tries = 0; tries < 6 && this.swimmers.length < LIGHTS; tries++) {
      const a = Math.random() * Math.PI * 2;
      const far = 4 + Math.random() * 16;
      const [x, z] = [player.x + Math.sin(a) * far, player.z + Math.cos(a) * far];
      if (!isWater(x, z)) continue;
      this.swimmers.push({
        ...{ x, z, way: Math.random() * 6.28, pace: 0.5 + Math.random() * 0.8, seen: 0 },
        size: 0.13 + Math.random() * 0.15,
      });
    }
    const float = this.float && this.float.until > this.now ? this.float : undefined;
    for (let i = this.swimmers.length - 1; i >= 0; i--) {
      const one = this.swimmers[i] as Swimmer;
      // They come to see what fell in, and none of them stays.
      if (float && Math.hypot(float.x - one.x, float.z - one.z) < 7) {
        const to = Math.atan2(float.x - one.x, float.z - one.z);
        one.way += Math.sin(to - one.way) * delta * 1.3;
      }
      one.way += Math.sin(this.now * 0.7 + i * 2.1) * delta * 0.8;
      const [ahead, back] = [1.1, one.pace * delta];
      const isClear = isWater(one.x + Math.sin(one.way) * ahead, one.z + Math.cos(one.way) * ahead);
      if (!isClear) one.way += delta * 2.6;
      const [x, z] = [one.x + Math.sin(one.way) * back, one.z + Math.cos(one.way) * back];
      if (isWater(x, z)) Object.assign(one, { x, z });
      const isFar = Math.hypot(one.x - player.x, one.z - player.z) > 22;
      one.seen = Math.max(0, Math.min(1, one.seen + (isFar ? -delta : delta * 0.5)));
      if (isFar && one.seen === 0) this.swimmers.splice(i, 1);
    }
  }

  private draw(): void {
    const y = LEVEL + 0.03;
    let count = 0;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const { x, z, began, size, hue } = this.live[i] as Ring;
      const share = (this.now - began) / LASTS;
      if (share >= 1) {
        this.live.splice(i, 1);
        continue;
      }
      const wide = (0.25 + (WIDE - 0.25) * share) * size;
      this.place.compose(this.at.set(x, y, z), this.turn, this.size.set(wide, 1, wide));
      this.rings.setMatrixAt(count, this.place);
      this.rings.setColorAt(
        count++,
        this.tint.copy(this.hues[hue]).multiplyScalar(0.75 * (1 - share) ** 1.4),
      );
    }
    this.done(this.rings, count);
    count = 0;
    for (const [i, { x, z, way, seen, size }] of this.swimmers.entries()) {
      const swell = seen * (0.55 + 0.12 * Math.sin(this.now * 1.7 + i));
      // A light, and a fainter one that follows it.
      for (const [back, wide, bright] of [
        [0, size, 1],
        [size * 1.9, size * 0.6, 0.55],
      ] as const) {
        this.at.set(x - Math.sin(way) * back, y - 0.01, z - Math.cos(way) * back);
        this.place.compose(this.at, this.turn, this.size.set(wide, 1, wide));
        this.lights.setMatrixAt(count, this.place);
        this.lights.setColorAt(
          count++,
          this.tint.copy(this.hues[i % 3 === 0 ? 1 : 0]).multiplyScalar(swell * bright),
        );
      }
    }
    this.done(this.lights, count);
  }

  private done(mesh: THREE.InstancedMesh, count: number): void {
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}
/** How the water of the caverns lies: all of it as high. */
const LEVEL =
  INSIDE_ROOMS.find(({ room }) => room.id === 'glow-shallows')?.room.shape.pools?.lit?.y ?? -0.35;
