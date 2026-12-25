import { headAt, nearerHead } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, shade } from './glow';

/** Lengths of a neck between the knot and the head, and how high a fresh one holds that, and a tired one. */
const LENGTHS = 5;
const HIGH = 3.1;
const LOW = 0.75;
/** Where a neck leaves the knot. */
const ROOT = { across: 1.7, y: -0.2 };
/** Seconds that one of them talks before the other cuts in. */
const TALKS = 1.7;
const DROPS = rampOf('sparkWhite', 'stormFoam');
const CRUMBS = rampOf('sparkWhite', 'fishSilver', 'fishBlue');

interface One {
  head: THREE.Group;
  neck: THREE.Group[];
  /** How high it holds its head, how far it leans over to the other, and how far it has turned away. */
  high: number;
  leans: number;
  sulks: number;
}

/** The Quarrel: two sea serpents in one knot, each with more to say. */
export class Quarrel extends Beast {
  private readonly whole = new THREE.Group();
  private readonly both: One[] = [];
  private knot: THREE.Group | undefined;
  private readonly dark = levelOf(0);
  private under: THREE.Mesh | undefined;
  private talking = -1;
  private nextCrumb = 0;

  constructor(world: BeastWorld) {
    super(world, 0.2);
  }

  protected build(): void {
    this.there.value = 1;
    this.knot = this.dressed('quarrel-knot');
    this.whole.add(this.knot);
    for (const side of [0, 1]) {
      const head = this.dressed('quarrel-head', side);
      const neck = Array.from({ length: LENGTHS }, () => this.dressed('quarrel-length', side));
      this.whole.add(head, ...neck);
      this.both.push({ head, neck, high: HIGH, leans: 0, sulks: 0 });
    }
    this.under = this.flat(shade(0x0c2236, this.dark), 13, 8);
    this.group.add(this.whole);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, at, taken, count, pull, player } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'quarrel') return;
    const isOver = mood === 'lands' || mood === 'leaves';
    const comes = ease(this.age / 3);
    const goes = isOver ? ease((since - (mood === 'lands' ? 4.5 : 1)) / 3) : 0;
    this.whole.position.set(at.x, -(1 - comes + goes) * 5, at.z);
    this.whole.rotation.y = at.heading;
    this.dark.value = 0.5 * (1 - goes);
    this.under?.position.set(at.x, 0.06, at.z);
    if (this.knot) {
      // As they notice, it is no longer there.
      const undone = mood === 'lands' ? ease(since / 2) : 0;
      this.knot.position.y = -0.35 + Math.sin(seconds * 1.3) * 0.08 - undone * 2.5;
      this.knot.rotation.y = Math.sin(seconds * 0.7) * 0.12;
    }
    const isHushed = count > 0 || isOver;
    const talks = Math.floor(seconds / TALKS) % 2;
    const [left = 100, right = 100] = taken;
    const weaker = left <= right ? 0 : 1;
    const own = player && pull !== undefined ? nearerHead(thing, at, player.x, player.z) : -1;
    this.both.forEach((one, side) => {
      const sign = side === 0 ? -1 : 1;
      const strength = (side === 0 ? left : right) / 100;
      const isTalking = !isHushed && mood !== 'feeds' && talks === side;
      const isGiving = mood === 'feeds' && side !== weaker;
      const jab = isTalking ? Math.abs(Math.sin((seconds % TALKS) * 5.5)) : 0;
      one.high = towards(one.high, LOW + (HIGH - LOW) * strength, 2, delta);
      one.leans = towards(one.leans, isGiving ? 1 : jab * 0.16, isGiving ? 2.4 : 8, delta);
      one.sulks = towards(one.sulks, isHushed ? 1 : 0, 3, delta);
      const [outward, ahead] = thing.heads[side === 0 ? 0 : 1];
      const tug = own === side ? ((pull ?? 0.5) - 0.5) * 0.8 : 0;
      const at = new THREE.Vector3(
        outward * (1 - one.leans * 0.95) + tug,
        one.high + jab * 0.25 + Math.sin(seconds * 1.7 + side * 2) * 0.1,
        ahead + Math.sin(seconds * 0.9 + side) * 0.15,
      );
      // It looks at the other, or with its nose in the air at nobody at all.
      const facing = -sign * (1 - one.sulks * 1.85) * (Math.PI / 2);
      one.head.position.copy(at);
      one.head.rotation.set(0.12 - one.sulks * 0.4 + jab * 0.2, facing, 0, 'YXZ');
      this.bend(one, sign, at, facing);
    });
    if (!isHushed && talks !== this.talking) {
      this.talking = talks;
      const head = headAt(thing, at, talks === 0 ? 0 : 1);
      this.world.playAt('huntBicker', head.x, head.z, talks * 5);
      this.world.splash(head.x, head.z, 5, 1);
    }
    if (mood !== 'feeds' || since < 0.9 || seconds < this.nextCrumb) return;
    this.nextCrumb = seconds + 0.12;
    const fed = this.both[weaker]?.head.getWorldPosition(new THREE.Vector3());
    if (fed) this.sparks(CRUMBS, fed.x, fed.y, fed.z, 2);
  }

  /** Lays the neck in one curve from the knot up to the head. */
  private bend({ neck }: One, sign: number, head: THREE.Vector3, facing: number): void {
    const root = new THREE.Vector3(sign * ROOT.across, ROOT.y, 0);
    const bow = new THREE.Vector3(-Math.sin(facing), -0.35, -Math.cos(facing));
    bow.multiplyScalar(1.9).add(head);
    const spot = (t: number): THREE.Vector3 =>
      new THREE.Vector3()
        .addScaledVector(head, (1 - t) * (1 - t))
        .addScaledVector(bow, 2 * t * (1 - t))
        .addScaledVector(root, t * t);
    neck.forEach((length, i) => {
      const from = spot(i / LENGTHS);
      const way = spot((i + 1) / LENGTHS)
        .sub(from)
        .negate();
      length.position.copy(from);
      const pitch = -Math.atan2(way.y, Math.hypot(way.x, way.z));
      length.rotation.set(pitch, Math.atan2(way.x, way.z), 0, 'YXZ');
      const fat = 0.85 + (i / LENGTHS) * 0.35;
      length.scale.set(fat, fat, Math.max(0.3, way.length() / 1.1));
    });
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt } = this.world;
    if (mood === 'feeds') playAt('huntGulp', at.x, at.z);
    else if (mood === 'lands') {
      playAt('huntHiccup', at.x, at.z);
      for (const out of [2, 4]) this.splashes(at, out, 10);
      this.sparks(DROPS, at.x, 1, at.z, 14);
    } else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const { thing } = hunt;
    if (thing.kind !== 'quarrel') return out.set(at.x, 1, at.z);
    const side = nearerHead(thing, at, from.x, from.z);
    const { x, z } = headAt(thing, at, side);
    return out.set(x, this.both[side]?.high ?? HIGH, z);
  }
}
