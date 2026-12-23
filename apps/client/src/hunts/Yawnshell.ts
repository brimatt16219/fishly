import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, poolOfLight, Rings, shaft } from './glow';

/** How high its rim stands over the water. */
const FLOATS = 0.22;
/** Where the hinge of its lid is, and how far that opens, in radians. */
const HINGE = { y: 0.35, z: -1.35 };
const WIDE = 0.98;
const AJAR = 0.16;
/** Seconds of one breath, asleep. */
const BREATH = 4.2;
const RISES = 3.5;
const PEARL = [PALETTE.sparkWhite, PALETTE.oddGold, PALETTE.lampRose, PALETTE.coralLavender].map(
  (colour) => new THREE.Color(colour),
);
const BUBBLE = [PALETTE.sparkWhite, PALETTE.spiritPale, PALETTE.poolTurquoise].map(
  (colour) => new THREE.Color(colour),
);

/** Yawnshell: a clam as big as a cottage, which sleeps, and cannot help but yawn. */
export class Yawnshell extends Beast {
  private readonly lid = new THREE.Group();
  private readonly pearl = new THREE.Group();
  private readonly lids: THREE.Group[] = [];
  private readonly beam = levelOf(0);
  private readonly round = levelOf(0);
  private rings: Rings | undefined;
  private glow: THREE.Mesh | undefined;
  private open = 0;
  private breathed = 0;
  private nextMote = 0;
  private was = '';

  constructor(world: BeastWorld) {
    super(world, 0.25);
  }

  protected build(): void {
    this.group.add(this.dressed('yawnshell-lower'), this.dressed('yawnshell-inside'));
    this.pearl.add(this.dressed('yawnshell-pearl'));
    for (const variant of [0, 1]) {
      const part = this.dressed('yawnshell-upper', variant);
      this.lids.push(part);
      this.lid.add(part);
    }
    this.lid.position.set(0, HINGE.y, HINGE.z);
    const light = shaft(
      PALETTE.lampPaper,
      { low: 0.9, high: 2.7, tall: 7.5 },
      this.beam,
      this.seconds,
    );
    light.position.set(0, 0.5, 0.4);
    const { geometry, material } = poolOfLight(PALETTE.lampRose, 6.2, this.round);
    this.glow = new THREE.Mesh(geometry, material);
    this.glow.position.y = ON_WATER;
    this.glow.renderOrder = 2;
    this.rings = new Rings(PALETTE.spiritPale, {
      every: BREATH,
      speed: 1.5,
      reach: 9,
      thick: 0.16,
    });
    this.group.add(this.pearl, this.lid);
    this.light.add(this.glow, this.rings.mesh, light);
    this.spots.push(new THREE.Vector3(0, -100, 0));
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at } = sees;
    const isOver = mood === 'lands' || mood === 'leaves';
    const goes = isOver ? ease((since - (mood === 'lands' ? 8 : 2)) / 4.5) : 0;
    const comes = this.was === '' && mood === 'sleeps' ? ease(since / RISES) : 1;
    if (comes === 1) this.was = mood === 'sleeps' && this.was === '' ? 'sleeps' : this.was || mood;
    this.there.value = 1;
    const heave = Math.sin((seconds / BREATH) * Math.PI * 2);
    const y = FLOATS + heave * 0.05 - (1 - comes) * 3.2 - goes * 3.6;
    this.group.position.set(at.x, y, at.z);
    this.group.rotation.set(0, at.heading, 0);
    this.light.position.set(at.x, 0, at.z);

    // Fast to shut, slow to open: the last of the breath goes into the widest of it.
    const wants = this.wants(sees, heave);
    this.open = towards(this.open, wants.open, wants.rate, delta);
    const shiver = mood === 'draws' ? Math.sin(seconds * 31) * 0.012 : 0;
    this.lid.rotation.x = -(this.open + shiver);
    const awake = mood === 'draws' || mood === 'yawns' || mood === 'lands';
    this.lids.forEach((part, i) => {
      part.visible = (i === 1) === awake;
    });
    // A line on it rocks it.
    const pull = (sees.pull ?? 0.5) - 0.5;
    this.group.rotation.z = towards(this.group.rotation.z, pull * -0.16, 5, delta);

