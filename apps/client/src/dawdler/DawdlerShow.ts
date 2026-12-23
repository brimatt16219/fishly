import { type Boat, DAWDLER, DAWDLER_JOINTS, type Townsperson } from '@fishly/content';
import {
  DawdlerRound,
  dawdlerWater,
  gapBeside,
  hitchedAt,
  nudgedOff,
  type Pose,
  toBoat,
  toSea,
  type Walking,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Effect, EffectOptions } from '../audio/recipes';
import type { ModelLibrary } from '../models/ModelLibrary';
import { Townsfolk } from '../scene/Townsfolk';
import { DawdlerClock } from './Clock';
import { Gulls } from './Gulls';
import { heaveOf, legPose, lidOf, poseOf, snapOpen } from './gait';

const PACK = 'islet-dawdler';
/** Nearer than this its models are sent for, and it is drawn. The view reaches about 35 m. */
const DRAWN_WITHIN = 110;
/** Its feet, its eyes and its voice are only for whoever is this near. */
const NEAR = 46;
/** An eye turns by whole steps of this, in radians, at most so far, so many steps a second. */
const EYE_STEP = Math.PI / 12;
const EYE_MOST = 5;
const EYE_STEPS = 9;
/** Seconds between two groans, two snaps of its claw and two blinks: at least and at most. */
const GROANS = [24, 48] as const;
const SNAPS = [9, 21] as const;
const BLINKS = [2.5, 7] as const;
/** How far a claw opens, and how it is held up as it does, in radians. */
const CLAW_UP = 0.22;

const { hips: HIPS, claws: CLAWS, eyes: EYES, lamp: LAMP } = DAWDLER_JOINTS;
/** Where each foot goes into the water, from the middle of the shell. */
const FEET: readonly (readonly [number, number])[] = [
  [8, 8],
  [8.2, 4.3],
  [-8, 8],
  [-8.2, 4.3],
];

export interface DawdlerWorld {
  models: ModelLibrary;
  /** The layer of name tags, drawn by the page over the game. */
  names: HTMLElement;
  ripple(x: number, z: number): void;
  splash(x: number, z: number, droplets: number, power: number): void;
  /** Leaves a patch of white water at a spot. */
  foam(x: number, z: number, from: number, to: number, life: number): void;
  playAt(effect: Effect, x: number, z: number, options?: EffectOptions): void;
}

const between = ([least, most]: readonly [number, number]): number =>
  least + Math.random() * (most - least);

/** What is on it, once its models are here. */
interface Body {
  legs: THREE.Object3D[];
  claws: THREE.Object3D[];
  /** Each eye with its three lids, one of them shown. */
  eyes: { root: THREE.Group; lids: THREE.Object3D[]; turn: number; blinkAt: number }[];
}

/**
 * The Dawdler as this page shows it. Where it is comes from the time alone; the
 * page draws it there, walking, and carries along whoever and whatever is on
 * it. Players on it are placed as on a boat's deck, by `Boats`, which knows it
 * as the one boat that nobody sails.
 */
export class DawdlerShow {
  readonly id = DAWDLER.id;
  readonly rules = DAWDLER;
  readonly boat: Boat = DAWDLER.body;
  readonly group = new THREE.Group();
  /** The shell and all that is fast to it. Its place and its heave are the deck's. */
  readonly root = new THREE.Group();
  /** Where it is now, and where it was a frame ago. */
  readonly at: Walking = { x: 0, z: -4000, facing: 0, stride: 0, strides: 0 };
  readonly was: Pose = { x: 0, z: -4000, facing: 0 };
  /** Whether its place is known at all. */
  isKnown = false;
  /** The people on it, where they are now in the world. The same objects, moved. */
  readonly people: Townsperson[] = DAWDLER.people.map((person) => ({ ...person }));
  readonly folk: Townsfolk;
  /** Where its lamp hangs now, for the light that shines from it. */
  readonly lamp = new THREE.Vector3(0, -100, 0);
  private readonly round = new DawdlerRound(DAWDLER);
  private readonly clock = new DawdlerClock(DAWDLER.roundSeconds);
  private body: Body | undefined;
  private gulls: Gulls | undefined;
  private pose = -1;
  private eyesAt = 0;
  private groanAt = 0;
  private snapAt = 0;
  private built = 0;

  constructor(private readonly world: DawdlerWorld) {
    this.group.name = 'dawdler';
    this.root.rotation.order = 'YXZ';
    this.folk = new Townsfolk(world.models, this.people, 6, world.names);
    this.group.add(this.root, this.folk.group);
    this.group.visible = false;
  }

  /** How many times anything has been built onto it, for whoever dresses it up. */
  get parts(): number {
    return this.built;
  }

