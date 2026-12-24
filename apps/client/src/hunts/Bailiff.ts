import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, shade } from './glow';

/** Its lid's hinge on its body, how high it lies, and its fins. */
const HINGE = { y: 0.95, z: 0.9 };
const LIES = -0.15;
const FIN = { x: 2.9, y: -0.1, z: -0.3 };
/** How far it goes over as it leans, in radians. */
const LEANS = 0.26;

/** The Bailiff: a strongbox with fins that has come about a debt, and the ropes that hold the town meanwhile. */
export class Bailiff extends Beast {
  private readonly whole = new THREE.Group();
  private readonly lid = new THREE.Group();
  private readonly fins: THREE.Group[] = [];
  private readonly posts: { slack: THREE.Group; taut: THREE.Group; mark: THREE.Mesh }[] = [];
  private readonly dark = levelOf(0);
  private readonly wanted = levelOf(0);
  private under: THREE.Mesh | undefined;
  private lean = 0;
  private gape = 0;
  private held = 0;

  constructor(world: BeastWorld) {
    super(world, 0.26);
  }

  protected build(): void {
    this.whole.add(this.dressed('bailiff-body'), this.lid);
    this.lid.add(this.dressed('bailiff-lid'));
    this.lid.position.set(0, HINGE.y, HINGE.z);
    for (const side of [1, -1]) {
      const fin = new THREE.Group();
      fin.add(this.dressed('bailiff-fin'));
      fin.position.set(FIN.x * side, FIN.y, FIN.z);
      // The left one is the right one, turned about its length.
      fin.rotation.y = side > 0 ? 0 : Math.PI;
      this.fins.push(fin);
      this.whole.add(fin);
    }
    this.group.add(this.whole);
    this.under = this.flat(shade(PALETTE.serpentDeep, this.dark), 9.5, 11);
  }

  /** The ropes stand on the town, and not with it. */
  private lay({ hunt: { thing }, at }: Sighted): void {
    if (thing.kind !== 'ropes' || this.posts.length > 0) return;
    for (const [x, z] of thing.ropes) {
      const y = this.world.ground(x, z) ?? 0;
      const [slack, taut] = [this.dressed('bailiff-rope', 0), this.dressed('bailiff-rope', 1)];
      for (const one of [slack, taut]) {
        one.position.set(x, y, z);
        one.rotation.y = Math.atan2(at.x - x, at.z - z);
        this.group.add(one);
      }
      const mark = this.pool(PALETTE.lantern, 1.5, this.wanted);
      mark.position.set(x, y + 0.06, z);
      this.posts.push({ slack, taut, mark });
    }
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, taken, count } = sees;
    this.lay(sees);
    this.there.value = 1;
    const isOver = mood === 'lands' || mood === 'leaves';
    const goes = isOver ? ease((since - (mood === 'lands' ? 6 : 1)) / 4) : 0;
    const comes = ease(this.age / 3);
    const isLeaning = mood === 'leans';
    // It draws itself up while it means to lean, and comes down as it does.
    const wants = isLeaning ? 1 : mood === 'slips' ? -0.35 : 0;
    this.lean = towards(this.lean, wants, isLeaning ? 0.9 : 4, delta);
    this.whole.position.set(
      at.x,
      LIES +
        Math.sin(seconds * 1.1) * 0.08 +
        Math.max(0, this.lean) * 0.6 -
        (1 - comes) * 4 -
        goes * 4.5,
      at.z,
    );
    const pull = (sees.pull ?? 0.5) - 0.5;
    this.whole.rotation.set(-this.lean * LEANS, at.heading, pull * -0.14, 'YXZ');
    const isPaid = mood === 'lands' && since > 1 && since < 4;
    const talks = Math.max(0, Math.sin(seconds * 2.1)) * 0.08;
    this.gape = towards(this.gape, isPaid ? 0.75 : isLeaning ? 0.4 : talks, 6, delta);
    this.lid.rotation.x = -this.gape;
    this.fins.forEach((fin, i) => {
      fin.rotation.z = Math.sin(seconds * 1.7 + i) * 0.16 + this.lean * 0.4;
    });
    this.under?.position.set(at.x, ON_WATER - 0.02, at.z);
    if (this.under) this.under.rotation.y = at.heading;
    this.dark.value = 0.6 * comes * (1 - goes);
    this.shine.value = isLeaning ? 1.3 : 0.9;

    // A light lies at each rope that somebody could haul now.
    const isShort = !isOver && taken.length < count;
    this.wanted.value = isShort ? 0.7 + 0.3 * Math.sin(seconds * (isLeaning ? 9 : 3)) : 0;
    this.posts.forEach(({ slack, taut, mark }, i) => {
      const isHeld = taken.includes(i);
      slack.visible = !isHeld;
      taut.visible = isHeld;
      mark.visible = !isHeld;
    });
    if (taken.length > this.held) this.world.playAt('huntHaul', at.x, at.z);
    this.held = taken.length;
  }

  protected override turned({ mood, at }: Sighted, before: string): void {
    const { playAt, shake } = this.world;
    if (mood === 'leans') playAt('huntCreak', at.x, at.z);
    else if (mood === 'slips' || (mood === 'pulls' && before === 'leans')) {
      playAt(mood === 'slips' ? 'huntShut' : 'huntHaul', at.x, at.z);
      shake(mood === 'slips' ? 3 : 1, 0.5);
      this.splashes(at, 3.5, 10);
    } else if (mood === 'lands') playAt('huntWon', at.x, at.z);
    else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  hook({ at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x + Math.sin(at.heading) * 2.4, 1.1, at.z + Math.cos(at.heading) * 2.4);
  }
}
