import type { LateRules } from '@fishly/content';
import * as THREE from 'three/webgpu';

const WHITE = 0xffffff;
const INK = 0x1c2450;
/** The rings of a bite: how far they go, in how many seconds, and how many go one after another. */
const RINGS = { count: 3, far: 2.6, lasts: 0.75 } as const;
/** Steps in which each grows, so that it is seen to jump. */
const STEPS = 10;
/** The mark over the bobber: how high, and how far it hops. */
const MARK = { y: 1.15, hop: 0.22 } as const;
/** A ring in the sand under each step, and for how long. */
const STEP = { apart: 0.75, lasts: 1.6, most: 8 } as const;

const flat = (shape: THREE.BufferGeometry, color: number): THREE.Mesh => {
  shape.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(shape, new THREE.MeshBasicNodeMaterial({ color }));
  mesh.frustumCulled = false;
  mesh.visible = false;
  return mesh;
};

export interface HushFrame {
  seconds: number;
  player: THREE.Vector3;
  /** The bobber, while it lies in the water. */
  bobber: THREE.Vector3 | undefined;
  /** Whether a fish has it now. */
  bites: boolean;
}

/**
 * Hush, for the eye: nothing is heard within its ring, so a bite is drawn there as large as
 * it would be loud elsewhere, and steps in the sand leave rings where they would have sounded.
 */
export class HushShow {
  readonly group = new THREE.Group();
  /** Seconds the player has stood still, by this page. The room keeps its own count. */
  still = 0;
  private readonly rings: THREE.Mesh[];
  private readonly mark = new THREE.Group();
  private readonly steps: { mesh: THREE.Mesh; at: number }[];
  private next = 0;
  private stood: { x: number; z: number; at: number } | undefined;
  private trod: { x: number; z: number } | undefined;
  private bittenAt: number | undefined;

  constructor(private readonly rules: LateRules) {
    this.group.name = 'hush';
    this.rings = Array.from({ length: RINGS.count }, () => {
      const ring = flat(new THREE.RingGeometry(0.8, 0.95, 18), WHITE);
      const edge = flat(new THREE.RingGeometry(0.95, 1.05, 18), INK);
      edge.visible = true;
      ring.add(edge);
      return ring;
    });
    this.steps = Array.from({ length: STEP.most }, () => ({
      mesh: flat(new THREE.RingGeometry(0.78, 1, 10), 0xa9b8cc),
      at: Number.NEGATIVE_INFINITY,
    }));
    // An exclamation mark, square, so that it reads the same from all round. The dark hull
    // about it keeps it in sight over white sand and white water.
    const block = (wide: number, high: number, y: number): void => {
      for (const [more, color, side] of [
        [0, WHITE, THREE.FrontSide],
        [0.24, INK, THREE.BackSide],
      ] as const) {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(wide + more, high + more, wide + more),
          new THREE.MeshBasicNodeMaterial({ color, side }),
        );
        mesh.position.y = y;
        this.mark.add(mesh);
      }
    };
    block(0.42, 1.15, 1.05);
    block(0.42, 0.42, 0);
    this.mark.visible = false;
    this.group.add(this.mark, ...this.rings, ...this.steps.map(({ mesh }) => mesh));
  }

  isNear({ x, z }: { x: number; z: number }): boolean {
    const { hush } = this.rules;
    return Math.hypot(x - hush.x, z - hush.z) <= hush.ring;
  }

  update({ seconds, player, bobber, bites }: HushFrame): void {
    const near = this.isNear(player);
    this.group.visible = near || (bobber !== undefined && this.isNear(bobber));
    if (!this.group.visible) {
      this.stood = undefined;
      this.still = 0;
      return;
    }
    if (!this.stood || Math.hypot(player.x - this.stood.x, player.z - this.stood.z) > 0.25) {
      this.stood = { x: player.x, z: player.z, at: seconds };
    }
    this.still = seconds - this.stood.at;
    this.tread(player, seconds, near);
    this.bite(bites && bobber && this.isNear(bobber) ? bobber : undefined, seconds);
  }

  private tread(player: THREE.Vector3, seconds: number, near: boolean): void {
    const { trod } = this;
    if (near && (!trod || Math.hypot(player.x - trod.x, player.z - trod.z) > STEP.apart)) {
      this.trod = { x: player.x, z: player.z };
      const step = this.steps[this.next];
      this.next = (this.next + 1) % this.steps.length;
      if (trod && step) {
        step.at = seconds;
        step.mesh.position.set(player.x, player.y + 0.03, player.z);
      }
    }
    for (const { mesh, at } of this.steps) {
      const age = (seconds - at) / STEP.lasts;
      mesh.visible = age >= 0 && age < 1;
      if (mesh.visible) mesh.scale.setScalar(0.25 + Math.floor(age * 6) / 6);
    }
  }

  private bite(at: THREE.Vector3 | undefined, seconds: number): void {
    this.mark.visible = at !== undefined;
    if (!at) {
      this.bittenAt = undefined;
      for (const ring of this.rings) ring.visible = false;
      return;
    }
    this.bittenAt ??= seconds;
    const age = seconds - this.bittenAt;
    const y = Math.max(0, at.y);
    this.mark.position.set(at.x, y + MARK.y + (Math.floor(age * 6) % 2 ? 0 : MARK.hop), at.z);
    this.rings.forEach((ring, i) => {
      // Round and round for as long as it bites: whoever looked away sees it yet.
      const since = age - (i * RINGS.lasts) / RINGS.count;
      ring.visible = since >= 0;
      if (!ring.visible) return;
      const share = Math.floor(((since % RINGS.lasts) / RINGS.lasts) * STEPS) / STEPS;
      ring.position.set(at.x, y + 0.06 + i * 0.01, at.z);
      ring.scale.setScalar(0.3 + share * RINGS.far);
    });
  }
}
