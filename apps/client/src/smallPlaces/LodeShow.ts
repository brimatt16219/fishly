import { LODESTONE } from '@fishly/content';
import { isByStone, lodeSlide } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { RestEffect } from '../audio/restRecipes';
import type { FishingLine } from '../character/FishingLine';
import { PALETTE } from '../models/palette';
import { SEEN_FAR } from '../view/seen';

const DRAWN_WITHIN = SEEN_FAR + 20;
/** Within this of the stone one is told of it. */
const TOLD_WITHIN = 17;
/** Seconds between two rings in the wake of a bobber that slides. */
const WAKE = 0.7;

type Move = (x: number, z: number) => { x: number; z: number };

export interface LodeOptions {
  rest: (name: RestEffect, x: number, z: number, note?: number) => void;
  ripple: (x: number, z: number) => void;
  say: (words: string, lasts?: number) => void;
}

/**
 * The pool of Lodestone Rock: every bobber on it slides to the black stone, the player's and
 * those of others, by the rule that the room has too. Round each thing of iron the water is
 * darker as far as it is its own.
 */
export class LodeShow {
  readonly group = new THREE.Group();
  private isTold = false;
  private waked = 0;
  /** The player's bobber has touched the stone on this cast. */
  private isFast = false;
  private clacks = 0;

  constructor(private readonly options: LodeOptions) {
    this.group.name = 'lodestone-rock';
    this.group.visible = false;
    const dark = (color: number, opacity: number): THREE.MeshBasicNodeMaterial => {
      const material = new THREE.MeshBasicNodeMaterial({ color, transparent: true, opacity });
      material.depthWrite = false;
      return material;
    };
    const paints = {
      'among-nails': dark(PALETTE.rustStoneDark, 0.34),
      'anchor-side': dark(PALETTE.inkIndigo, 0.36),
    } as const;
    for (const { x, z, r, habitat } of LODESTONE.irons) {
      const paint = paints[habitat as keyof typeof paints];
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 14).rotateX(-Math.PI / 2), paint);
      mesh.position.set(x, LODESTONE.y + 0.02, z);
      mesh.renderOrder = 1;
      this.group.add(mesh);
    }
    const foot = new THREE.Mesh(
      new THREE.RingGeometry(1.6, LODESTONE.foot.r, 18).rotateX(-Math.PI / 2),
      dark(PALETTE.blackSandDark, 0.42),
    );
    foot.position.set(LODESTONE.x, LODESTONE.y + 0.02, LODESTONE.z);
    foot.renderOrder = 1;
    this.group.add(foot);
  }

  /** Takes every bobber that floats there and has no fish on some way to the stone. `waits`: the player's own is one of them. */
  slide(delta: number, line: FishingLine, waits: boolean, others: (move: Move) => void): void {
    if (!this.group.visible) return;
    const move: Move = (x, z) =>
      isByStone(LODESTONE, { x, z }) ? lodeSlide(LODESTONE, { x, z }, delta) : { x, z };
    others(move);
    if (line.state !== 'floating') this.isFast = false;
    if (line.state !== 'floating' || !waits || this.isFast) return;
    const { x, z } = line.bobberPosition;
    if (!isByStone(LODESTONE, { x, z })) return;
    line.carry(move);
    if (Math.hypot(x - LODESTONE.x, z - LODESTONE.z) > LODESTONE.stops + 0.05) return;
    this.isFast = true;
    this.options.rest('chip', x, z);
    if (this.clacks++ < 3) this.options.say(LODESTONE.words.clack, 3);
  }

  update(
    seconds: number,
    player: THREE.Vector3,
    bobbers: readonly { x: number; z: number }[],
  ): void {
    const away = Math.hypot(player.x - LODESTONE.x, player.z - LODESTONE.z);
    this.group.visible = away < DRAWN_WITHIN;
    if (!this.group.visible) {
      this.isTold = false;
      return;
    }
    if (!this.isTold && away < TOLD_WITHIN) {
      this.isTold = true;
      this.options.say(LODESTONE.words.near, 8);
    }
    if (seconds - this.waked < WAKE) return;
    this.waked = seconds;
    for (const at of bobbers) {
      const far = Math.hypot(at.x - LODESTONE.x, at.z - LODESTONE.z);
      if (isByStone(LODESTONE, at) && far > LODESTONE.stops + 0.1) this.options.ripple(at.x, at.z);
    }
  }
}
