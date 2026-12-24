import { wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf } from './glow';

/** From the middle of its way to its neck, how long one length is, and how many there are. */
const NECK = 1;
const LENGTH = 1.2;
const LENGTHS = 3;
/** How much higher it lies while it glows, and what lies on the lava. */
const HOT = 0.18;
const ON_LAVA = 0.08;
const EMBER = rampOf('emberWhite', 'emberGold', 'emberPetal', 'blackSandLight');

/** Slowburn: an eel of lava with a crust, which two hammers by turns knock off it. */
export class Slowburn extends Beast {
  /** Each length twice: with its crust, and without. */
  private readonly lengths: { cold: THREE.Group; hot: THREE.Group }[] = [];
  private readonly round = levelOf(0);
  private readonly next = levelOf(0);
  private readonly marks: THREE.Mesh[] = [];
  private glow: THREE.Mesh | undefined;
  private warm = 0;
  private struck = 0;
  private jolt = 0;
  private nextMote = 0;

  constructor(world: BeastWorld) {
    super(world, 0.35);
  }

  protected build(): void {
    for (const name of ['slow-head', ...Array(LENGTHS).fill('slow-length'), 'slow-tail']) {
      const [cold, hot] = [this.dressed(name, 0), this.dressed(name, 1)];
      this.group.add(cold, hot);
      this.lengths.push({ cold, hot });
    }
    this.glow = this.pool(PALETTE.emberGold, 4.6, this.round);
    for (let i = 0; i < 2; i++) this.spots.push(new THREE.Vector3(0, -100, 0));
  }

  private lay({ hunt: { thing } }: Sighted): void {
    if (thing.kind !== 'crust' || this.marks.length > 0) return;
    for (const [x, z] of thing.anvils) {
      const mark = this.pool(PALETTE.lantern, 1.7, this.next);
      mark.position.set(x, (this.world.ground(x, z) ?? 0) + 0.06, z);
      this.marks.push(mark);
    }
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, at, count, taken } = sees;
    this.lay(sees);
    this.there.value = 1;
    const isHot = mood === 'glows' || mood === 'lands';
    const isOver = mood === 'lands' || mood === 'leaves';
    const goes = isOver ? ease((since - (mood === 'lands' ? 6 : 1)) / 4) : 0;
    const comes = ease(this.age / 3);
    this.warm = towards(this.warm, isHot ? 1 : 0, isHot ? 5 : 2, delta);
    this.jolt = towards(this.jolt, 0, 7, delta);
    const way = wayOf(hunt);
    const lava = hunt.lies ?? 0;
    const pull = (sees.pull ?? 0.5) - 0.5;
    this.lengths.forEach(({ cold, hot }, i) => {
      const front = along + NECK - Math.max(0, i - 1) * LENGTH;
      const here = way.at(front);
      const back = way.at(front - (i === 0 ? 0.8 : LENGTH));
      const swing = Math.sin(seconds * (isHot ? 2.2 : 0.8) - i * 0.8) * (isHot ? 0.16 : 0.05);
      const heading = Math.atan2(here.x - back.x, here.z - back.z) + swing + pull * 0.2;
      const lift = HOT * this.warm + this.jolt * 0.18 + Math.sin(seconds * 1.2 - i * 0.6) * 0.06;
      for (const one of [cold, hot]) {
        one.position.set(here.x, lava + lift - (1 - comes) * 2 - goes * 2.4, here.z);
        one.rotation.set(0, heading, this.jolt * 0.1, 'YXZ');
      }
      cold.visible = !isHot;
      hot.visible = isHot;
    });
    this.shine.value = 0.7 + this.warm * 0.7 + this.jolt * 0.6;
    this.round.value = (0.25 + this.warm * 0.85) * comes * (1 - goes);
    this.glow?.position.set(at.x, lava + ON_LAVA, at.z);
    this.spots.forEach((spot, i) => {
      const on = way.at(along + (i ? -2 : 1.2));
      spot.set(on.x, this.warm > 0.4 && goes < 0.5 ? lava + 1.6 : -100, on.z);
    });

    // The anvil whose turn it is. At first either will do.
    this.next.value = 0.8 + 0.25 * Math.sin(seconds * 5);
    this.marks.forEach((mark, i) => {
      mark.visible = mood === 'cools' && taken[0] !== i;
    });
    if (mood === 'cools' && count > this.struck) this.strike(sees);
    this.struck = mood === 'cools' ? count : 0;
    if (this.warm < 0.3 || seconds < this.nextMote) return;
    this.nextMote = seconds + 0.1;
    this.sparks(EMBER, at.x, lava + 0.7, at.z, 1);
  }

  /** A stroke on one of the anvils, and a piece of crust off. */
  private strike({ hunt, taken, at }: Sighted): void {
    this.jolt = 1;
    const { thing, lies = 0 } = hunt;
    const anvil = thing.kind === 'crust' ? thing.anvils[taken[0] as 0 | 1] : undefined;
    if (!anvil) return;
    const [x, z] = anvil;
    this.world.playAt('huntStrike', x, z, taken[0] ? 5 : 0);
    this.sparks(EMBER, x, (this.world.ground(x, z) ?? 0) + 0.9, z, 8);
    this.sparks(EMBER, at.x, lies + 0.8, at.z, 10);
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt, shake } = this.world;
    const sound = mood === 'glows' ? 'huntFlare' : mood === 'lands' ? 'huntWon' : 'huntQuench';
    playAt(sound, at.x, at.z);
    if (mood === 'glows') shake(2, 0.35);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, (hunt.lies ?? 0) + 0.7, at.z);
  }
}
