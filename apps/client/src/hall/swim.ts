import type { Behaviour, FishLook } from '@fishly/content';

/**
 * How the animals in a tank get about. Each keeps to its tank's water, turns
 * and goes as its kind does, and has habits from the way it fights: a darter
 * waits and dashes, a sulker lies low, a circler goes round and round. It is
 * only for looks, so it runs on the page's own clock and chance.
 */

/** `swims` with its tail; `walks` on the bed; `drifts` up and down; `glides` over the bed; `hovers`. */
export type Gait = 'swims' | 'walks' | 'drifts' | 'glides' | 'hovers';

export function gaitOf(look: FishLook): Gait {
  const has = (part: string): boolean => (look.parts ?? []).some((one) => one.part === part);
  if (look.arms || has('legs') || has('star')) return 'walks';
  if (has('tentacles')) return 'drifts';
  if (look.swim === 'still') return 'hovers';
  return look.sideFins?.shape === 'wings' ? 'glides' : 'swims';
}

/** The water of a tank, from its middle: half its length and depth, and its bed and surface. */
export interface TankWater {
  halfX: number;
  halfZ: number;
  low: number;
  high: number;
}

export interface Body {
  length: number;
  width: number;
  height: number;
}

interface Habit {
  /** Metres a second, for a fish of middling size. */
  speed: number;
  /** Seconds it stops between goals, at least and at most. */
  rest: readonly [number, number];
  /** The part of the water it keeps to: 0 the bed, 1 the surface. */
  keeps: readonly [number, number];
}

const HABITS: Record<Behaviour, Habit> = {
  drifter: { speed: 0.32, rest: [0, 1.5], keeps: [0.25, 0.8] },
  darter: { speed: 1.7, rest: [1.2, 4], keeps: [0.2, 0.85] },
  diver: { speed: 0.5, rest: [0, 0.6], keeps: [0, 1] },
  sulker: { speed: 0.22, rest: [3, 8], keeps: [0, 0.18] },
  feinter: { speed: 0.9, rest: [0.2, 1.4], keeps: [0.2, 0.8] },
  circler: { speed: 0.55, rest: [0, 0], keeps: [0.3, 0.7] },
  leaper: { speed: 0.7, rest: [0, 0.8], keeps: [0.65, 1] },
  thrasher: { speed: 0.8, rest: [0, 0.4], keeps: [0.15, 0.75] },
  skater: { speed: 1.1, rest: [0.1, 0.8], keeps: [0.3, 0.8] },
  froster: { speed: 0.3, rest: [2, 5], keeps: [0.2, 0.6] },
  burrower: { speed: 0.4, rest: [2, 7], keeps: [0, 0.12] },
  bolter: { speed: 2.2, rest: [2, 5], keeps: [0.2, 0.9] },
  rider: { speed: 0.9, rest: [0, 0.6], keeps: [0.5, 1] },
  pair: { speed: 0.45, rest: [0, 1.2], keeps: [0.3, 0.8] },
  swaller: { speed: 0.28, rest: [1, 4], keeps: [0.1, 0.6] },
  shoulderer: { speed: 0.5, rest: [1, 3], keeps: [0.05, 0.5] },
  doubler: { speed: 0.8, rest: [0.6, 3], keeps: [0.2, 0.8] },
  listener: { speed: 1.2, rest: [3, 8], keeps: [0.2, 0.7] },
  singer: { speed: 1, rest: [0.6, 1], keeps: [0.4, 0.9] },
  bower: { speed: 0.5, rest: [1, 3], keeps: [0.2, 0.9] },
  shier: { speed: 0.6, rest: [2, 6], keeps: [0.1, 0.5] },
  slipper: { speed: 0.6, rest: [0, 1], keeps: [0.1, 0.9] },
};
/** How fast those that do not swim go, in metres a second. */
const GAIT_SPEED: Partial<Record<Gait, number>> = {
  walks: 0.22,
  drifts: 0.12,
  hovers: 0.14,
  glides: 0.45,
};
/** Seconds after which a goal that cannot be reached is given up. */
const GIVES_UP = 7;
/** Corners a circler's round is made of. */
const ROUND = 10;

export class Swimmer {
  x = 0;
  y = 0;
  z = 0;
  /** Which way it goes, about the upright axis: 0 is +z. */
  heading: number;
  /** How far its nose is up, in radians. */
  pitch = 0;
  /** Its speed now, as a share of what it does at its fastest: for its tail. */
  effort = 0;

  private goal = { x: 0, y: 0, z: 0 };
  private resting = 0;
  private trying = 0;
  private round: number;
  private readonly habit: Habit;
  private readonly speed: number;
  private readonly turnRate: number;

