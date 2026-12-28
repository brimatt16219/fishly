import { type ChargeRules, PLACE_TRICKS } from '@fishly/content';
import { beadsLit, isCharged } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import { PALETTE } from '../models/palette';

/** A pool that fills: that of the Kiln Isle, or another that keeps to the same rule. */
type FillingPool = Pick<ChargeRules, 'x' | 'y' | 'z' | 'reach' | 'outline' | 'full' | 'beads'> & {
  words: { near: string; some?: string; full: string; worn: string };
};
const DRAWN_WITHIN = 60;
/** How far outside the rim they lie. */
const OUT = 0.55;
const NOTES = [0.7, 0.8, 0.9, 1, 1.12, 1.26, 1.41, 1.6] as const;

/**
 * The beads of glass round the pool on the Kiln Isle: each player sees their own pool fill.
 * Full, they burn in turns round it, and the next fish surely wears the coat of the place.
 */
export class ChargeShow {
  readonly group = new THREE.Group();
  private points = 0;
  private readonly beads: { mesh: THREE.Mesh; halo: THREE.Mesh }[] = [];
  private isTold = false;
  private readonly dark = new THREE.MeshBasicNodeMaterial({ color: PALETTE.blackSandLight });
  private readonly lit = new THREE.MeshBasicNodeMaterial({ color: PALETTE.glimLight, fog: false });
  private readonly bright = new THREE.MeshBasicNodeMaterial({
    color: PALETTE.sparkWhite,
    fog: false,
  });

  constructor(
    private readonly options: {
      say: (words: string, lasts?: number) => void;
      rest: (name: RestEffect, x: number, z: number, note?: number) => void;
    },
    private readonly pool: FillingPool = PLACE_TRICKS.charge,
  ) {
    const charge = pool;
    this.group.name = 'charged-pool';
    this.group.visible = false;
    const wide = Math.max(
      ...charge.outline.map(([x, z]) => Math.hypot(x - charge.x, z - charge.z)),
    );
    const bead = new THREE.OctahedronGeometry(0.22);
    const socket = new THREE.CylinderGeometry(0.24, 0.32, 0.16, 7);
    const ring = new THREE.CircleGeometry(0.62, 10).rotateX(-Math.PI / 2);
    const glow = new THREE.MeshBasicNodeMaterial({
      color: PALETTE.glimLight,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      fog: false,
    });
    for (let i = 0; i < charge.beads; i++) {
      const way = ((i + 0.5) / charge.beads) * Math.PI * 2;
      const far = this.rim(way, wide) + OUT;
      const [x, z] = [charge.x + Math.sin(way) * far, charge.z + Math.cos(way) * far];
      const y = charge.y + 0.3;
      const foot = new THREE.Mesh(socket, this.dark);
      foot.position.set(x, y - 0.08, z);
      const mesh = new THREE.Mesh(bead, this.dark);
      mesh.position.set(x, y + 0.18, z);
      const halo = new THREE.Mesh(ring, glow);
      halo.position.set(x, y + 0.02, z);
      halo.renderOrder = 2;
      this.group.add(foot, mesh, halo);
      this.beads.push({ mesh, halo });
    }
  }

  /** How far the rim of the pool is from its middle, one way. */
  private rim(way: number, wide: number): number {
    const [dx, dz] = [Math.sin(way), Math.cos(way)];
    const { outline, x, z } = this.pool;
    for (let i = 0; i < outline.length; i++) {
      const [ax = 0, az = 0] = outline[i] ?? [];
      const [bx = 0, bz = 0] = outline[(i + 1) % outline.length] ?? [];
      const [px, pz, ex, ez] = [ax - x, az - z, bx - ax, bz - az];
      const across = dx * ez - dz * ex;
      if (Math.abs(across) < 1e-6) continue;
      const far = (px * ez - pz * ex) / across;
      const along = (px * dz - pz * dx) / across;
      if (far > 0 && along >= 0 && along <= 1) return far;
    }
    return wide;
  }

  hear({ charge: points, by }: { charge: number; by?: string }): void {
    const charge = this.pool;
    const before = beadsLit(charge, this.points);
    this.points = points;
    const now = beadsLit(charge, points);
    if (by === undefined || !this.group.visible) return;
    const { say, rest } = this.options;
    if (by === 'worn') {
      rest('crystalHum', charge.x, charge.z);
      say(charge.words.worn, 6);
    } else if (now > before) {
      rest('crystalRing', charge.x, charge.z, NOTES[now - 1]);
      const words = isCharged(charge, points) ? charge.words.full : charge.words.some;
      if (words) say(words, 6);
    }
  }

  clear(): void {
    this.points = 0;
  }

  get state(): { charge: number; lit: number } {
    return { charge: this.points, lit: beadsLit(this.pool, this.points) };
  }

  update(seconds: number, player: THREE.Vector3): void {
    const charge = this.pool;
    const away = Math.hypot(player.x - charge.x, player.z - charge.z);
    this.group.visible = away < DRAWN_WITHIN;
    if (!this.group.visible) {
      this.isTold = false;
      return;
    }
    const { charge: points, lit } = this.state;
    const isFull = isCharged(charge, points);
    const turn = Math.floor(seconds * 5) % charge.beads;
    this.beads.forEach(({ mesh, halo }, i) => {
      const isLit = i < lit;
      mesh.material = !isLit ? this.dark : isFull && i === turn ? this.bright : this.lit;
      halo.visible = isLit;
    });
    // Explained once in a visit, from where lightning would reach the pool through them.
    if (away > charge.reach || this.isTold) return;
    this.isTold = true;
    this.options.say(isFull ? charge.words.full : charge.words.near, 8);
  }
}