    const wide = Math.min(1, this.open / WIDE);
    this.pearl.position.set(0, 0.15 + ease((since - 1.5) / 3) * (mood === 'lands' ? 1.7 : 0), 0.35);
    this.pearl.rotation.y = seconds * 0.4;
    const strong = mood === 'lands' ? 1.7 : 1;
    this.shine.value = 0.7 + wide * 0.8 * strong;
    this.beam.value = wide > 0.3 ? (wide - 0.3) * 1.45 * strong * (1 - goes) : 0;
    this.round.value = (0.12 + wide * 0.95) * comes * (1 - goes);
    if (this.rings) {
      this.rings.since.value = seconds % (BREATH * 60);
      this.rings.level.value = (mood === 'sleeps' ? 0.8 : 0.35) * comes * (1 - goes);
    }
    const [spot] = this.spots;
    if (spot) spot.set(at.x, wide > 0.4 && goes < 0.5 ? 1.6 : -100, at.z);
    this.breathe(sees, seconds, wide);
    this.heard(sees);
  }

  private wants({ mood, since }: Sighted, heave: number): { open: number; rate: number } {
    switch (mood) {
      case 'draws':
        return { open: AJAR + ease(since / 2.6) * 0.16, rate: 3 };
      case 'yawns':
        // It goes on opening for a while, sags, and gapes once more.
        return { open: WIDE * (0.86 + 0.14 * Math.sin(since * 0.9)), rate: 1.7 };
      case 'shuts':
        return { open: 0, rate: 9 };
      case 'lands':
        return since < 7 ? { open: WIDE * 1.12, rate: 2.2 } : { open: 0.02, rate: 3 };
      default:
        return { open: 0.035 + Math.max(0, heave) * 0.05, rate: 4 };
    }
  }

  private breathe(sees: Sighted, seconds: number, wide: number): void {
    const { at, mood } = sees;
    const breath = Math.floor(seconds / BREATH);
    if (mood === 'sleeps' && breath !== this.breathed) {
      this.breathed = breath;
      this.world.playAt('huntSnore', at.x, at.z);
      for (let i = 0; i < 5; i++) {
        this.world.spark({
          x: at.x + (Math.random() - 0.5) * 3,
          y: 0.5,
          z: at.z + 2.2 + Math.random() * 0.6,
          vx: 0.25,
          vy: 0.5 + i * 0.12,
          delay: i * 0.22,
          life: 1.6,
          ramp: BUBBLE,
          shapes: ['ring', 'ring', 'dot'],
        });
      }
    }
    if (wide < 0.35 || seconds < this.nextMote) return;
    this.nextMote = seconds + (mood === 'lands' ? 0.03 : 0.07);
    const angle = Math.random() * Math.PI * 2;
    const out = Math.sqrt(Math.random()) * 1.8;
    this.world.spark({
      x: at.x + Math.sin(angle) * out,
      y: 0.9,
      z: at.z + 0.4 + Math.cos(angle) * out,
      vx: Math.sin(angle) * 0.3,
      vy: 1.4 + Math.random() * 1.3,
      vz: Math.cos(angle) * 0.3,
      gravity: -0.3,
      life: 1.5 + Math.random(),
      ramp: PEARL,
      shapes: ['star', 'plus', 'plus', 'dot'],
    });
  }

  private mood = '';
  /** What is heard as it goes from one thing to the next. */
  private heard({ mood, at, since }: Sighted): void {
    if (mood === this.mood) return;
    const before = this.mood;
    this.mood = mood;
    if (before === '' || since > 1.5) return;
    const { playAt, splash, ripple, shake } = this.world;
    if (mood === 'draws') playAt('huntBreath', at.x, at.z);
    else if (mood === 'yawns') {
      playAt('huntYawn', at.x, at.z);
      shake(1, 0.6);
    } else if (mood === 'shuts') {
      playAt('huntShut', at.x, at.z);
      shake(2, 0.2);
      for (let i = 0; i < 10; i++) {
        const way = (i / 10) * Math.PI * 2;
        splash(at.x + Math.sin(way) * 2.9, at.z + Math.cos(way) * 2.7, 5, 1.4);
        ripple(at.x + Math.sin(way) * 3, at.z + Math.cos(way) * 3);
      }
    } else if (mood === 'lands') {
      playAt('huntWon', at.x, at.z);
      shake(2, 0.5);
    }
  }

  hook({ at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, 0.55, at.z + 0.5);
  }
}