  constructor(
    private readonly gait: Gait,
    private readonly moves: Behaviour,
    private readonly body: Body,
    private readonly water: TankWater,
    private readonly random: () => number,
  ) {
    this.habit = HABITS[moves];
    // Big fish cover more water with each stroke, but turn slowly.
    const size = Math.sqrt(Math.max(0.2, body.length));
    this.speed = GAIT_SPEED[gait] ?? this.habit.speed * (0.6 + 0.4 * size);
    this.turnRate = 2.6 / (0.6 + body.length * 0.8);
    this.heading = random() * Math.PI * 2;
    this.round = Math.floor(random() * ROUND);
    this.choose();
    Object.assign(this, this.goal);
    this.keepIn();
    this.choose();
  }

  update(delta: number): void {
    if (this.resting > 0) {
      this.resting -= delta;
      this.effort += (0.12 - this.effort) * Math.min(1, delta * 4);
      this.pitch += -this.pitch * Math.min(1, delta * 3);
      return;
    }
    this.trying += delta;
    const dx = this.goal.x - this.x;
    const dz = this.goal.z - this.z;
    const away = Math.hypot(dx, dz);
    const near = 0.2 + this.body.length * 0.45;
    if (away < near || this.trying > GIVES_UP) {
      const [least, most] = this.gait === 'swims' ? this.habit.rest : [0.5, 3];
      this.resting = least + this.random() * (most - least);
      this.choose();
      return;
    }
    const off = Math.atan2(dx, dz) - this.heading;
    const turn = Math.atan2(Math.sin(off), Math.cos(off));
    const most = this.turnRate * delta;
    this.heading += Math.max(-most, Math.min(most, turn));
    // It slows to turn, and only creeps ahead while its goal is behind it.
    const ahead = Math.max(0.12, Math.cos(turn));
    const go = this.speed * ahead;
    this.effort += (ahead - this.effort) * Math.min(1, delta * 4);
    this.x += Math.sin(this.heading) * go * delta;
    this.z += Math.cos(this.heading) * go * delta;
    // It rises or sinks so as to be level with its goal when it gets there.
    const climb = Math.max(-0.6, Math.min(0.6, (this.goal.y - this.y) / Math.max(away, 0.4)));
    this.y += climb * go * delta;
    const nose = this.gait === 'swims' ? Math.atan(climb) * 0.7 : 0;
    this.pitch += (nose - this.pitch) * Math.min(1, delta * 3);
    this.keepIn();
  }

  /** No part of it may stand out of the water, however it is turned. */
  private keepIn(): void {
    const { length, width, height } = this.body;
    const { halfX, halfZ, low, high } = this.water;
    const along = Math.abs(Math.sin(this.heading));
    const across = Math.abs(Math.cos(this.heading));
    const x = Math.max(0, halfX - (length * along + width * across) / 2);
    const z = Math.max(0, halfZ - (length * across + width * along) / 2);
    this.x = Math.max(-x, Math.min(x, this.x));
    this.z = Math.max(-z, Math.min(z, this.z));
    const least = low + height / 2;
    this.y = Math.max(least, Math.min(Math.max(least, high - height / 2), this.y));
    if (this.gait === 'walks') this.y = least;
  }

  private choose(): void {
    this.trying = 0;
    const { halfX, halfZ, low, high } = this.water;
    const spanX = Math.max(0.05, halfX - this.body.length * 0.4);
    const spanZ = Math.max(0.05, halfZ - this.body.length * 0.3);
    const within = (least: number, most: number): number => least + this.random() * (most - least);
    const [from, to] =
      this.gait === 'glides' ? [0, 0.35] : this.gait === 'drifts' ? [0.1, 1] : this.habit.keeps;
    const y = low + (high - low) * within(from, to);
    if (this.gait === 'swims' && this.moves === 'circler') {
      this.round = (this.round + 1) % ROUND;
      const angle = (this.round / ROUND) * Math.PI * 2;
      this.goal = { x: Math.sin(angle) * spanX * 0.85, y, z: Math.cos(angle) * spanZ * 0.85 };
      return;
    }
    if (this.gait === 'swims' && this.moves === 'feinter') {
      // A short way, and as often as not back the way it came.
      const angle = this.heading + (this.random() < 0.5 ? Math.PI : 0) + within(-0.5, 0.5);
      const far = within(0.6, 1.8);
      const held = (value: number, span: number): number => Math.max(-span, Math.min(span, value));
      this.goal = {
        x: held(this.x + Math.sin(angle) * far, spanX),
        y,
        z: held(this.z + Math.cos(angle) * far, spanZ),
      };
      return;
    }
    this.goal = { x: within(-spanX, spanX), y, z: within(-spanZ, spanZ) };
  }
}
