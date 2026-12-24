import { ORROWEN } from '@fishly/content';
import type { Mark } from '@fishly/shared';
import { float, length, positionWorld, sin, step, uniform, uv, vec3, vertexColor } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { bayerThreshold } from '../effects/dither';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';
import { ToonMaterial } from '../render/toon';
import type { Float } from './Marks';
import { bezier, ease, Heavy, type Length, layAlong, matrixOf } from './spine';
import type { SerpentMood } from './view';

/** The models' own file, sent for as a player comes near the lake. */
export const HART_PACK = 'orrowen';

const { arena } = ORROWEN;
/** Metres from one length of the neck to the next, and the most of them. */
const EVERY = 0.98;
const MOST = 14;
/** How far under the ice it stands while it is not up. */
const DEEP = -15;
/** Where the heart sits in the chest, the antlers on the head, and the shoulders. */
const HEART = new THREE.Vector3(0, 1.35, 1.75);
const CROWN = new THREE.Vector3(0, 0.85, -0.3);
const SHOULDER = new THREE.Vector3(1.5, 1.2, 0.6);
/** Where players' lamps hang in the antlers at the end, on the right; the left is the same turned over. */
const HOOKS: readonly (readonly [number, number, number])[] = [
  [1.85, 1.6, -0.95],
  [3.7, 3.4, -0.45],
  [5, 3.4, -1.45],
  [1.1, 1.2, 0.55],
  [4.75, 4.1, -0.4],
  [2.4, 5.1, 0.2],
  [2.95, 2.4, -0.85],
  [5.6, 4.1, -0.75],
];
/** Seconds after the win at which the lamps go up, it bows, and it goes. */
export const ENDS = { lamps: 2.2, bows: 5, rises: 11.5, gone: 15.5 } as const;

export interface HartState {
  mood: SerpentMood;
  since: number;
  /** It stands up through the middle, rather than lying under the floor. */
  stands: boolean;
  facing: number;
  turn: number;
  pull: number | undefined;
  strike: { mark: Mark; left: number } | undefined;
  /** Its head and antlers come up by themselves somewhere: so far, from 0 to 1. */
  crown: { x: number; z: number; up: number; turn: number; size?: number } | undefined;
}

/** How it holds its head, seen from the middle of the hole along the way it faces. */
interface Pose {
  up: number;
  out: number;
  side: number;
  yaw: number;
  nod: number;
  within: number;
}

/**
 * Orrowen out of the water: a chest with a light in it, forelegs over the edge
 * of the ice, a neck in lengths and a head as long as a boat, under antlers as
 * wide as a house. It is drawn from what the room says and decides nothing.
 */
export class Hart {
  readonly group = new THREE.Group();
  /** How bright its light is, over 1 as a phase breaks. */
  readonly glow = uniform(1);
  private readonly heartAt = uniform(new THREE.Vector3());
  private readonly seconds = uniform(0);
  private readonly aura = uniform(0);

  private readonly skin: THREE.Material;
  private readonly light: THREE.Material;
  private readonly whole = new THREE.Group();
  private readonly chest = new THREE.Group();
  private readonly heart = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly antlers = new THREE.Group();
  private readonly tail = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly shafts: THREE.Mesh;
  private necks: THREE.InstancedMesh[][] = [];
  private readonly lengths: Length[] = Array.from({ length: MOST }, () => ({
    at: new THREE.Vector3(),
    ahead: new THREE.Vector3(0, 0, 1),
    back: new THREE.Vector3(0, 1, 0),
  }));
  private lamps: { model: THREE.Group; from: THREE.Vector3; hook: THREE.Vector3 }[] = [];
  private readonly spare: THREE.Group[] = [];

