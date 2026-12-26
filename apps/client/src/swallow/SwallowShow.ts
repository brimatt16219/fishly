import { type Boat, SWALLOW, SWALLOW_JOINTS } from '@fishly/content';
import {
  atMouth,
  gapBeside,
  hitchedAt,
  nudgedOff,
  type Pose,
  SwallowRoad,
  type Swimming,
  toBoat,
  toSea,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import { DawdlerClock } from '../dawdler/Clock';
import { lidOf } from '../dawdler/gait';
import type { ModelLibrary } from '../models/ModelLibrary';
import { BREATH_FRAMES, breathOf, lieOf, newsOf, STEPS, type SwallowNews } from './state';

const PACK = 'islet-swallow';
/** Nearer than this her models are sent for, and she is drawn. The view reaches about 35 m. */
const DRAWN_WITHIN = 120;
/** Her eyes and her voice are only for whoever is this near. */
const NEAR = 60;
/** Where she lies for whatever asks after her side while she is under water. */
const NOWHERE = { x: 0, z: 99_999, facing: 0 } as const;
const BLINKS = [3, 8] as const;

const { jaw: JAW, fluke: FLUKE, eyes: EYES, lamp: LAMP, spout: SPOUT } = SWALLOW_JOINTS;
/** Round her where she meets the water, for the white of it. */
const ROUND: readonly (readonly [number, number])[] = [
  [7.6, 5],
  [-7.6, 5],
  [8, -2],
  [-8, -2],
  [4.6, 12.5],
  [-4.6, 12.5],
  [3.4, -11],
  [-3.4, -11],
  [0, 17.6],
  [0, -18],
];

export interface SwallowSeaWorld {
  models: ModelLibrary;
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  foam(x: number, z: number, from: number, to: number, life: number): void;
  playAt(effect: Effect, x: number, z: number, options?: EffectOptions): void;
}

interface Body {
  jaw: THREE.Object3D;
  fluke: THREE.Object3D;
  breaths: THREE.Object3D[];
  /** Each eye with its three lids, one of them shown. */
  eyes: { lids: THREE.Object3D[]; blinkAt: number }[];
}

/**
 * The Swallow from outside, as this page shows her: a whale that comes up for breath at
 * five places in turn, lies there with her mouth open, and goes under. Where she is comes
 * from the time alone. While she is up she is a deck like the Dawdler's, as `Boats` knows it.
 */
export class SwallowShow {
  readonly id = SWALLOW.id;
  readonly rules = SWALLOW;
  readonly boat: Boat = SWALLOW.body;
  readonly group = new THREE.Group();
  readonly root = new THREE.Group();
  /** Where her sides are for boats and bobbers, now and a frame ago: nowhere while she is under. */
  readonly at: Pose = { ...NOWHERE };
  readonly was: Pose = { ...NOWHERE };
  isKnown = false;
  /** Where the lamp on her back hangs now, for its light. */
  readonly lamp = new THREE.Vector3(0, -100, 0);
  readonly road = new SwallowRoad(SWALLOW);
  /** What she does now, up or under. */
  swims: Swimming = this.road.at(0);
  /** Seconds into her round. */
  secondsNow = 0;
  private readonly clock = new DawdlerClock(this.road.seconds);
  private body: Body | undefined;
  private built = 0;
  private step = -1;
  private breath: number | undefined;
  private wasPhase: Swimming['phase'] | undefined;

  constructor(private readonly world: SwallowSeaWorld) {
    this.group.name = 'swallow';
    this.root.rotation.order = 'YXZ';
    this.group.add(this.root);
    this.group.visible = false;
  }

  get parts(): number {
    return this.built;
  }

  /** The room says how far into her round she is. */
  hear(seconds: number, now: number): void {
    this.clock.hear(seconds, now);
  }

  forget(): void {
    this.clock.forget();
  }

  /** Whether one gets on and off her, in and out. */
  get isOpen(): boolean {
    return this.isKnown && this.swims.phase === 'up';
  }

  /** Where she is up or comes up next, or nothing before the room has said. */
  news(now: number): SwallowNews | undefined {
    const seconds = this.clock.at(now);
    return seconds === undefined ? undefined : newsOf(this.road, seconds);
  }

  /** Where she breathes next, or now: what the chart shows. */
  comesUp(now: number): Pose | undefined {
    const news = this.news(now);
    return news && this.road.at(this.road.opensAt(news.breath));
  }

  /** How far she is from a spot, in metres from her middle, while she shows. */
  away(x: number, z: number): number {
    return this.isKnown ? Math.hypot(this.at.x - x, this.at.z - z) : Number.POSITIVE_INFINITY;
  }

  canClimb(boat: Boat, at: Pose): boolean {
    return this.isOpen && gapBeside(SWALLOW, this.at, boat, at) <= SWALLOW.climb;
  }

  /** Whether a boat lies before her mouth, to be let in. */
  isAtMouth(boat: Boat, at: Pose): boolean {
    return this.isOpen && atMouth(SWALLOW, this.at, boat, at);
  }

  hitched(boat: Boat, spot: number): Pose {
    return hitchedAt(SWALLOW, this.at, boat, spot);
  }

  keepOff(boat: Boat, at: Pose): Pose | undefined {
    const { phase } = this.swims;
    const isOut = this.isKnown && (phase === 'up' || phase === 'rising');
    return isOut ? nudgedOff(SWALLOW, this.at, boat, at) : undefined;
  }

  /** Whether a spot on the sea is under her, where no bobber lies. */
  covers(x: number, z: number): boolean {
    if (this.away(x, z) > SWALLOW.radius + 4) return false;
    const spot = toBoat(this.at, x, z);
    return SWALLOW.girths.some(([gx, gz, r]) => Math.hypot(spot.x - gx, spot.z - gz) < r);
  }

  /** Works out where she is. First in the frame, before anything that she carries. */
  walk(now: number): void {
    const seconds = this.clock.at(now);
    if (seconds === undefined) return;
    this.secondsNow = seconds;
    this.swims = this.road.at(seconds);
    const { x, z, facing, phase } = this.swims;
    const next = phase === 'under' ? NOWHERE : { x, z, facing };
    Object.assign(this.was, this.isKnown ? this.at : next);
    Object.assign(this.at, next);
    this.isKnown = true;
    const { y, pitch } = lieOf(this.swims, now);
    this.root.position.set(x, y, z);
    this.root.rotation.set(pitch, facing, 0);
    this.root.updateMatrix();
  }

  /** Draws her. `player` is where they are out on the sea. */
  update(seconds: number, player: THREE.Vector3, isNight: boolean): void {
    const { swims, world } = this;
    const away = Math.hypot(swims.x - player.x, swims.z - player.z);
    const isNear = this.isKnown && away < DRAWN_WITHIN;
    if (isNear && !this.body) {
      if (world.models.holds(PACK)) this.build();
      else world.models.fetch(PACK);
    }
    const { body } = this;
    this.group.visible = isNear && body !== undefined && swims.phase !== 'under';
    this.lamp.y = -100;
    if (!isNear || !body) {
      this.wasPhase = swims.phase;
      return;
    }
    if (this.group.visible) this.lamp.set(...LAMP).applyMatrix4(this.root.matrix);
    this.turn(away);
    const step = Math.floor(seconds * STEPS);
    if (step === this.step) return;
    this.step = step;
    if (swims.phase === 'under') {
      this.passUnder(step);
      return;
    }
    const lie = lieOf(swims, seconds);
    body.jaw.rotation.x = lie.jaw;
    body.fluke.rotation.x = lie.tail;
    this.breathe(body, away);
    this.stir(step);
    if (away < NEAR) this.blink(body, seconds, isNight);
  }

  private build(): void {
    const { models } = this.world;
    const { root } = this;
    root.add(models.spawn('isle-swallow'));
    const joint = (name: string, spot: readonly [number, number, number], variant = 0) => {
      const part = models.spawn(name, variant);
      part.position.set(...spot);
      root.add(part);
      return part;
    };
    this.body = {
      jaw: joint('swallow-jaw', JAW),
      fluke: joint('swallow-fluke', FLUKE),
      breaths: Array.from({ length: BREATH_FRAMES }, (_, i) => {
        const part = joint('swallow-breath', SPOUT, i);
        part.visible = false;
        return part;
      }),
      eyes: EYES.map((spot, side) => ({
        lids: [0, 1, 2].map((lid) => {
          const part = joint('swallow-eye', spot, lid);
          if (side === 1) part.rotation.y = Math.PI;
          return part;
        }),
        blinkAt: 0,
      })),
    };
    this.built++;
  }

  /** She comes up, and goes down again: heard and seen once, at its beginning. */
  private turn(away: number): void {
    const { swims, wasPhase, world } = this;
    if (wasPhase === swims.phase) return;
    this.wasPhase = swims.phase;
    if (wasPhase === undefined || away > NEAR) return;
    const size = swims.phase === 'sinking' ? 1 : 0.8;
    if (swims.phase === 'rising' || swims.phase === 'sinking') {
      world.playAt('whaleSong', swims.x, swims.z, { size });
    }
  }

  private breathe(body: Body, away: number): void {
    const breath = breathOf(this.swims);
    if (breath === this.breath) return;
    if (breath === 0 && away < NEAR) {
      const { x, z } = this.toSea(SPOUT[0], SPOUT[2]);
      this.world.playAt('whaleBlow', x, z, { size: 0.8 });
    }
    this.breath = breath;
    body.breaths.forEach((part, i) => {
      part.visible = i === breath;
    });
  }

  /** The white water about her: a great deal as she comes and goes, a little as she lies. */
  private stir(step: number): void {
    const { swims, world } = this;
    const isMoving = swims.phase !== 'up';
    const spots = isMoving ? ROUND : [ROUND[step % ROUND.length] ?? ROUND[0]];
    if (step % (isMoving ? 2 : 6) !== 0) return;
    for (const spot of spots) {
      const [sideways = 0, along = 0] = spot ?? [];
      const { x, z } = this.toSea(sideways + Math.random() - 0.5, along + Math.random() - 0.5);
      world.foam(x, z, 0.9, isMoving ? 3.4 : 2, isMoving ? 2.6 : 2.2);
      if (!isMoving) world.ripple(x, z);
      else if (Math.random() < 0.3) world.splash(x, z, 8, 1.3);
    }
  }

  /** Under water there is only a line of bubbles, for whoever happens to be over her. */
  private passUnder(step: number): void {
    if (step % 5 !== 0) return;
    const { x, z } = this.swims;
    const spot = { x: x + (Math.random() - 0.5) * 5, z: z + (Math.random() - 0.5) * 5 };
    this.world.ripple(spot.x, spot.z);
    this.world.foam(spot.x, spot.z, 0.3, 1.3, 2.4);
  }

  private blink(body: Body, seconds: number, isNight: boolean): void {
    for (const eye of body.eyes) {
      if (seconds > eye.blinkAt + 0.4) {
        eye.blinkAt = seconds + BLINKS[0] + Math.random() * (BLINKS[1] - BLINKS[0]);
      }
    }
    // Both at once: she is not a lizard.
    const [first] = body.eyes;
    const lid = first ? lidOf(seconds - first.blinkAt, isNight) : 0;
    for (const eye of body.eyes) {
      eye.lids.forEach((one, k) => {
        one.visible = k === lid;
      });
    }
  }

  private toSea(x: number, z: number): { x: number; z: number } {
    return toSea(this.swims, x, z);
  }
}