  /** The room says how far into its round it is. */
  hear(seconds: number, now: number): void {
    this.clock.hear(seconds, now);
  }

  forget(): void {
    this.clock.forget();
  }

  /** How far it is from a spot, in metres from its middle. */
  away(x: number, z: number): number {
    return this.isKnown ? Math.hypot(this.at.x - x, this.at.z - z) : Number.POSITIVE_INFINITY;
  }

  /** Whether a boat lies near enough to its side to climb over. */
  canClimb(boat: Boat, at: Pose): boolean {
    return this.isKnown && gapBeside(DAWDLER, this.at, boat, at) <= DAWDLER.climb;
  }

  /** Where a boat lies that is tied up at a spot beside it. */
  hitched(boat: Boat, spot: number): Pose {
    return hitchedAt(DAWDLER, this.at, boat, spot);
  }

  /** Where a boat in its way is moved to, or nothing if it is clear. */
  keepOff(boat: Boat, at: Pose): Pose | undefined {
    return this.isKnown ? nudgedOff(DAWDLER, this.at, boat, at) : undefined;
  }

  /** Whether a spot on the sea is under its shell, where no bobber lies. */
  covers(x: number, z: number): boolean {
    return this.isKnown && dawdlerWater(DAWDLER, this.at, { x, z }) === 'back';
  }

  /** How high the water of its pond is at a spot, or nothing where that is not. */
  pondAt(x: number, z: number): number | undefined {
    if (this.away(x, z) > DAWDLER.radius) return undefined;
    if (dawdlerWater(DAWDLER, this.at, { x, z }) !== 'pond') return undefined;
    return DAWDLER.pond.y + this.root.position.y;
  }

  /** A spot on it as a spot in the sea, and the other way. */
  toSea(x: number, z: number): { x: number; z: number } {
    return toSea(this.at, x, z);
  }

  toShell(x: number, z: number): { x: number; z: number } {
    return toBoat(this.at, x, z);
  }

  /** Works out where it is. First in the frame, before anything that it carries. */
  walk(now: number): void {
    const seconds = this.clock.at(now);
    if (seconds === undefined) return;
    const next = this.round.at(seconds);
    Object.assign(this.was, this.isKnown ? this.at : next);
    Object.assign(this.at, next);
    this.isKnown = true;
    this.root.position.set(next.x, heaveOf(poseOf(next.stride)), next.z);
    this.root.rotation.y = next.facing;
    this.root.updateMatrix();
  }

  /** Draws it. `player` is where they are, `isOn` whether that is on it. */
  update(
    delta: number,
    seconds: number,
    player: THREE.Vector3,
    isOn: boolean,
    isNight: boolean,
    camera: THREE.Camera,
    canvas: HTMLCanvasElement,
  ): void {
    const away = this.away(player.x, player.z);
    const drawn = this.isKnown && away < DRAWN_WITHIN;
    const { models } = this.world;
    if (drawn && !this.body) {
      if (models.holds(PACK)) this.build();
      else models.fetch(PACK);
    }
    this.group.visible = drawn && this.body !== undefined;
    this.standPeople();
    this.folk.update(delta, seconds, isOn ? player : undefined, camera, canvas);
    if (!this.group.visible || !this.body) {
      this.lamp.y = -100;
      return;
    }
    this.gulls?.update(seconds);
    this.lamp.set(...LAMP).applyMatrix4(this.root.matrix);
    const pose = poseOf(this.at.stride);
    if (pose !== this.pose) this.take(pose, away < NEAR, isOn);
    if (away > NEAR) return;
    this.look(seconds, player, isNight);
    this.speak(seconds, isOn);
  }

  private build(): void {
    const { models } = this.world;
    const { root } = this;
    root.add(models.spawn('isle-dawdler'), models.spawn('dawdler-head'));
    const jointed = (name: string, spots: typeof HIPS): THREE.Object3D[] =>
      spots.map((spot, i) => {
        const part = models.spawn(name, i);
        part.position.set(...spot);
        root.add(part);
        return part;
      });
    this.body = {
      legs: jointed('dawdler-leg', HIPS),
      claws: jointed('dawdler-claw', CLAWS),
      eyes: EYES.map((spot) => {
        const eye = new THREE.Group();
        eye.position.set(...spot);
        const lids = [0, 1, 2].map((lid) => models.spawn('dawdler-eye', lid));
        eye.add(...lids);
        root.add(eye);
        return { root: eye, lids, turn: 0, blinkAt: 0 };
      }),
    };
    this.gulls = new Gulls(models);
    root.add(this.gulls.group);
    this.built++;
  }

