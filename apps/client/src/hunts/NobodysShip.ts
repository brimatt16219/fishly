import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, Rings, shade } from './glow';

/** Where its jaw is hinged, behind its middle, and how far each half goes over, in radians. */
const HINGE = -5.6;
const LIFTS = 0.52;
const DROPS = 0.24;
/** Its lamp and its bell, from the hinge. */
const LAMP = { y: 3.5, z: 12.65 };
const LIES = 0.05;
const DEEP = 11;

/** Nobody's Ship: a galleon in the fog that turns out to be all mouth. */
export class NobodysShip extends Beast {
  private readonly whole = new THREE.Group();
  private readonly upper = new THREE.Group();
  private readonly lower = new THREE.Group();
  private readonly tail = new THREE.Group();
  private readonly dim = levelOf(0);
  private readonly throat = levelOf(0);
  private readonly shown = new THREE.Vector3();
  private rings: Rings | undefined;
  private under: THREE.Mesh | undefined;
  private warmth: THREE.Mesh | undefined;
  private glow: THREE.Group | undefined;
  private gape = 0;
  private deep = 1;
  private rung = 0;
  private rungAt = -100;

  constructor(world: BeastWorld) {
    super(world, 0.2);
  }

  protected build(): void {
    this.glow = this.dressed('ship-glow');
    const [upper, lower] = [this.dressed('ship-upper'), this.dressed('ship-lower')];
    // Both halves are drawn about its middle, and go over about the hinge.
    for (const half of [upper, lower]) half.position.z = -HINGE;
    this.upper.add(upper);
    this.lower.add(lower, this.glow);
    this.tail.add(this.dressed('ship-tail'));
    for (const part of [this.upper, this.lower, this.tail]) part.position.z = HINGE;
    this.whole.add(this.upper, this.lower, this.tail);
    this.group.add(this.whole);
    this.under = this.flat(shade(PALETTE.serpentDeep, this.dim), 9, 16);
    this.warmth = this.pool(PALETTE.emberGold, 8, this.throat);
    this.rings = new Rings(PALETTE.lampPaper, { every: 1.3, speed: 7, reach: 24, thick: 0.3 });
    this.light.add(this.rings.mesh);
    this.spots.push(this.shown.set(0, -100, 0));
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, count } = sees;
    this.there.value = 1;
    const isOpen = mood === 'gapes';
    const isOver = mood === 'lands' || mood === 'leaves';
    const isUnder = mood === 'under' && since < 8;
    const goes = isOver ? ease((since - (mood === 'lands' ? 4 : 1)) / 5) : 0;
    this.deep = towards(this.deep, isUnder ? 1 : 0, isUnder ? 1.6 : 0.9, delta);
    // Landed, it says its one word a last time.
    const talks = mood === 'lands' && since > 1 && since < 3.5 ? 0.35 : 0;
    // While it listens, the hull is not quite shut.
    const hears = mood === 'poses' ? count * 0.05 : 0;
    const breath = isOpen ? Math.sin(seconds * 1.4) * 0.06 : 0;
    this.gape = towards(this.gape, isOpen ? 1 + breath : talks + hears, isOpen ? 2.4 : 6, delta);
    this.whole.position.set(
      at.x,
      LIES + Math.sin(seconds * 0.8) * 0.12 - this.deep * DEEP - goes * DEEP,
      at.z,
    );
    this.whole.rotation.set(
      goes * 0.25 + Math.sin(seconds * 0.6) * 0.015,
      at.heading,
      Math.sin(seconds * 0.5) * 0.035 + ((sees.pull ?? 0.5) - 0.5) * 0.12,
      'YXZ',
    );
    this.upper.rotation.x = -this.gape * LIFTS;
    this.lower.rotation.x = this.gape * DROPS;
    this.tail.rotation.y = Math.sin(seconds * (isUnder ? 7 : 0.9)) * (isUnder ? 0.5 : 0.18);
    if (this.glow) this.glow.visible = this.gape > 0.25;
    this.shine.value = isOpen ? 1.4 : 0.9;
    this.dim.value = 0.6 * (1 - this.deep) * (1 - goes);
    if (this.under) {
      this.under.position.set(at.x, ON_WATER - 0.02, at.z);
      this.under.rotation.y = at.heading;
    }
    const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
    this.throat.value = Math.max(0, this.gape - 0.25) * 0.9;
    this.warmth?.position.set(at.x + sin * 1.5, ON_WATER, at.z + cos * 1.5);
    const ahead = HINGE + LAMP.z;
    const isLit = this.deep < 0.3 && goes < 0.3;
    this.shown.set(at.x + sin * ahead, isLit ? LAMP.y : -100, at.z + cos * ahead);

    // Each bell that it hears is seen to reach it.
    if (count > this.rung) {
      this.rungAt = seconds;
      this.world.playAt('huntShipBell', at.x, at.z, isOpen ? -5 : count * 2 - 2);
    }
    this.rung = count;
    if (!this.rings) return;
    this.rings.mesh.position.set(at.x, ON_WATER, at.z);
    const passed = seconds - this.rungAt;
    this.rings.since.value = Math.min(passed, 1000);
    this.rings.level.value = passed < 2.6 ? 0.7 * (1 - passed / 2.6) : 0;
  }

  protected override turned({ mood, at }: Sighted, before: string): void {
    const { playAt, shake } = this.world;
    if (mood === 'gapes') {
      playAt('huntCreak', at.x, at.z);
      playAt('huntYawn', at.x, at.z);
      this.splashes(at, 5, 12);
      shake(2, 0.6);
    } else if (mood === 'shuts') {
      playAt('huntShut', at.x, at.z);
      this.splashes(at, 4.5, 14);
      shake(3, 0.4);
    } else if (mood === 'under' || mood === 'leaves') {
      playAt('huntDives', at.x, at.z);
      this.splashes(at, 5, 16);
      shake(2, 0.5);
    } else if (mood === 'poses' && before === 'under') {
      playAt('huntRises', at.x, at.z);
      this.splashes(at, 5, 14);
    } else if (mood === 'lands') {
      playAt('huntWon', at.x, at.z);
      playAt('huntShipBell', at.x, at.z, 7);
    }
  }

  hook({ at, mood }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    // Into its mouth, or at the man at the rail, who minds.
    const ahead = mood === 'gapes' ? 1.4 : 2.2;
    return out.set(
      at.x + Math.sin(at.heading) * ahead,
      mood === 'gapes' ? 0.8 : 1.5,
      at.z + Math.cos(at.heading) * ahead,
    );
  }
}
