import { ITHMERE, type MarkKind } from '@fishly/content';
import type { BossStage, Mark } from '@fishly/shared';
import {
  float,
  floor,
  mx_noise_float,
  positionWorld,
  sin,
  step,
  uniform,
  vec3,
  vertexColor,
} from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { ModelLibrary } from '../models/ModelLibrary';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import { bezier, Heavy, type Hump, type Length, layAlong, layHump, matrixOf } from './spine';

/** The models' own file, sent for as a boat nears the Fen. */
export const ITHMERE_PACK = 'ithmere';
/** How much larger than built it is drawn: a mask as tall as two people. */
const SIZE = 1.36;
/** Metres from one length of the body to the next. */
const EVERY = 1.16 * SIZE;
/** The most lengths drawn at once, and the four looks they come in. */
const MOST = 48;
const LOOKS = 4;
/** From the head's middle down to where the neck joins it. */
const NECK = 1.75 * SIZE;
const THIRD = (Math.PI * 2) / 3;
/** Humps out in the belt round the ring, and coils round its own neck in the basin. */
const BELT = 20.6;
const COIL = 5.4;
/** Seconds a mask takes to fly apart, and until the next has come round. */
const SHARDS_FLY = 2.6;
const TURNS_AT = 1.9;
const GRAVITY = 11;

export type SerpentMood = 'asleep' | 'called' | BossStage;

export interface SerpentState {
  mood: SerpentMood;
  /** Seconds this has lasted. */
  since: number;
  phase: number;
  strength: number;
  /** The way it faces. */
  facing: number;
  turn: number;
  /** Where the mark is on the bar, 0 to 1, while it is on the line. */
  pull: number | undefined;
  /** What it strikes with, and the seconds until that lands (below 0 after it has). */
  strike: { mark: Mark; left: number } | undefined;
}

export interface SerpentHooks {
  splash: (x: number, z: number, droplets: number, power: number) => void;
  ripple: (x: number, z: number) => void;
}

interface Shard {
  piece: THREE.Group;
  at: THREE.Vector3;
  way: THREE.Vector3;
  spin: THREE.Vector3;
}

/** How it holds itself: where its head is, seen from the middle of the basin along the way it faces. */
interface Pose {
  up: number;
  out: number;
  side: number;
  /** Turned off the way it faces, nodding forward, and rolled about its own neck. */
  yaw: number;
  nod: number;
  roll: number;
  /** About the seconds it takes to get there. */
  within: number;
}

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * Ithmere: its neck and head in the basin, wearing its masks, and the humps
 * of it that lie round the ring. It is drawn from what the room says of the
 * fight and nothing here decides anything.
 *
 * The head is led from pose to pose like something heavy, and the neck's own
 * handles follow the head a little later, so that every move runs down it. It
 * draws back before it strikes, and what it strikes at is always drawn on the
 * stone, never judged by where its head is.
 */
export class Serpent {
  readonly group = new THREE.Group();
  /** How much light is on its masks and moons, 0 to 1 and over. */
  private readonly glow = uniform(1);
  /** How much of it has gone to moonlight, 0 to 1. */
  private readonly gone = uniform(0);
  private readonly seconds = uniform(0);

  private readonly skin: THREE.Material;
  private readonly light: THREE.Material;
  /** Porcelain in front gives off a light of its own; the others wait in the dark. */
  private readonly awake: THREE.Material;
  private readonly idle: THREE.Material;

  private readonly lengths: Length[] = Array.from({ length: MOST }, () => ({
    at: new THREE.Vector3(),
    ahead: new THREE.Vector3(0, 0, 1),
    back: new THREE.Vector3(0, 1, 0),
  }));
  private readonly bodies: THREE.InstancedMesh[][] = [];
  private readonly head = new THREE.Group();
  private readonly spinner = new THREE.Group();
  /** For each side of the head: the mask whole, cracked, and what is under it. */
  private readonly sides: { whole: THREE.Group; cracked: THREE.Group; bare: THREE.Group }[] = [];
  private shards: Shard[] = [];
  private readonly pieces: THREE.Group[] = [];
  private readonly tail = new THREE.Group();

