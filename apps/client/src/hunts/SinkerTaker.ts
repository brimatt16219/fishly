import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, Rings, shade } from './glow';

/** How many lengths it has, and metres from one joint to the next. */
const LENGTHS = 7;
const JOINT = 1.7;
/** It lies in a ring round the sinker, this far from it, as the hole is no wider. */
const ROUND = 2.5;
/** How far under it goes when it is only a shade. */
const UNDER = 3.4;
const BUBBLES = rampOf('sparkWhite', 'pillowWhite', 'blanketBlueLight');

/**
 * What Took the Sinker: a long fish wound round the weight that it swallowed. Down there it
 * is a shade that tells nothing of its mark; it comes up only as far as lines pull it.
 */
export class SinkerTaker extends Beast {
  private readonly head = new THREE.Group();
  private belly = new THREE.Group();
  private readonly lengths: THREE.Group[] = [];
  private readonly dark = levelOf(0);
  private readonly glow = levelOf(0);
  private shape: THREE.Mesh | undefined;
  private round: THREE.Mesh | undefined;
  private rings: Rings | undefined;
  private up = 0;
  private nextBubble = 0;

  constructor(world: BeastWorld) {
    super(world, 0.3);
  }

  protected build(): void {
    this.belly = this.dressed('sinker-belly');
    this.head.add(this.dressed('sinker-head'));
    this.group.add(this.belly, this.head);
    for (let i = 0; i < LENGTHS; i++) {
      const length = this.dressed('sinker-length', i === LENGTHS - 1 ? 2 : i % 2);
      this.lengths.push(length);
      this.group.add(length);
    }
    this.shape = this.flat(shade(PALETTE.deepInk, this.dark), 7.4, 7.4);
    this.round = this.pool(PALETTE.spongeGlow, 2.6, this.glow);
    this.rings = new Rings(PALETTE.pillowWhite, { every: 2.2, speed: 1.3, reach: 4.6, thick: 0.1 });
    this.light.add(this.rings.mesh);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, at, lines, strength } = sees;
    this.there.value = 1;
    const water = hunt.lies ?? 0;
    const isHeld = mood === 'lies' && lines > 0;
    const comes = mood === 'lands' ? 1.1 : isHeld ? 0.55 + (1 - strength) * 0.4 : 0;
    // Slowly, both ways: it is very heavy.
    this.up = towards(this.up, mood === 'lands' && since > 6 ? 0 : comes, 0.9, delta);
    const { up } = this;
    this.group.visible = up > 0.05;
    const y = water - UNDER * (1 - Math.min(1, up)) + Math.sin(seconds * 0.9) * 0.06;
    const pull = ((sees.pull ?? 0.5) - 0.5) * 0.3;

    this.belly.position.set(at.x, y - 0.2, at.z);
    this.belly.rotation.set(0, seconds * 0.12, pull);
    // The head looks up to whoever holds the line, over the end of its own tail.
    const turn = seconds * 0.16;
    const spot = (angle: number): [number, number] => [
      at.x + Math.sin(angle) * ROUND,
      at.z + Math.cos(angle) * ROUND,
    ];
    const step = JOINT / ROUND;
    const [headX, headZ] = spot(turn);
    this.head.position.set(headX, y + 0.35, headZ);
    this.head.rotation.set(-0.3 - ease(up) * 0.2, turn + Math.PI / 2, pull, 'YXZ');
    this.lengths.forEach((length, i) => {
      const [x, z] = spot(turn - i * step);
      length.position.set(x, y + 0.1 - i * 0.07 + Math.sin(seconds * 1.4 - i) * 0.05, z);
      length.rotation.set(0, turn - (i + 0.5) * step + Math.PI / 2, 0);
    });

    const isGone = mood === 'leaves' || (mood === 'lands' && since > 7);
    const rests = mood === 'sinks' || isGone ? 0 : 1;
    this.dark.value = towards(this.dark.value, rests * (0.4 + up * 0.2), 1.6, delta);
    this.glow.value = towards(this.glow.value, rests * (0.25 + up * 0.5), 1.6, delta);
    this.shape?.position.set(at.x, water + ON_WATER, at.z);
    this.round?.position.set(at.x, water + ON_WATER + 0.02, at.z);
    if (this.rings) {
      this.rings.mesh.position.set(at.x, water + ON_WATER + 0.03, at.z);
      this.rings.since.value = seconds % 160;
      this.rings.level.value = towards(this.rings.level.value, rests * 0.6, 2, delta);
    }
    if (isGone || seconds < this.nextBubble) return;
    this.nextBubble = seconds + (mood === 'sinks' ? 0.12 : 0.5);
    const way = Math.random() * Math.PI * 2;
    this.sparks(BUBBLES, at.x + Math.sin(way) * 1.6, water + 0.1, at.z + Math.cos(way) * 1.6, 1);
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt } = this.world;
    if (mood === 'sinks') {
      playAt('huntGulp', at.x, at.z);
      this.splashes(at, 1.4, 5);
    } else if (mood === 'lies') playAt('huntBell', at.x, at.z);
    else if (mood === 'lands') {
      playAt('huntHiccup', at.x, at.z);
      for (const out of [1, 2.4]) this.splashes(at, out, 7);
    } else if (mood === 'leaves') playAt('huntCreak', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const water = hunt.lies ?? 0;
    // Straight down into the hole until it is up, and then its lip.
    if (this.up < 0.4) return out.set(at.x, water, at.z);
    const { x, y, z } = this.head.position;
    return out.set(x, Math.max(water, y + 0.3), z);
  }
}
