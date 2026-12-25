import type { DeepRules } from '@fishly/content';
import { answerAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect } from '../audio/recipes';
import { LentLight } from '../caves/LentLight';
import { SPARK_STEP, type Sparks } from '../effects/Sparks';
import type { ModelLibrary } from '../models/ModelLibrary';
import { poolLevel } from '../water/level';

const PACK = 'inside-godsdeep';
/** The lamp in somebody's hand: how large, how far to the side, how high, and how far over them it shines from. */
const LAMP = { size: 0.42, aside: 0.44, up: 0.62, light: 1.5 } as const;
/** The most of them that are drawn at once. */
const MOST = 10;
/** The light that answers: its colour, how high over the water it hangs, and how fast it goes to its next spot, in metres a second. */
const ANSWER = { color: 0xb4ecff, up: 0.7, speed: 1.6 } as const;

interface Walker {
  x: number;
  y: number;
  z: number;
  facing: number;
}

export interface DeepFrame {
  seconds: number;
  delta: number;
  hour: number;
  /** The room of the ledges that the player is in, if they are in one. */
  room: string | undefined;
  player: Walker;
  others: readonly Walker[];
  /** Where the player's own bobber floats. */
  bobber: { x: number; z: number } | undefined;
}

export interface DeepHooks {
  say: (words: string, seconds?: number) => void;
  playAt: (effect: Effect, x: number, z: number) => void;
}

/**
 * The Ink under the Godsdeep, where nothing shines but what is carried: a lamp
 * in everybody's hand, and a small light over the water that is nobody's.
 * Where it is follows from the hour, for the page as for the room
 * (`packages/shared/src/deep.ts`).
 */
export class DeepShow {
  readonly group = new THREE.Group();
  /** Where all of them shine from, the player's own first. Empty outside the Ink. */
  readonly lamps: THREE.Vector3[] = [];
  private readonly spots = Array.from({ length: MOST + 1 }, () => new THREE.Vector3());
  private readonly carried: THREE.Object3D[] = [];
  private readonly glow = new LentLight();
  private readonly star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.17),
    new THREE.MeshBasicNodeMaterial({ color: ANSWER.color }),
  );
  private at: { x: number; z: number } | undefined;
  private isAnswered = false;
  private isSaid = false;
  private nextSpark = 0;
  private readonly pale = [0xffffff, 0xb4ecff, 0x6cb0f0, 0x3858b0].map((c) => new THREE.Color(c));

  constructor(
    private readonly rules: DeepRules,
    private readonly models: ModelLibrary,
    private readonly sparks: Sparks,
    private readonly hooks: DeepHooks,
  ) {
    this.group.visible = false;
    this.group.add(this.star, this.glow.group);
  }

  update(frame: DeepFrame): void {
    this.lamps.length = 0;
    const isHere = frame.room === this.rules.answer.room;
    this.group.visible = isHere;
    if (!isHere) {
      this.at = undefined;
      this.isAnswered = false;
      return;
    }
    const all = [frame.player, ...frame.others].slice(0, MOST);
    all.forEach(({ x, y, z }, i) => {
      const spot = this.spots[i];
      if (spot) this.lamps.push(spot.set(x, y + LAMP.light, z));
    });
    this.carry(all);
    this.answer(frame);
  }

  private carry(all: readonly Walker[]): void {
    if (!this.models.holds(PACK)) return;
    all.forEach(({ x, y, z, facing }, i) => {
      let lamp = this.carried[i];
      if (!lamp) {
        lamp = this.models.spawn('deep-lantern');
        lamp.scale.setScalar(LAMP.size);
        this.carried[i] = lamp;
        this.group.add(lamp);
      }
      lamp.visible = true;
      lamp.position.set(
        x + Math.cos(facing) * LAMP.aside,
        y + LAMP.up,
        z - Math.sin(facing) * LAMP.aside,
      );
      lamp.rotation.y = facing;
    });
    for (const lamp of this.carried.slice(all.length)) lamp.visible = false;
  }

  /** It hangs still over one spot, and glides to the next. */
  private answer({ seconds, delta, hour, player, bobber }: DeepFrame): void {
    const to = answerAt(this.rules, hour);
    const at = this.at ?? { ...to };
    this.at = at;
    const far = Math.hypot(to.x - at.x, to.z - at.z);
    if (far > 0) {
      const share = Math.min(1, (ANSWER.speed * delta) / far);
      at.x += (to.x - at.x) * share;
      at.z += (to.z - at.z) * share;
    }
    const y = (poolLevel(at.x, at.z) ?? 0) + ANSWER.up + Math.sin(seconds * 1.7) * 0.12;
    this.star.position.set(at.x, y, at.z);
    this.star.rotation.y = seconds * 0.9;
    const spot = this.spots[MOST];
    if (spot) this.lamps.push(spot.set(at.x, y + 0.5, at.z));
    this.glow.show([{ x: at.x, z: at.z, color: ANSWER.color }], seconds);
    if (!this.isSaid && Math.hypot(player.x - at.x, player.z - at.z) < 12) {
      this.isSaid = true;
      this.hooks.say('There is a light over the water, and it is not yours.', 5);
    }
    const isAnswered =
      bobber !== undefined &&
      Math.hypot(bobber.x - to.x, bobber.z - to.z) <= this.rules.answer.within;
    if (isAnswered && !this.isAnswered) {
      this.hooks.playAt('lightAnswers', at.x, at.z);
      this.hooks.say('The light comes nearer. Fish bite sooner beside it.');
    }
    this.isAnswered = isAnswered;
    if (seconds < this.nextSpark) return;
    this.nextSpark = seconds + (isAnswered ? 0.25 : 0.7);
    this.sparks.add({
      x: at.x,
      y,
      z: at.z,
      vx: (Math.random() - 0.5) * 0.3,
      vy: 0.35,
      vz: (Math.random() - 0.5) * 0.3,
      life: 9 * SPARK_STEP,
      ramp: this.pale,
      shapes: ['dot'],
    });
  }
}
