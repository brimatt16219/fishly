import { wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, ease, type Sighted } from './beast';
import { ON_WATER, poolOfLight } from './glow';

/** The five papers they come in, and the light each throws on the water. */
const PAPERS = [
  PALETTE.lantern,
  PALETTE.lampRose,
  PALETTE.glassPale,
  PALETTE.lampSky,
  PALETTE.oddGold,
] as const;
const MOST = 44;
/** Seconds for one to come up or go down, and from one to the next. */
const RISES = 1.4;
const AFTER = 0.07;
/** The share of its light that each lays on the water: some five lie over each other. */
const IN_LINE = 0.3;
/** Seconds a light takes to leave the chain. */
const LEAVES = 0.3;
/** Every so many of them there is one that lights up the shore. */
const LAMPS_EVERY = 7;
/** Notes of the tune that goes with them, as steps up from the first. A round of its own. */
const TUNE = [0, 7, 12, 9, 7, 4, 7, 2, 4, 7, 9, 4, 2, 0, -3, 0];
const RAMP = [PALETTE.sparkWhite, PALETTE.lantern, PALETTE.emberGold, PALETTE.mapleOrange].map(
  (colour) => new THREE.Color(colour),
);

/** The Long Lantern: a line of small paper fish, each with the tail of the one before it in its mouth. */
export class LongLantern extends Beast {
  private readonly head = new THREE.Group();
  /** The one on the player's own hook, and the light it throws. */
  private readonly own = new THREE.Group();
  private ownLight: THREE.Mesh | undefined;
  private readonly chains: THREE.InstancedMesh[][] = [];
  private readonly pools: THREE.InstancedMesh[] = [];
  /** How much of each is on the chain, 0 to 1. */
  private readonly sizes = new Float32Array(MOST).fill(0);
  private readonly isOff = new Uint8Array(MOST);
  private readonly dummy = new THREE.Object3D();
  private nextNote = 0;
  private note = 0;
  private nextMote = 0;

  protected build(): void {
    const each = Math.ceil(MOST / PAPERS.length);
    PAPERS.forEach((paper, i) => {
      this.chains.push(
        this.world.models.partsOf('hunt-lantern', i).map(({ slot, geometry }) => {
          const mesh = new THREE.InstancedMesh(
            geometry,
            slot === 'flame' ? this.lit : this.body,
            each,
          );
          mesh.castShadow = slot !== 'flame';
          mesh.frustumCulled = false;
          this.group.add(mesh);
          return mesh;
        }),
      );
      const { geometry, material } = poolOfLight(paper, 1.9, this.shine, IN_LINE);
      const pool = new THREE.InstancedMesh(geometry, material, each);
      pool.frustumCulled = false;
      pool.renderOrder = 2;
      this.pools.push(pool);
      this.light.add(pool);
    });
    this.own.add(this.dressed('hunt-lantern'));
    this.own.visible = false;
    const { geometry, material } = poolOfLight(PAPERS[0], 2.1, this.shine);
    this.ownLight = new THREE.Mesh(geometry, material);
    this.ownLight.renderOrder = 2;
    this.light.add(this.ownLight);
    this.group.add(this.own);
    this.head.add(this.dressed('hunt-lantern-head'));
    this.head.rotation.order = 'YXZ';
    this.group.add(this.head);
    for (let i = 0; i < MOST; i += LAMPS_EVERY) this.spots.push(new THREE.Vector3(0, -100, 0));
  }

  /** Where one of them is: in the line, swaying as the line does. 0 is the first behind the head. */
  place(sees: Sighted, i: number, seconds: number, out: THREE.Object3D): void {
    const { thing } = sees.hunt;
    const gap = thing.kind === 'lanterns' ? thing.gap : 1;
    const at = wayOf(sees.hunt).at(sees.along - i * gap);
    const swing = seconds * 1.5 - i * 0.52;
    const aside = Math.sin(swing) * 0.3;
    out.position.set(
      at.x + Math.cos(at.heading) * aside,
      0.2 + Math.sin(seconds * 2.1 - i * 0.7) * 0.13,
      at.z - Math.sin(at.heading) * aside,
    );
    out.rotation.set(
      Math.cos(seconds * 2.1 - i * 0.7) * -0.12,
      at.heading + Math.cos(swing) * 0.34,
      0,
      'YXZ',
    );
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, count, taken } = sees;
    this.there.value = 1;
    const isGoing = mood === 'leaves' || mood === 'lands';
    /** How far one is up: they come from the front and go out from the back. */
    const up = (i: number): number =>
      isGoing
        ? 1 - ease((since - (count - i) * AFTER * 2) / RISES)
        : ease((since - i * AFTER) / RISES);
    for (let i = 0; i < MOST; i++) this.follow(i, taken.includes(i), delta);