  private readonly up = new Heavy(-6);
  private readonly out = new Heavy(0);
  private readonly aside = new Heavy(0);
  private readonly yaw = new Heavy(Math.PI / 4);
  private readonly nod = new Heavy(0);
  private readonly roll = new Heavy(0);
  private readonly masks = new Heavy(0);
  private readonly handles = Array.from({ length: 6 }, () => new Heavy(0));
  private readonly rise = new Heavy(0);
  private run = 0;
  private drift = 0;
  private brokenAt = Number.NEGATIVE_INFINITY;
  private phase = 0;
  private wasUp = false;
  private warm = 4;
  private readonly matrix = new THREE.Matrix4();
  private readonly points = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ] as const;
  private readonly backwards = new THREE.Vector3();

  constructor(
    private readonly models: ModelLibrary,
    private readonly hooks: SerpentHooks,
  ) {
    this.group.name = 'ithmere';
    const { x, z } = ITHMERE.arena;
    this.group.position.set(x, 0, z);
    this.group.visible = false;

    // Black water: moonlight runs down it in thin bands, broken as on a stream.
    const run = positionWorld.y.mul(1.7).add(this.seconds.mul(1.5));
    const broken = mx_noise_float(positionWorld.mul(0.8).add(vec3(0, this.seconds.mul(0.5), 0)));
    const band = step(0.9, sin(run.add(broken.mul(2.4))));
    const stays = this.gone.lessThan(bayerThreshold().mul(0.98).add(0.01));
    const toon = (own: THREE.Node<'vec3'>): THREE.Material => {
      const material = new ToonMaterial({ vertexColors: true });
      material.emissiveNode = own;
      material.maskNode = stays;
      return material;
    };
    this.skin = toon(vec3(0.16, 0.26, 0.42).mul(band).mul(0.75));
    const own = vertexColor().rgb;
    this.idle = toon(own.mul(0.1));
    this.awake = toon(own.mul(this.glow.mul(0.34)));
    const lamp = new THREE.MeshBasicNodeMaterial();
    // Its light breathes in steps, slowly.
    const breath = floor(
      sin(this.seconds.mul(1.3).add(positionWorld.x.mul(0.35)))
        .mul(1.5)
        .add(1.5),
    )
      .mul(0.07)
      .add(0.84);
    lamp.colorNode = own.mul(breath).mul(this.glow.mul(0.4).add(float(0.6)));
    lamp.maskNode = stays;
    glows(lamp, own.mul(breath).mul(this.glow).mul(0.55));
    this.light = lamp;
  }

  /** Whether its models are here. They are sent for as a boat nears the Fen. */
  get ready(): boolean {
    return this.sides.length > 0;
  }

  /** Where its head is, in the sea, for the camera, its sounds and lines thrown at it. */
  headAt(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.head.position).add(this.group.position);
  }

  /** Sends for its models, and builds it once they are here. */
  prepare(): void {
    if (this.ready) return;
    this.models.fetch(ITHMERE_PACK);
    if (this.models.holds(ITHMERE_PACK)) this.build();
  }

  private dressed(name: string, variant = 0): THREE.Group {
    const group = this.models.spawn(name, variant);
    for (const part of group.children) {
      if (!(part instanceof THREE.Mesh)) continue;
      const shines = part.castShadow === false;
      part.userData.shines = shines;
      part.material = shines ? this.light : this.skin;
    }
    return group;
  }

  private build(): void {
    for (let look = 0; look < LOOKS; look++) {
      this.bodies.push(
        this.models.partsOf('ithmere-body', look).map(({ slot, geometry }) => {
          const shines = slot === 'flame';
          const mesh = new THREE.InstancedMesh(
            geometry,
            shines ? this.light : this.skin,
            MOST / LOOKS,
          );
          mesh.castShadow = !shines;
          mesh.receiveShadow = !shines;
          mesh.frustumCulled = false;
          mesh.count = 0;
          this.group.add(mesh);
          return mesh;
        }),
      );
    }
    this.spinner.scale.setScalar(SIZE);
    this.spinner.add(this.dressed('ithmere-head'));
    ['tide', 'moon', 'hollow'].forEach((id, i) => {
      const side = {
        whole: this.dressed(`ithmere-mask-${id}`),
        cracked: this.dressed(`ithmere-mask-${id}`, 1),
        bare: this.dressed('ithmere-bare'),
      };
      for (const part of Object.values(side)) {
        part.rotation.order = 'YXZ';
        // Leaning down a little, to look at whoever stands below.
        part.rotation.set(0.14, i * THIRD, 0);
        part.position.set(Math.sin(i * THIRD) * 0.88, 0.12, Math.cos(i * THIRD) * 0.88);
        this.spinner.add(part);
      }
      this.sides.push(side);
    });
    this.head.rotation.order = 'YXZ';
    this.head.add(this.spinner);
    this.group.add(this.head);
    for (let i = 0; i < 12; i++) {
      const piece = this.dressed('ithmere-shard', i % 4);
      for (const part of piece.children) if (part instanceof THREE.Mesh) part.material = this.awake;
      piece.visible = false;
      piece.scale.setScalar(SIZE * (0.8 + (i % 3) * 0.2));
      this.pieces.push(piece);
      this.group.add(piece);
    }
    const tail = this.dressed('ithmere-tail');
    tail.scale.setScalar(SIZE * 1.2);
    this.tail.add(tail);
    this.tail.visible = false;
    this.group.add(this.tail);
  }

  update(state: SerpentState, seconds: number, delta: number, calm: boolean): void {
    this.prepare();
    if (!this.ready) return;
    // Drawn for a few frames far under the sea first: a new shader stops the picture.
    if (this.warm > 0) {
      this.warm--;
      this.group.visible = true;
      this.group.position.y = this.warm > 0 ? -80 : 0;
      this.showAll(this.warm > 0);
      return;
    }
    const { mood } = state;
    const alive = mood !== 'asleep' || this.up.value > -5;
    this.group.visible = alive;
    if (!alive) return;
    this.seconds.value = seconds;

    if (state.phase > this.phase && mood === 'shatter') this.shatter(seconds, calm);
    this.phase = state.phase;
    this.dress(state, seconds);
    this.move(state, seconds, delta);
    const count = this.neck(delta);
    const all = this.rings(state, seconds, delta, count);
    this.drawBody(all);
    this.fly(delta, seconds);
    this.lash(state.strike);

    // It breaks the water going up and coming down.
    const isUp = this.head.position.y > 0.5;
    if (isUp !== this.wasUp) {
      this.wasUp = isUp;
      const { x, z } = this.headAt(new THREE.Vector3());
      this.hooks.splash(x, z, 40, 3);
      for (let i = 0; i < 6; i++) {
        this.hooks.ripple(x + Math.sin(i) * 1.6, z + Math.cos(i) * 1.6);
      }
    }
  }

  /** Which mask is in front, which are broken, and how brightly all of it is lit. */
  private dress({ mood, phase, strength, since }: SerpentState, seconds: number): void {
    // The mask that has just broken stays until its pieces fly.
    const broken = phase;
    this.sides.forEach((side, i) => {
      const isBroken = i < broken || mood === 'won';
      const front = i === phase % 3;
      const cracked = !isBroken && front && strength < 0.5;
      side.bare.visible = isBroken;
      side.whole.visible = !isBroken && !cracked;
      side.cracked.visible = cracked;
      for (const mask of [side.whole, side.cracked]) {
        for (const part of mask.children) {
          if (!(part instanceof THREE.Mesh)) continue;
          part.material = part.userData.shines ? this.light : front ? this.awake : this.idle;
        }
      }
    });
    const flare = Math.max(0, 1 - (seconds - this.brokenAt) / 0.8);
    this.glow.value = 1 + flare * 0.8;
    this.gone.value = mood === 'won' ? ease((since - 5.5) / 5) : 0;
    if (mood === 'called' || mood === 'entrance') this.gone.value = 0;
  }

  /** Where it means to be, and how fast it gets there. */
  private pose(state: SerpentState, seconds: number): Pose {
    const { mood, since, strike } = state;
    const breath = Math.sin(seconds * 1.1);
    const still = { side: 0, yaw: 0, nod: 0, roll: 0 };
    switch (mood) {
      case 'asleep':
      case 'called':
        return { ...still, up: -7, out: 0, within: 2 };
      case 'entrance':
        // It hangs under the surface, shoots up past its height, and shows its three faces round.
        if (since < 1.8) return { ...still, up: -5, out: 0, within: 0.8 };
        if (since < 4.4) return { ...still, up: 10.2, out: -0.6, nod: -0.22, within: 0.75 };
        if (since < 6.4)
          return { ...still, up: 9.2 + breath * 0.2, out: 0.4, nod: 0.3, within: 0.7 };
        return { ...still, up: 5.4, out: 1, nod: 0.12, within: 0.8 };
      case 'line': {
        // Low over the water, hauled about by every line on it.
        const pull = (state.pull ?? 0.5) - 0.5;
        const tug = Math.sin(seconds * 7.3) * 0.12 + Math.sin(seconds * 11.9) * 0.07;
        if (state.turn > 1 && since < 2.6 && state.strength > 0) {
          // Stunned on the stone where it came down, and dragged back off it.
          const off = ease((since - 1.1) / 1.5);
          const dazed = { up: 2.6, out: 11.6 - 7.4 * off, nod: 1.32 - 0.9 * off };
          return { ...still, ...dazed, roll: Math.PI * (1 - off), within: 0.3 };
        }
        const [side, yaw] = [pull * 6.4, pull * 0.7];
        return {
          up: 2.9 + breath * 0.25 + tug,
          out: 3.6 + tug * 2,
          side,
          yaw,
          nod: 0.02 + tug * 0.5,
          roll: -pull * 0.5,
          within: 0.42,
        };
      }
      case 'loose': {
        const rest = { ...still, up: 5.6 + breath * 0.3, out: 0.8, within: 0.55 };
        if (!strike) return { ...rest, yaw: Math.sin(seconds * 0.7) * 0.35 };
        return this.striking(strike.mark, strike.left, state.facing, rest);
      }
      case 'shatter': {
        // It flings its head back, sinks down stunned, and rises with the next one turned to the front.
        if (since < 0.7) return { ...still, up: 7.4, out: -2, nod: -0.7, within: 0.22 };
        if (since < 2) return { ...still, up: 3.2, out: 0.4, nod: 0.62, within: 0.6 };
        return { ...still, up: 6 + breath * 0.2, out: 0.8, nod: 0.05, within: 0.7 };
      }
      case 'won':
        if (since < 1) return { ...still, up: 6.6, out: -1.6, nod: -0.6, within: 0.3 };
        return { ...still, up: 7.6 + since * 0.12, out: 0, nod: -0.3, within: 1.6 };
      case 'sunk':
        return { ...still, up: 5 - since * 1.5, out: 0, nod: 0.1, roll: since * 0.4, within: 1 };
    }
  }

  /** Each kind of strike has a pose of its own: drawn back while it shows, thrown forward as it lands. */
  private striking(mark: Mark, left: number, facing: number, rest: Pose): Pose {
    // It never turns its back on whoever it faces, wherever it strikes.
    const turned = Math.atan2(Math.sin(mark.angle - facing), Math.cos(mark.angle - facing));
    const off = Math.max(-0.95, Math.min(0.95, turned));
    // It sets off a little before, so that it is there as the mark lands.
    const landed = left <= (mark.kind === 'lunge' ? 0.3 : 0.14);
    const kind: MarkKind = mark.kind;
    switch (kind) {
      case 'circle':
        // It turns on its neck like a whirl.
        return { ...rest, up: rest.up + 0.6, nod: landed ? 0.5 : -0.1, within: 0.4 };
      case 'lane':
        return landed
          ? { ...rest, yaw: off, out: 2.6, up: 5, nod: 0.42, within: 0.12 }
          : { ...rest, yaw: off, out: -0.8, up: 6.4, nod: -0.24, within: 0.3 };
      case 'band':
        return {
          ...rest,
          yaw: off * 0.6,
          up: landed ? 3.8 : 5.4,
          nod: landed ? 0.66 : 0.3,
          within: 0.3,
        };
      case 'grasp':
        return {
          ...rest,
          up: landed ? 4 : 7.4,
          nod: landed ? 0.7 : -0.35,
          within: landed ? 0.2 : 1,
        };
      case 'tail':
        return { ...rest, yaw: off };
      case 'lunge':
        return landed
          ? // It rolls over as it falls, so that its face is up when it lies there.
            { ...rest, up: 2.6, out: 12, nod: 1.3, roll: Math.PI, within: 0.15 }
          : { ...rest, up: 8.2, out: -2.6, nod: -0.5, within: 0.6 };
    }
  }

  private move(state: SerpentState, seconds: number, delta: number): void {
    const pose = this.pose(state, seconds);
    const { within } = pose;
    this.up.to(pose.up, within, delta);
    this.out.to(pose.out, within, delta);
    this.aside.to(pose.side, within, delta);
    // The nearest way round to where it faces.
    const facing = state.facing + pose.yaw;
    const turned = this.yaw.value;
    const near = turned + Math.atan2(Math.sin(facing - turned), Math.cos(facing - turned));
    this.yaw.to(near, state.mood === 'line' ? 0.5 : Math.max(0.35, within), delta);
    this.nod.to(pose.nod, within, delta);
    this.roll.to(pose.roll, within, delta);

    // Each mask in turn: in the entrance all three are shown, and it stops at the first.
    let round = -state.phase * THIRD;
    if (state.mood === 'entrance' && state.since < 6) round += Math.PI * 2;
    if (state.mood === 'shatter' && state.since < TURNS_AT) round += THIRD;
    this.masks.to(round, state.mood === 'entrance' ? 1.5 : 0.8, delta);

    const yaw = this.yaw.value;
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)];
    const [out, side] = [this.out.value, this.aside.value];
    this.head.position.set(sin * out + cos * side, this.up.value, cos * out - sin * side);
    this.head.rotation.set(this.nod.value, yaw, 0);
    this.spinner.rotation.y = this.roll.value + this.masks.value;
    // Reeling on its neck a little, always.
    this.spinner.rotation.z = Math.sin(seconds * 0.9) * 0.05 - this.aside.speed * 0.02;
  }

  /** The neck, from the bed of the basin to the head. Its handles come after the head, so moves run down it. */
  private neck(delta: number): number {
    const { head, points, handles } = this;
    const [foot, low, high, joint] = points;
    const [sin, cos] = [Math.sin(this.yaw.value), Math.cos(this.yaw.value)];
    const nod = this.nod.value;
    // The way from the neck up into the head.
    const rise = Math.cos(nod);
    const lean = Math.sin(nod);
    joint
      .set(sin * lean, rise, cos * lean)
      .multiplyScalar(-NECK)
      .add(head.position);
    foot.set(-sin * 2.2, -4.4, -cos * 2.2);
    const reach = Math.max(2.2, joint.distanceTo(foot) * 0.42);
    const wants = [
      foot.x - sin * reach * 0.55,
      foot.y + reach * 1.25,
      foot.z - cos * reach * 0.55,
      joint.x - sin * lean * reach - sin * rise * reach * 0.35,
      joint.y - rise * reach,
      joint.z - cos * lean * reach - cos * rise * reach * 0.35,
    ];
    wants.forEach((want, i) => {
      const handle = handles[i] as Heavy;
      if (Math.abs(handle.value - want) > 14) handle.value = want;
      handle.to(want, i < 3 ? 0.55 : 0.2, delta);
    });
    const at = (i: number): number => (handles[i] as Heavy).value;
    low.set(at(0), at(1), at(2));
    high.set(at(3), at(4), at(5));
    this.backwards.set(-sin, 0.2, -cos);
    return layAlong((t, out) => bezier(points, t, out), EVERY, this.backwards, this.lengths, 0);
  }

  /** The humps round the ring, and the coils in the basin. */
  private rings({ mood }: SerpentState, seconds: number, delta: number, from: number): number {
    const shows =
      mood === 'loose' || mood === 'entrance'
        ? 1
        : mood === 'line'
          ? 0.72
          : mood === 'called'
            ? 0.4
            : 0;
    this.rise.to(mood === 'shatter' ? 0.5 : shows, 1.6, delta);
    const quick = mood === 'entrance' ? 9 : mood === 'loose' ? 4.5 : 2.6;
    this.run += delta * quick;
    this.drift += (delta * quick) / 3 / BELT;
    let count = from;
    const { rise } = this;
    if (rise.value < 0.03) return count;
    for (let i = 0; i < 3; i++) {
      const angle = this.drift + i * THIRD;
      // It goes under the way in, and stays down there.
      const off = Math.cos(angle - ITHMERE.arena.way.angle);
      const open = ease((0.93 - off) / 0.25);
      const swell = 0.75 + 0.25 * Math.sin(seconds * 0.5 + i * 2);
      const top = 3 * rise.value * open * swell;
      if (top < 0.25) continue;
      const hump: Hump = { angle, radius: BELT, long: 13.4, top, deep: 2.4 };
      count += layHump(hump, EVERY, this.run, this.lengths, count);
    }
    for (let i = 0; i < 2; i++) {
      const angle = -this.drift * 2.2 + i * Math.PI + this.yaw.value + 1.5;
      const top = 1.15 * rise.value * (0.85 + 0.15 * Math.sin(seconds * 0.8 + i));
      if (top < 0.2) continue;
      const hump: Hump = { angle, radius: COIL, long: 7.6, top, deep: 1.9 };
      count += layHump(hump, EVERY, -this.run * 0.7, this.lengths, count);
    }
    return count;
  }

  private drawBody(count: number): void {
    for (let look = 0; look < LOOKS; look++) {
      const meshes = this.bodies[look] ?? [];
      let shown = 0;
      for (let i = look; i < count; i += LOOKS) {
        matrixOf(this.lengths[i] as Length, SIZE, this.matrix);
        for (const mesh of meshes) mesh.setMatrixAt(shown, this.matrix);
        shown++;
      }
      for (const mesh of meshes) {
        mesh.count = shown;
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  /** The mask in front flies apart. */
  private shatter(seconds: number, calm: boolean): void {
    this.brokenAt = seconds;
    const front = new THREE.Vector3(Math.sin(this.yaw.value), 0, Math.cos(this.yaw.value));
    const side = new THREE.Vector3(front.z, 0, -front.x);
    this.shards = this.pieces.map((piece, i) => {
      const angle = (i / this.pieces.length) * Math.PI * 2;
      const wide = Math.cos(angle) * (0.6 + (i % 3) * 0.35);
      const high = Math.sin(angle) * (0.8 + (i % 2) * 0.5);
      const at = this.head.position
        .clone()
        .addScaledVector(front, 1.9)
        .addScaledVector(side, wide)
        .setY(this.head.position.y + high);
      const way = front
        .clone()
        .multiplyScalar(2.4 + ((i * 7) % 5) * 0.7)
        .addScaledVector(side, wide * 3.4)
        .setY(3.4 + high * 2);
      const spin = new THREE.Vector3(((i * 5) % 7) - 3, ((i * 3) % 5) - 2, ((i * 11) % 7) - 3);
      piece.visible = true;
      piece.position.copy(at);
      piece.rotation.set(0, this.yaw.value, 0);
      return { piece, at, way, spin: spin.multiplyScalar(calm ? 0.5 : 1.4) };
    });
  }

  private fly(delta: number, seconds: number): void {
    if (this.shards.length === 0) return;
    const { x, z } = this.group.position;
    this.shards = this.shards.filter(({ piece, at, way, spin }) => {
      way.y -= GRAVITY * delta;
      at.addScaledVector(way, delta);
      piece.position.copy(at);
      piece.rotation.x += spin.x * delta;
      piece.rotation.y += spin.y * delta;
      piece.rotation.z += spin.z * delta;
      const out = Math.hypot(at.x, at.z);
      const { inner, y } = ITHMERE.arena;
      // On the stone they lie a while; in the water they are gone.
      if (out > inner && at.y < y + 0.1) {
        at.y = y + 0.1;
        way.set(0, 0, 0);
        spin.set(0, 0, 0);
      }
      const gone = at.y < -0.2 || seconds - this.brokenAt > SHARDS_FLY + 3;
      if (gone) {
        piece.visible = false;
        if (at.y < -0.2) {
          this.hooks.splash(at.x + x, at.z + z, 6, 1.1);
          this.hooks.ripple(at.x + x, at.z + z);
        }
      }
      return !gone;
    });
  }

  /** Its tail stands up beyond the way in, and comes down along it. */
  private lash(strike: SerpentState['strike']): void {
    const shown = strike?.mark.kind === 'tail' && strike.left > -0.9;
    this.tail.visible = shown === true;
    if (!shown || !strike) return;
    const { angle, until } = ITHMERE.arena.way;
    const { left, mark } = strike;
    const up = ease((mark.warning - left) / 1.2);
    const down = left > 0 ? 0 : ease(-left / 0.12);
    const out = until - 7;
    // Beside the way in the water, reaching over it.
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    this.tail.position.set(
      sin * out + cos * 5.2,
      -3 + up * 5.4 - down * 1.2,
      cos * out - sin * 5.2,
    );
    this.tail.rotation.order = 'YXZ';
    this.tail.rotation.set(1.35 - down * 1.5, angle - Math.PI / 2 + Math.PI, 0);
  }

  /** For the first frames, when each of its shaders is built. */
  private showAll(on: boolean): void {
    for (const { whole, cracked, bare } of this.sides) {
      for (const mask of [whole, cracked, bare]) mask.visible = on;
    }
    for (const piece of this.pieces) piece.visible = on;
    this.tail.visible = on;
    for (const mesh of this.bodies.flat()) mesh.count = on ? 1 : 0;
    if (!on) this.group.visible = false;
  }
}