  private standPeople(): void {
    DAWDLER.people.forEach((person, i) => {
      const live = this.people[i];
      if (!live) return;
      const { x, z } = toSea(this.at, person.x, person.z);
      Object.assign(live, { x, z, y: person.y + this.root.position.y });
      this.folk.stand(person.id, this.at.facing + (person.turn * Math.PI) / 180);
    });
  }

  /** Another pose of its walk: the legs go over to it, and a foot that comes down is seen and heard. */
  private take(pose: number, near: boolean, isOn: boolean): void {
    const before = this.pose;
    this.pose = pose;
    this.body?.legs.forEach((leg, i) => {
      const side = i < 2 ? 1 : -1;
      const { swing, lift, down } = legPose(pose, i);
      leg.rotation.set(0, -side * swing, side * lift);
      if (!near || before < 0 || !down || legPose(before, i).down) return;
      const [x = 0, z = 0] = FEET[i] ?? [];
      const foot = this.toSea(x, z);
      this.world.splash(foot.x, foot.z, 9, 1.2);
      this.world.ripple(foot.x, foot.z);
      this.world.foam(foot.x, foot.z, 0.8, 2.6, 2.4);
      // One foot of each pair is heard, and more softly from on top of it.
      if (i === 0) this.world.playAt('dawdlerStep', foot.x, foot.z, { size: isOn ? 0.45 : 0.9 });
    });
    if (!near) return;
    // White water along its sides, and the sand its feet have stirred up behind it.
    for (const [x, z] of [
      [6.2, 1],
      [-6.2, 1],
      [4, -7.6],
      [-4, -7.6],
    ] as const) {
      if ((pose + (x > 0 ? 0 : 2)) % 4 !== 0) continue;
      const spot = this.toSea(x + (Math.random() - 0.5), z + (Math.random() - 0.5) * 2);
      this.world.foam(spot.x, spot.z, 0.9, 2.2, 3.2);
    }
  }

  /** Its eyes: each looks at whoever is near, by steps, or ahead, and blinks when it likes. */
  private look(seconds: number, player: THREE.Vector3, isNight: boolean): void {
    const { body } = this;
    if (!body) return;
    const steps = seconds >= this.eyesAt;
    if (steps) this.eyesAt = seconds + 1 / EYE_STEPS;
    const local = this.toShell(player.x, player.z);
    body.eyes.forEach((eye, i) => {
      if (steps) {
        const { x, z } = eye.root.position;
        const wanted = Math.round(Math.atan2(local.x - x, local.z - z) / EYE_STEP);
        // One that would have to look behind it looks ahead, or a little aside.
        const seen = Math.abs(wanted) <= 9;
        const aside = Math.round(Math.sin(seconds * 0.21 + i * 1.7) * 2);
        const to = seen ? Math.max(-EYE_MOST, Math.min(EYE_MOST, wanted)) : aside;
        eye.turn += Math.sign(to - eye.turn);
        eye.root.rotation.y = eye.turn * EYE_STEP;
      }
      if (seconds > eye.blinkAt + 0.4) eye.blinkAt = seconds + between(BLINKS);
      const lid = lidOf(seconds - eye.blinkAt, isNight);
      eye.lids.forEach((one, k) => {
        one.visible = k === lid;
      });
    });
  }

  /** Its voice, now and then, and its great claw. */
  private speak(seconds: number, isOn: boolean): void {
    const { body, world } = this;
    if (!body) return;
    const head = this.toSea(0, 6);
    if (seconds >= this.groanAt) {
      const first = this.groanAt === 0;
      this.groanAt = seconds + (first ? 6 : between(GROANS));
      if (!first) world.playAt('dawdlerGroan', head.x, head.z, { size: isOn ? 0.8 : 1 });
    }
    if (seconds >= this.snapAt + 1.2) {
      this.snapAt = seconds + between(SNAPS);
    }
    const age = seconds - this.snapAt;
    const [great, small] = body.claws;
    if (great) {
      const open = snapOpen(age);
      if (great.userData.open === 1 && open === 0.5) {
        const claw = this.toSea(2.6, 10.5);
        world.playAt('dawdlerClack', claw.x, claw.z);
      }
      great.userData.open = open;
      great.rotation.x = -open * CLAW_UP;
      great.rotation.y = open * 0.12;
    }
    // The small one picks at the water, and up to its mouth.
    if (small) {
      const picks = Math.floor(seconds * 1.6) % 7;
      small.rotation.x = picks < 2 ? 0.16 : picks < 4 ? -0.18 : 0;
      small.rotation.y = picks >= 2 && picks < 4 ? -0.24 : 0;
    }
  }
}
