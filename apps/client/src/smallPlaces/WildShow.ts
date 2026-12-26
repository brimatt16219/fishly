import { ORCHARD, PLACE_TRICKS } from '@fishly/content';
import { isWild } from '@fishly/shared';
import { vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';

const { wild } = PLACE_TRICKS;
const DRAWN_WITHIN = 80;
/** The pairs in the crown of each tree: how high, how far to one side as it is seen, and how large. */
const PERCHES = [
  { up: 2.5, aside: -0.35, size: 1.9 },
  { up: 3.1, aside: 0.5, size: 1.5 },
] as const;
const PAIRS = ORCHARD.trees.flatMap((tree) => PERCHES.map((perch) => ({ ...tree, ...perch })));
/** How far before its tree a pair is drawn, so that no leaf hides it. Nothing is nearer or farther to look at here. */
const BEFORE = 2.4;
/** How long a pair is open, and shut, in seconds: every pair by its own clock. */
const BLINK = { every: 5.3, shut: 0.35 } as const;
const COLOURS = [PALETTE.lampYellow, PALETTE.lampYellow, PALETTE.emberPetal] as const;

/** The orchard after nine in the evening: eyes in the dark among the trees, which blink. */
export class WildShow {
  readonly group = new THREE.Group();
  private readonly pairs: THREE.Group[] = [];
  /** Whether it was wild when last looked at from within. */
  private was: boolean | undefined;

  constructor(
    private readonly options: {
      say: (words: string, lasts?: number) => void;
    },
  ) {
    this.group.name = 'wild-orchard';
    this.group.visible = false;
    const eye = new THREE.BoxGeometry(0.13, 0.17, 0.05);
    const pupil = new THREE.BoxGeometry(0.05, 0.12, 0.02);
    const black = new THREE.MeshBasicNodeMaterial({ color: PALETTE.iceBlack });
    const lights = COLOURS.map((color) => {
      const material = new THREE.MeshBasicNodeMaterial({ color, fog: false });
      const { r, g, b } = new THREE.Color(color);
      glows(material, vec3(r, g, b).mul(0.6));
      return material;
    });
    PAIRS.forEach(({ x, y, z, up, aside, size }, i) => {
      const base = new THREE.Vector3(x, y + up, z);
      const pair = new THREE.Group();
      for (const side of [-1, 1]) {
        const one = new THREE.Mesh(eye, lights[i % lights.length]);
        one.position.x = side * 0.14;
        const dot = new THREE.Mesh(pupil, black);
        dot.position.set(side * 0.14, 0, 0.03);
        pair.add(one, dot);
        // They look out of the picture, whichever way it is turned.
        if (side === 1) {
          one.onBeforeRender = (_, __, camera) => {
            pair.quaternion.copy(camera.quaternion);
            pair.position.set(aside, 0, BEFORE).applyQuaternion(camera.quaternion).add(base);
          };
        }
      }
      pair.position.copy(base);
      pair.scale.setScalar(size);
      this.group.add(pair);
      this.pairs.push(pair);
    });
  }

  get state(): { isWild: boolean; eyes: number } {
    return {
      isWild: this.was === true,
      eyes: this.pairs.filter(({ visible }) => visible && this.group.visible).length,
    };
  }

  update(seconds: number, hour: number, player: THREE.Vector3): void {
    const away = Math.hypot(player.x - wild.x, player.z - wild.z);
    const now = isWild(wild, hour);
    const shown = now && away < DRAWN_WITHIN;
    this.group.visible = shown;
    if (shown) {
      this.pairs.forEach((pair, i) => {
        const beat = (seconds + i * 1.7) % (BLINK.every + (i % 5) * 0.6);
        pair.visible = beat > BLINK.shut;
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