  private readonly rise = new Heavy(DEEP);
  private readonly up = new Heavy(8);
  private readonly out = new Heavy(1.5);
  private readonly aside = new Heavy(0);
  private readonly turnTo = new Heavy(Math.PI / 4);
  private readonly yaw = new Heavy(0);
  private readonly nod = new Heavy(0.3);
  private warm = 4;
  private readonly matrix = new THREE.Matrix4();
  private readonly points = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ] as const;
  private readonly back = new THREE.Vector3(0, 0, -1);
  private readonly spot = new THREE.Vector3();

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'orrowen';
    this.group.position.set(arena.x, arena.y - 0.12, arena.z);
    this.group.visible = false;

    // Lit from its own chest, in steps: the nearer to the light, the more gold on the hide.
    const gold = new THREE.Color(PALETTE.lantern);
    const near = float(1).sub(length(positionWorld.sub(this.heartAt)).div(6.5));
    const lit = step(0.2, near)
      .mul(0.1)
      .add(step(0.45, near).mul(0.12))
      .add(step(0.68, near).mul(0.16));
    // And a cold rim that runs up it, as the lights do over the lake.
    const run = step(
      0.93,
      sin(positionWorld.y.mul(1.4).sub(this.seconds.mul(1.1)).add(positionWorld.x.mul(0.6))),
    );
    const skin = new ToonMaterial({ vertexColors: true });
    skin.emissiveNode = vec3(gold.r, gold.g, gold.b)
      .mul(lit.mul(this.glow))
      // It is seen at midnight as well.
      .add(vertexColor().rgb.mul(0.24))
      .add(vec3(0.2, 0.7, 0.62).mul(run.mul(this.aura).mul(0.3)));
    this.skin = skin;
    const lamp = new THREE.MeshBasicNodeMaterial();
    const own = vertexColor().rgb;
    lamp.colorNode = own;
    glows(lamp, own.mul(this.glow).mul(0.6));
    this.light = lamp;
    this.shafts = this.buildShafts();
    this.whole.add(this.chest, this.head, this.shafts);
    this.group.add(this.whole);
  }

  get ready(): boolean {
    return this.necks.length > 0;
  }

  /** Whether any of it is over the water. */
  get isUp(): boolean {
    return this.rise.value > -7;
  }

  /** Its brow, in the sea, for lines thrown at it and sparks. */
  headAt(out: THREE.Vector3): THREE.Vector3 {
    return out
      .copy(this.head.position)
      .add(this.group.position)
      .setY(this.head.position.y + arena.y + this.whole.position.y);
  }

  /** The light in its chest, in the sea. */
  lightAt(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.heartAt.value);
  }

  prepare(): void {
    if (this.ready) return;
    this.models.fetch(HART_PACK);
    if (this.models.holds(HART_PACK)) this.build();
  }

  private dressed(name: string, variant = 0): THREE.Group {
    const group = this.models.spawn(name, variant);
    for (const part of group.children) {
      if (part instanceof THREE.Mesh) part.material = part.castShadow ? this.skin : this.light;
    }
    return group;
  }

  private build(): void {
    this.chest.add(this.dressed('orrowen-chest'));
    this.heart.add(this.dressed('orrowen-heart'));
    this.heart.position.copy(HEART);
    this.chest.add(this.heart);
    for (const side of [0, 1]) {
      const leg = new THREE.Group().add(this.dressed('orrowen-leg', side));
      leg.position.copy(SHOULDER);
      if (side === 1) leg.position.x *= -1;
      this.legs.push(leg);
      this.chest.add(leg);
    }
    this.tail.add(this.dressed('orrowen-tail'));
    this.tail.position.set(-1.6, 0, -2.6);
    this.tail.scale.setScalar(0.82);
    this.chest.add(this.tail);
    this.head.rotation.order = 'YXZ';
    this.antlers.add(this.dressed('orrowen-antlers'));
    this.antlers.position.copy(CROWN);
    this.head.add(this.dressed('orrowen-head'), this.antlers);
    for (const variant of [0, 1]) {
      this.necks.push(
        this.models.partsOf('orrowen-neck', variant).map(({ geometry }) => {
          const mesh = new THREE.InstancedMesh(geometry, this.skin, MOST);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
          mesh.count = 0;
          this.whole.add(mesh);
          return mesh;
        }),
      );
    }
  }

  /** Light that stands up out of the hole round it, in thin shafts that travel. */
  private buildShafts(): THREE.Mesh {
    const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    // Only the far side of it: the light stands behind the animal and never over it.
    material.side = THREE.BackSide;
    material.fog = false;
    const at = uv();
    const t = this.seconds as unknown as Float;
    const wave = sin(at.x.mul(44).add(t.mul(0.7)))
      .add(sin(at.x.mul(71).sub(t.mul(0.43))))
      .mul(0.25)
      .add(0.5);
    const fades = float(1).sub(at.y);
    const strong = wave.mul(fades).mul(fades).mul(this.aura).mul(0.62);
    const green = vec3(0.42, 0.95, 0.76);
    const gold = new THREE.Color(PALETTE.lantern);
    const colour = green
      .mul(step(0.3, at.y))
      .add(vec3(gold.r, gold.g, gold.b).mul(step(at.y, 0.3)));
    material.colorNode = colour;
    material.maskNode = strong.greaterThan(bayerThreshold());
    glows(material, colour.mul(strong).mul(0.5));
    const tube = new THREE.CylinderGeometry(4.6, 4, 7, 24, 1, true).translate(0, 3.5, 0);
    const mesh = new THREE.Mesh(tube, material);
    mesh.renderOrder = 6;
    mesh.frustumCulled = false;
    return mesh;
  }

  // ---------------------------------------------------------------- its lamps, at the end

  /** The lamps of everybody who fought go up into its antlers. */
  hang(from: readonly THREE.Vector3[]): void {
    this.unhang();
    const all = HOOKS.flatMap(([x, y, z]) => [
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(-x, y, z),
    ]);
    // Each player's own, and enough besides that it is never bare.
    this.lamps = all.slice(0, Math.max(6, Math.min(all.length, from.length))).map((hook, i) => {
      const model = this.spare[i] ?? this.models.spawn('orrowen-lamp');
      this.spare[i] = model;
      model.visible = false;
      this.group.add(model);
      const start =
        from[i % Math.max(1, from.length)] ?? new THREE.Vector3(arena.x, arena.y, arena.z);
      return { model, hook, from: start.clone().sub(this.group.position).setY(1.4) };
    });
  }

  unhang(): void {
    for (const { model } of this.lamps) this.group.remove(model);
    this.lamps = [];
  }

  private swingLamps(state: HartState, seconds: number): void {
    this.antlers.updateWorldMatrix(true, false);
    this.lamps.forEach(({ model, hook, from }, i) => {
      const t = state.since - ENDS.lamps - (i % 8) * 0.22;
      model.visible = state.mood === 'won' && t > 0;
      if (!model.visible) return;
      const way = ease(t / 1.6);
      this.spot.copy(hook).applyMatrix4(this.antlers.matrixWorld).sub(this.group.position);
      model.position.lerpVectors(from, this.spot, way);
      model.position.y += Math.sin(way * Math.PI) * 2.4;
      model.rotation.z = Math.round(Math.sin(seconds * 1.8 + i) * 3) * 0.05;
    });
  }

  // ---------------------------------------------------------------- every frame

  update(state: HartState, seconds: number, delta: number, calm: boolean): void {
    this.prepare();
    if (!this.ready) return;
    if (this.warm > 0) {
      this.warm--;
      this.group.visible = true;
      this.group.position.y = this.warm > 0 ? -90 : arena.y - 0.12;
      for (const mesh of this.necks.flat()) mesh.count = this.warm > 0 ? 1 : 0;
      return;
    }
    this.seconds.value = seconds;
    const { mood, since, crown } = state;
    const leaves = (mood === 'won' && since > ENDS.rises) || mood === 'sunk' || mood === 'asleep';
    const rises = state.stands && !leaves;
    this.rise.to(rises ? 0 : DEEP, rises ? 1.1 : 2.6, delta);
    const shows = this.isUp || crown !== undefined;
    this.group.visible = shows;
    const strong = this.isUp && rises ? (calm ? 0.55 : 1) : 0;
    this.aura.value += (strong - this.aura.value) * Math.min(1, delta * 1.2);
    this.shafts.visible = this.aura.value > 0.03;
    if (!shows) return;
    this.chest.visible = this.isUp;
    if (crown && !this.isUp) {
      this.showCrown(crown);
      return;
    }
    this.head.scale.setScalar(1);
    this.antlers.scale.setScalar(1);
    this.whole.position.y = this.rise.value + Math.sin(seconds * 1.1) * 0.12;
    this.move(state, seconds, delta);
    this.neck();
    // The heart beats in steps, twice and a rest.
    const beat = (seconds * 0.95) % 1;
    const thump = beat < 0.12 || (beat > 0.24 && beat < 0.36) ? 1.18 : 1;
    this.heart.scale.setScalar(calm ? 1.05 : thump);
    this.heart.getWorldPosition(this.heartAt.value);
    this.legs.forEach((leg, i) => {
      // They lift by turns before a blow on the floor, and come down with it.
      const strike = state.strike;
      const stamps = strike?.mark.kind === 'plate' || strike?.mark.kind === 'circle';
      const lifts =
        stamps && strike && strike.left > 0.12 && strike.left < 1.4 && i === strike.mark.id % 2;
      const aim = lifts ? -0.42 : Math.sin(seconds * 1.3 + i * 2) * 0.03;
      leg.rotation.x += (aim - leg.rotation.x) * Math.min(1, delta * (lifts ? 6 : 22));
    });
    this.tail.rotation.z = Math.sin(seconds * 0.9) * 0.14;
    this.tail.rotation.y = Math.sin(seconds * 0.6) * 0.2;
    this.swingLamps(state, seconds);
  }

  /** Only its antlers and brow break the ice, somewhere on the floor. */
  private showCrown({ x, z, up, turn, size = 1 }: NonNullable<HartState['crown']>): void {
    for (const mesh of this.necks.flat()) mesh.count = 0;
    this.whole.position.y = 0;
    this.head.scale.setScalar(size);
    this.head.position.set(x - arena.x, (-8.6 + up * 7.4) * size, z - arena.z);
    // It lifts its face as it comes out farther than its brow.
    const lifts = Math.max(0, up - 1) * 1.3;
    this.head.rotation.set(-0.25 + Math.min(1, up) * 0.4 - lifts, turn, 0);
    this.heartAt.value.set(x, arena.y - 1, z);
  }

  private pose(state: HartState, seconds: number): Pose {
    const { mood, since, strike } = state;
    const breath = Math.sin(seconds * 1.1);
    const tall = { side: 0, yaw: 0, up: 7.9 + breath * 0.16, out: 1.5, nod: 0.26, within: 0.6 };
    switch (mood) {
      case 'line': {
        // Its head is hauled low by every line on it, and it leans against them.
        const pull = (state.pull ?? 0.5) - 0.5;
        const tug = Math.sin(seconds * 7.3) * 0.1 + Math.sin(seconds * 11.9) * 0.06;
        if (since < 2.2 && state.turn > 1) {
          // Its brow still lies on the ice where it came down.
          return { ...tall, up: 2.4, out: 5.8, nod: 1.15, within: 0.4 };
        }
        return {
          up: 5.7 + breath * 0.2 + tug,
          out: 3.2 + tug,
          side: pull * 5,
          yaw: pull * 0.8,
          nod: 0.42 + tug,
          within: 0.45,
        };
      }
      case 'loose':
        return strike
          ? this.striking(strike.mark, strike.left, state.facing, tall)
          : { ...tall, yaw: Math.sin(seconds * 0.7) * 0.4 };
      case 'won':
        if (since < ENDS.bows)
          return { ...tall, up: 8.6, nod: since < 1.2 ? -0.35 : 0.1, within: 0.9 };
        return { ...tall, up: 2.9, out: 4.9, nod: 0.98, within: 1.7 };
      case 'shatter':
        return { ...tall, up: since < 5.4 ? 9 : 8, nod: since < 5.4 ? -0.5 : 0.2, within: 0.7 };
      default:
        return tall;
    }
  }

  private striking(mark: Mark, left: number, facing: number, rest: Pose): Pose {
    const turned = Math.atan2(Math.sin(mark.angle - facing), Math.cos(mark.angle - facing));
    const off = Math.max(-1, Math.min(1, turned));
    const landed = left <= (mark.kind === 'lunge' ? 0.26 : 0.12);
    switch (mark.kind) {
      case 'lane':
        // The antlers come round and down along it.
        return landed
          ? { ...rest, yaw: off, up: 5, out: 3.6, nod: 0.95, within: 0.13 }
          : { ...rest, yaw: off, up: 8.8, out: 0.4, nod: -0.25, within: 0.35 };
      case 'lunge':
        return landed
          ? { ...rest, up: 2.2, out: 6, nod: 1.2, within: 0.14 }
          : { ...rest, up: 9.3, out: -0.8, nod: -0.45, within: 0.6 };
      default:
        return landed
          ? { ...rest, up: 6.6, nod: 0.6, within: 0.18 }
          : { ...rest, up: 8.5, nod: 0.05 };
    }
  }

  private move(state: HartState, seconds: number, delta: number): void {
    const pose = this.pose(state, seconds);
    const { within } = pose;
    this.up.to(pose.up, within, delta);
    this.out.to(pose.out, within, delta);
    this.aside.to(pose.side, within, delta);
    this.yaw.to(pose.yaw, within, delta);
    this.nod.to(pose.nod, within, delta);
    const turned = this.turnTo.value;
    const off = Math.atan2(Math.sin(state.facing - turned), Math.cos(state.facing - turned));
    this.turnTo.to(turned + off, 0.9, delta);
    const facing = this.turnTo.value;
    this.chest.rotation.y = facing;
    const [sin, cos] = [Math.sin(facing), Math.cos(facing)];
    const [out, side] = [this.out.value, this.aside.value];
    this.head.position.set(sin * out + cos * side, this.up.value, cos * out - sin * side);
    this.head.rotation.set(this.nod.value, facing + this.yaw.value, -this.aside.speed * 0.02);
  }

  /** From between the shoulders up into the skull, in lengths. */
  private neck(): void {
    const { points, head } = this;
    const [foot, low, high, joint] = points;
    const facing = this.turnTo.value;
    const way = facing + this.yaw.value;
    const nod = this.nod.value;
    const at = (out: number, y: number, target: THREE.Vector3): void => {
      target.set(Math.sin(facing) * out, y, Math.cos(facing) * out);
    };
    at(0.1, 3.5, foot);
    // Into the back of the skull, along the way that it looks.
    const [ahead, down] = [Math.cos(nod), Math.sin(nod)];
    joint
      .set(-Math.sin(way) * 0.6 * ahead, 0.6 * down, -Math.cos(way) * 0.6 * ahead)
      .add(head.position);
    const long = joint.distanceTo(foot);
    at(-0.5, 3.5 + long * 0.45, low);
    high.copy(joint);
    high.x -= Math.sin(way) * long * 0.36;
    high.z -= Math.cos(way) * long * 0.36;
    high.y += long * 0.12;
    this.back.set(-Math.sin(facing), 0.35, -Math.cos(facing));
    const count = layAlong((t, out) => bezier(points, t, out), EVERY, this.back, this.lengths, 0);
    for (let variant = 0; variant < 2; variant++) {
      let shown = 0;
      for (let i = variant; i < count; i += 2) {
        const length = this.lengths[i];
        if (!length) continue;
        // Thickest at the shoulders, where the last of them lies.
        matrixOf(length, 0.86 + 0.3 * (i / Math.max(1, count - 1)), this.matrix);
        for (const mesh of this.necks[variant] ?? []) mesh.setMatrixAt(shown, this.matrix);
        shown++;
      }
      for (const mesh of this.necks[variant] ?? []) {
        mesh.count = shown;
        mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }
}