    const { dummy } = this;
    PAPERS.forEach((_, paper) => {
      let used = 0;
      for (let i = paper; i < count; i += PAPERS.length) {
        const there = up(i) * (this.sizes[i] ?? 0);
        this.place(sees, i, seconds, dummy);
        dummy.position.y -= (1 - there) * 0.9;
        dummy.scale.setScalar(Math.max(0.001, there));
        dummy.updateMatrix();
        for (const mesh of this.chains[paper] ?? []) mesh.setMatrixAt(used, dummy.matrix);
        dummy.position.y = ON_WATER;
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        this.pools[paper]?.setMatrixAt(used, dummy.matrix);
        used++;
      }
      for (const mesh of [...(this.chains[paper] ?? []), this.pools[paper]]) {
        if (!mesh) continue;
        mesh.count = used;
        mesh.instanceMatrix.needsUpdate = true;
      }
    });
    this.fight(sees.hooked, seconds);
    this.place(sees, -1.35, seconds, this.head);
    const there = up(0);
    this.head.position.y += 0.12 - (1 - there) * 1.4;
    this.head.scale.setScalar(Math.max(0.001, there));
    this.spots.forEach((spot, n) => {
      const i = n * LAMPS_EVERY;
      this.place(sees, i, seconds, dummy);
      const isLit = i < count && up(i) > 0.5 && (this.sizes[i] ?? 0) > 0.5;
      // The lights on the ground stand still for a moment at a time, or they would never settle.
      if (!isLit) spot.y = -100;
      else if (
        spot.y < 0 ||
        Math.hypot(spot.x - dummy.position.x, spot.z - dummy.position.z) > 0.6
      ) {
        spot.set(dummy.position.x, 0.9, dummy.position.z);
      }
    });
    if (!isGoing) this.sing(sees, seconds);
  }

  /** The one that is on the hook darts about under the bobber, as bright as the rest. */
  private fight(at: THREE.Vector3 | undefined, seconds: number): void {
    this.own.visible = at !== undefined;
    if (this.ownLight) this.ownLight.visible = at !== undefined;
    if (!at) return;
    this.own.position.set(
      at.x + Math.sin(seconds * 3.1) * 0.35,
      0.1 + Math.sin(seconds * 6.3) * 0.1,
      at.z + Math.cos(seconds * 2.3) * 0.35,
    );
    this.own.rotation.set(0, Math.sin(seconds * 2.7) * 1.4, Math.sin(seconds * 9) * 0.25);
    this.ownLight?.position.set(this.own.position.x, ON_WATER, this.own.position.z);
  }

  /** One leaves the chain as it takes a hook, with a little light left behind, or is back on it. */
  private follow(i: number, isTaken: boolean, delta: number): void {
    const target = isTaken ? 0 : 1;
    const size = this.sizes[i] ?? 0;
    this.sizes[i] = Math.min(1, Math.max(0, size + (Math.sign(target - size) * delta) / LEAVES));
    if (isTaken === (this.isOff[i] === 1)) return;
    this.isOff[i] = isTaken ? 1 : 0;
    this.changed.push(i);
  }
  private readonly changed: number[] = [];

  /** The tune, from wherever the chain is, and motes that go up from it. */
  private sing(sees: Sighted, seconds: number): void {
    const { dummy } = this;
    for (const i of this.changed.splice(0)) {
      if (i >= sees.count) continue;
      this.place(sees, i, seconds, dummy);
      const { x, z } = dummy.position;
      this.world.splash(x, z, 8, 1.1);
      for (let k = 0; k < 6; k++) {
        const way = (k / 6) * Math.PI * 2;
        this.world.spark({
          x,
          y: 0.4,
          z,
          vx: Math.sin(way) * 1.6,
          vy: 1.6,
          vz: Math.cos(way) * 1.6,
          gravity: 3,
          life: 0.7,
          ramp: RAMP,
          shapes: ['star', 'plus', 'dot'],
        });
      }
    }
    if (seconds >= this.nextNote) {
      this.nextNote = seconds + 0.42;
      const step = TUNE[this.note % TUNE.length] ?? 0;
      // The note comes from the head, and wanders down the line with the round.
      this.place(sees, (this.note * 3) % Math.max(1, sees.count), seconds, dummy);
      this.note++;
      this.world.playAt('huntChime', dummy.position.x, dummy.position.z, step);
    }
    if (seconds < this.nextMote) return;
    this.nextMote = seconds + 0.12;
    const i = Math.floor(Math.random() * sees.count);
    if (this.isOff[i]) return;
    this.place(sees, i, seconds, dummy);
    this.world.spark({
      x: dummy.position.x + Math.random() * 0.6 - 0.3,
      y: 0.6,
      z: dummy.position.z + Math.random() * 0.6 - 0.3,
      vy: 0.5 + Math.random() * 0.4,
      life: 1.4 + Math.random(),
      ramp: RAMP,
      shapes: ['plus', 'dot', 'dot'],
    });
  }

  /** The one nearest to a spot, for the fish on the player's own hook. */
  hook(_sees: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.copy(from);
  }
}
