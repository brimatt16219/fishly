import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, shade } from './glow';

/** Its right wing's joint, and its tail's. */
const WING = { x: 0.9, y: 0.05, z: 0.2 };
const TAIL = -1.9;
/** How deep it lies in the dark, and by a lamp. */
const DEEP = -0.75;
const UP = 0.05;
/** How high the light of a lamp is over the planks. */
const FLAME = 1.45;
const SMOKE = rampOf('sparkWhite', 'slateViolet', 'nightViolet', 'nightDeep');
const LIGHTS = rampOf('sparkWhite', 'windowLit', 'emberGold', 'emberPetal');

/** Old Douse: a ray as dark as the water, four old lamps on the quay, and its breath, which puts them out. */
export class OldDouse extends Beast {
  private readonly whole = new THREE.Group();
  private readonly wings: THREE.Group[] = [];
  private readonly tail = new THREE.Group();
  private readonly lamps: { dark: THREE.Group; lit: THREE.Group; pool: THREE.Mesh }[] = [];
  private readonly glow = levelOf(0);
  private readonly dim = levelOf(0);
  private under: THREE.Mesh | undefined;
  private turn: number | undefined;
  private lies = DEEP - 2;
  private burning: readonly number[] = [];
  private isFirst = true;

  constructor(world: BeastWorld) {
    super(world, 0.3);
  }

  protected build(): void {
    this.whole.add(this.dressed('douse-body'), this.tail);
    for (const side of [1, -1]) {
      const wing = new THREE.Group();
      wing.add(this.dressed('douse-wing'));
      wing.position.set(WING.x * side, WING.y, WING.z);
      wing.scale.x = side;
      this.wings.push(wing);
      this.whole.add(wing);
    }
    this.tail.add(this.dressed('douse-tail'));
    this.tail.position.z = TAIL;
    this.group.add(this.whole);
    this.under = this.flat(shade(PALETTE.voidBlack, this.dim), 7.5, 6.5);
  }

  /** The lamps stand on the quay, and not with it. */
  private lay({ hunt: { thing } }: Sighted): void {
    if (thing.kind !== 'lamps' || this.lamps.length > 0) return;
    for (const [x, z] of thing.lamps) {
      const y = this.world.ground(x, z) ?? this.world.ground(x - 0.5, z) ?? 0;
      const [dark, lit] = [this.dressed('douse-lamp', 0), this.dressed('douse-lamp', 1)];
      for (const one of [dark, lit]) {
        one.position.set(x, y, z);
        this.group.add(one);
      }
      const pool = this.pool(PALETTE.lantern, 2.6, this.glow);
      pool.position.set(x, y + 0.06, z);
      this.lamps.push({ dark, lit, pool });
      this.spots.push(new THREE.Vector3(x, -100, z));
    }
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, taken, hunt } = sees;
    this.lay(sees);
    if (hunt.thing.kind !== 'lamps') return;
    this.there.value = 1;
    const isOver = mood === 'lands' || mood === 'leaves';
    const isUp = mood === 'basks' || mood === 'dithers' || mood === 'lands';
    const goes = isOver ? ease((since - (mood === 'lands' ? 5 : 0.5)) / 4) : 0;
    this.lies = towards(this.lies, isUp ? UP : DEEP, 2.5, delta);
    // It looks at the lamp it lies by, and with two of them from one to the other.
    let wants = at.heading;
    if (isUp) {
      const { lamps } = hunt.thing;
      const near = taken
        .flatMap((i) => (lamps[i] ? [lamps[i]] : []))
        .sort(
          (a, b) => Math.hypot(a[0] - at.x, a[1] - at.z) - Math.hypot(b[0] - at.x, b[1] - at.z),
        );
      const looks = mood === 'dithers' && Math.floor(since / 1.1) % 2 ? near[1] : near[0];
      wants = looks ? Math.atan2(looks[0] - at.x, looks[1] - at.z) : -Math.PI / 2;
    }
    this.turn ??= wants;
    const off = wants - this.turn;
    this.turn += Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, delta * 3);
    const breath = isUp ? Math.sin(seconds * 1.6) * 0.07 : 0;
    this.whole.position.set(
      at.x,
      this.lies + breath - goes * 3 - (1 - ease(this.age / 2)) * 2,
      at.z,
    );
    this.whole.rotation.set(0, this.turn, ((sees.pull ?? 0.5) - 0.5) * 0.3, 'YXZ');
    this.wings.forEach((wing, i) => {
      const flaps = Math.sin(seconds * (isUp ? 1.8 : 3.4) - i * 0.3) * (isUp ? 0.13 : 0.3);
      wing.rotation.z = (i === 0 ? 1 : -1) * flaps;
    });
    this.tail.rotation.y = Math.sin(seconds * 1.3) * 0.3;
    this.shine.value = isUp ? 1.2 : 0.7;
    this.under?.position.set(at.x, ON_WATER - 0.02, at.z);
    this.dim.value = (isUp ? 0.5 : 0.8) * (1 - goes) * ease(this.age / 2);

    this.glow.value = 0.85 + Math.sin(seconds * 9) * 0.05;
    this.lamps.forEach(({ dark, lit, pool }, i) => {
      const isLit = taken.includes(i) || mood === 'lands';
      dark.visible = !isLit;
      lit.visible = isLit;
      pool.visible = isLit;
      const { x, z, y } = lit.position;
      this.spots[i]?.set(x, isLit ? y + FLAME : -100, z);
      if (this.isFirst || isLit === this.burning.includes(i)) return;
      this.world.playAt(isLit ? 'huntLight' : 'huntPuff', x, z);
      this.sparks(isLit ? LIGHTS : SMOKE, x, y + FLAME, z, isLit ? 6 : 9);
    });
    this.burning = mood === 'lands' ? this.lamps.map((_, i) => i) : [...taken];
    this.isFirst = this.lamps.length === 0;
  }

  protected override turned({ mood, at }: Sighted, before: string): void {
    const { playAt, splash } = this.world;
    if (mood === 'basks') {
      playAt('huntRises', at.x, at.z);
      this.splashes(at, 1.8, 7);
    } else if (mood === 'dithers') playAt('huntSnore', at.x, at.z);
    else if (mood === 'dark' && before !== 'coming') splash(at.x, at.z, 8, 1.4);
    else if (mood === 'lands') playAt('huntWon', at.x, at.z);
    else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  hook({ at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const turn = this.turn ?? at.heading;
    return out.set(at.x + Math.sin(turn) * 1.9, 0.3, at.z + Math.cos(turn) * 1.9);
  }
}
