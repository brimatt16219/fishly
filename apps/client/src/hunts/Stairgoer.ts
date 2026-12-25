import { waterOf, wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, shade } from './glow';

const ARMS = 8;
/** How deep it sits in a pool, and how far over the edge between two it goes. */
const SITS = 0.35;
const OVER = 1.5;
/** One step up its own scale for every pool. */
const NOTES = [0, 4, 7, 12] as const;
const DROPS = rampOf('sparkWhite', 'poolMint', 'poolTurquoise', 'poolDeep');

/** The Stairgoer: an octopus with a stair on its head, on its way up another. */
export class Stairgoer extends Beast {
  private readonly whole = new THREE.Group();
  /** Each arm twice: at rest, and holding on. */
  private readonly arms: { rests: THREE.Group; holds: THREE.Group; joint: THREE.Group }[] = [];
  private readonly dim = levelOf(0);
  private under: THREE.Mesh | undefined;
  private turn = 0.3;
  private strain = 0;
  private nextDrop = 0;

  constructor(world: BeastWorld) {
    super(world, 0.18);
  }

  protected build(): void {
    this.whole.add(this.dressed('goer-head'));
    for (let i = 0; i < ARMS; i++) {
      const joint = new THREE.Group();
      const [rests, holds] = [this.dressed('goer-arm', 0), this.dressed('goer-arm', 1)];
      joint.add(rests, holds);
      joint.rotation.y = ((i + 0.5) / ARMS) * Math.PI * 2;
      this.arms.push({ rests, holds, joint });
      this.whole.add(joint);
    }
    this.group.add(this.whole);
    this.under = this.flat(shade(PALETTE.poolDeep, this.dim), 6.5, 6.5);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, at, lines } = sees;
    this.there.value = 1;
    const isGoing = mood === 'climbs' || mood === 'slides';
    const isOver = mood === 'lands' || mood === 'leaves';
    // It stays up there for a while: it has come a long way.
    const goes = isOver ? ease((since - (mood === 'lands' ? 8 : 1)) / 3) : 0;
    const comes = ease(this.age / 2.5);
    const way = wayOf(hunt);
    const pool = way.stopAt(along);
    const off = Math.abs(along - way.stop(pool));
    const water = waterOf(hunt, along);
    // Over the rim between two pools, highest in the middle.
    const lifts = isGoing ? Math.min(1, off / 2.2) * OVER : 0;
    this.strain = towards(this.strain, lines > 0 && !isOver ? 1 : 0, 2, delta);
    this.whole.position.set(
      at.x,
      water - SITS + lifts + Math.sin(seconds * 1.3) * 0.06 - (1 - comes) * 3 - goes * 4,
      at.z,
    );
    // Up it goes with its face to the stair; in a pool it looks about.
    const wants = isGoing
      ? at.heading + (mood === 'slides' ? Math.PI : 0)
      : 0.35 + Math.sin(seconds * 0.35) * 0.5;
    const by = wants - this.turn;
    this.turn += Math.atan2(Math.sin(by), Math.cos(by)) * Math.min(1, delta * 4);
    const heave = isGoing ? Math.sin(seconds * 7) * 0.12 : 0;
    this.whole.rotation.set(-heave, this.turn, ((sees.pull ?? 0.5) - 0.5) * 0.3, 'YXZ');
    this.arms.forEach(({ rests, holds, joint }, i) => {
      // While it is held it takes hold of the rim, with one arm after another.
      const isHolding = isGoing || (this.strain > 0.5 && i % 2 === 0) || mood === 'lands';
      rests.visible = !isHolding;
      holds.visible = isHolding;
      joint.rotation.x =
        Math.sin(seconds * (isGoing ? 6 : 1.5) + i * 1.7) * (isGoing ? 0.25 : 0.08);
    });
    this.shine.value = 0.8 + (mood === 'lands' ? 0.8 : 0);
    if (this.under) {
      this.under.position.set(at.x, water + 0.05, at.z);
      this.under.visible = !isGoing;
    }
    this.dim.value = 0.55 * comes * (1 - goes);
    if (!isGoing || seconds < this.nextDrop) return;
    this.nextDrop = seconds + 0.16;
    this.sparks(DROPS, at.x, water + lifts, at.z, 2);
  }

  protected override turned({ mood, at, count, hunt, along }: Sighted): void {
    const { playAt, shake } = this.world;
    const y = waterOf(hunt, along) + 0.3;
    if (mood === 'climbs') {
      playAt('huntClimb', at.x, at.z, NOTES[Math.max(0, count - 1)] ?? 0);
      this.sparks(DROPS, at.x, y, at.z, 16);
    } else if (mood === 'slides') playAt('huntSlide', at.x, at.z);
    else if (mood === 'sits') {
      playAt('huntGulp', at.x, at.z);
      shake(1, 0.3);
      this.sparks(DROPS, at.x, y, at.z, 18);
    } else if (mood === 'lands') playAt('huntWon', at.x, at.z);
    else if (mood === 'leaves') playAt('huntSlide', at.x, at.z);
  }

  hook({ at, hunt, along }: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const way = Math.atan2(from.x - at.x, from.z - at.z);
    return out.set(
      at.x + Math.sin(way) * 1.2,
      waterOf(hunt, along) + 0.6,
      at.z + Math.cos(way) * 1.2,
    );
  }
}
