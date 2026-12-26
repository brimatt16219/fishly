import { PLACE_TRICKS } from '@fishly/content';
import { isWild } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { SmallEffect } from '../audio/smallRecipes';
import { PALETTE } from '../models/palette';

const { wild } = PLACE_TRICKS;
const DRAWN_WITHIN = 80;
const EYES = 18;
/** How long a pair is open, and shut, in seconds: every pair by its own clock. */
const BLINK = { every: 5.3, shut: 0.35 } as const;
const COLOURS = [PALETTE.lampYellow, PALETTE.paintRed, PALETTE.glimGill] as const;

/** The orchard after nine in the evening: eyes in the dark among the trees, which look at the player and blink. */
export class WildShow {
  readonly group = new THREE.Group();
  private readonly pairs: THREE.Group[] = [];
  /** Whether it was wild when last looked at from within. */
  private was: boolean | undefined;

  constructor(
    private readonly options: {
      say: (words: string, lasts?: number) => void;
      sound: (name: SmallEffect, x: number, z: number, note?: number) => void;
      groundAt: (x: number, z: number) => number | undefined;
    },
  ) {
    this.group.name = 'wild-orchard';
    this.group.visible = false;
    const eye = new THREE.BoxGeometry(0.13, 0.17, 0.05);
    const pupil = new THREE.BoxGeometry(0.05, 0.12, 0.02);
    const black = new THREE.MeshBasicNodeMaterial({ color: PALETTE.iceBlack });
    const lights = COLOURS.map((color) => new THREE.MeshBasicNodeMaterial({ color, fog: false }));
    for (let i = 0; i < EYES; i++) {
      const pair = new THREE.Group();
      for (const side of [-1, 1]) {
        const one = new THREE.Mesh(eye, lights[i % lights.length]);
        one.position.x = side * 0.14;
        const dot = new THREE.Mesh(pupil, black);
        dot.position.set(side * 0.14, 0, 0.03);
        pair.add(one, dot);
      }
      pair.scale.setScalar(1 + (i % 3) * 0.25);
      this.group.add(pair);
      this.pairs.push(pair);
    }
  }

  get state(): { isWild: boolean; eyes: number } {
    return {
      isWild: this.was === true,
      eyes: this.pairs.filter(({ visible }) => visible && this.group.visible).length,
    };
  }

  /** Where the pairs are: round the place in a spiral, on land, some low and some up in the leaves. */
  private place(): void {
    this.pairs.forEach((pair, i) => {
      const way = i * 2.4;
      const far = 5 + ((i * 7) % 11) * 1.5;
      const [x, z] = [wild.x + Math.sin(way) * far, wild.z + Math.cos(way) * far];
      const ground = this.options.groundAt(x, z);
      pair.userData.isOnLand = ground !== undefined && ground > 0.4;
      pair.position.set(x, (ground ?? 0) + 0.7 + (i % 4) * 0.55, z);
    });
  }

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    const away = Math.hypot(player.x - wild.x, player.z - wild.z);
    const now = isWild(wild, hour);
    const shown = now && away < DRAWN_WITHIN;
    if (shown && !this.group.visible) this.place();
    this.group.visible = shown;
    if (shown) {
      this.pairs.forEach((pair, i) => {
        const beat = (seconds + i * 1.7) % (BLINK.every + (i % 5) * 0.6);
        pair.visible = pair.userData.isOnLand === true && beat > BLINK.shut;
        pair.rotation.y = Math.atan2(player.x - pair.position.x, player.z - pair.position.z);
      });
    }
    if (away > wild.radius) {
      this.was = undefined;
      return;
    }
    if (this.was !== now) {
      const { comes, there, goes } = wild.words;
      if (this.was === undefined) {
        if (now) this.options.say(there, 8);
      } else this.options.say(now ? comes : goes, 8);
    }
    this.was = now;
  }
}
