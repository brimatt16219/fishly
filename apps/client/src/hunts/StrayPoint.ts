import { marksLeft } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { boltShape } from '../stormcrown/bolt';
import { Beast, type BeastWorld, ease, rampOf, type Sighted } from './beast';
import { levelOf, ON_WATER, shade } from './glow';

/** Its right hip and its right claw on its body, the marks over it, and the tip of the point. */
const HIP = { x: 2.3, y: 0.1, z: 0.7, apart: 0.85 };
const CLAW = { x: 1.9, y: 0.2, z: 1.5 };
const TIP = { x: 0.95, y: 6.6, z: -0.85 };
const MARKS = { y: 7.9, apart: 1.05 };
/** Seconds that a bolt is seen. */
const BOLT = 0.4;
const SPARKS = rampOf('sparkWhite', 'lampYellow', 'crownGold', 'crownGoldDark');

/** The Stray Point: a crab under a point of the crown that is too large for it, which lightning takes for the real one. */
export class StrayPoint extends Beast {
  private readonly whole = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly claws: THREE.Group[] = [];
  private readonly marks: THREE.Mesh[] = [];
  private readonly glow = levelOf(0);
  private readonly dark = levelOf(0);
  private ground: THREE.Mesh | undefined;
  private under: THREE.Mesh | undefined;
  private bolt: THREE.Mesh | undefined;
  private boltAt = -10;
  private left = 0;

  constructor(world: BeastWorld) {
    super(world, 0.2);
  }

  protected build(): void {
    this.whole.add(this.dressed('pretender-body'));
    for (const side of [1, -1]) {
      for (let i = 0; i < 3; i++) {
        const leg = new THREE.Group();
        leg.add(this.dressed('pretender-leg'));
        leg.position.set(HIP.x * side, HIP.y, HIP.z - i * HIP.apart);
        leg.scale.x = side;
        this.legs.push(leg);
      }
      const claw = new THREE.Group();
      claw.add(this.dressed('pretender-claw'));
      claw.position.set(CLAW.x * side, CLAW.y, CLAW.z);
      claw.scale.x = side;
      this.claws.push(claw);
    }
    this.whole.add(...this.legs, ...this.claws);
    const lamp = new THREE.OctahedronGeometry(0.36);
    for (let i = 0; i < 3; i++) {
      const mark = new THREE.Mesh(
        lamp,
        new THREE.MeshBasicNodeMaterial({ color: PALETTE.lampYellow }),
      );
      this.marks.push(mark);
      this.group.add(mark);
    }
    this.bolt = new THREE.Mesh(
      boltShape(),
      new THREE.MeshBasicNodeMaterial({ color: PALETTE.sparkWhite, side: THREE.DoubleSide }),
    );
    this.bolt.visible = false;
    this.group.add(this.whole, this.bolt);
    this.under = this.flat(shade(PALETTE.serpentDeep, this.dark), 11, 10);
    this.ground = this.pool(PALETTE.lampYellow, 7, this.glow);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, hunt } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'strikes') return;
    this.there.value = 1;
    const isOver = mood === 'lands' || mood === 'leaves';
    const goes = isOver ? ease((since - (mood === 'lands' ? 4 : 1)) / 4) : 0;
    const comes = ease(this.age / 3);
    const isHumming = mood === 'hums';
    const share = isHumming ? Math.min(1, since / thing.warns) : 0;
    const shakes = Math.floor(seconds * 14) % 2 ? 0.05 * share : -0.05 * share;
    // It ducks under its point as the lightning looks for it, and bows as it is landed.
    const bows = mood === 'lands' ? ease(since / 1.2) * 0.3 : 0;
    this.whole.position.set(
      at.x + shakes,
      0.35 + Math.sin(seconds * 1.2) * 0.1 - share * 0.45 - (1 - comes) * 9 - goes * 9,
      at.z,
    );
    // It goes sideways, as crabs do, and looks at whoever holds on to it.
    this.whole.rotation.set(bows, at.heading + Math.PI / 2, ((sees.pull ?? 0.5) - 0.5) * 0.2);
    this.legs.forEach((leg, i) => {
      leg.rotation.y = 0.35 - (i % 3) * 0.35 + Math.sin(seconds * 3 + i * 1.9) * 0.14;
      leg.rotation.z = Math.sin(seconds * 3 + i * 1.9 + 1.5) * 0.1;
    });
    this.claws.forEach((claw, i) => {
      claw.rotation.x = -0.15 - share * 0.5 + Math.sin(seconds * 1.6 + i * 2) * 0.12;
    });

    const left = isHumming ? marksLeft(thing, since) : 0;
    this.marks.forEach((mark, i) => {
      mark.visible = i < left;
      mark.position.set(
        at.x + (i - 1) * MARKS.apart,
        MARKS.y + Math.floor(Math.sin(seconds * 9 + i) * 1.5) * 0.08,
        at.z - (i - 1) * MARKS.apart,
      );
    });
    if (isHumming && left !== this.left && left > 0) {
      this.world.playAt('huntAnswer', at.x, at.z);
      this.world.ripple(at.x, at.z);
    }
    this.left = left;

    const lit = seconds - this.boltAt;
    if (this.bolt) {
      this.bolt.visible = lit >= 0 && lit < BOLT && Math.floor(lit * 18) % 3 !== 2;
      this.bolt.position.set(at.x + TIP.x, TIP.y, at.z + TIP.z);
    }
    this.shine.value = lit < 1.2 ? 1.6 : 0.8 + share * 0.8;
    this.glow.value = lit < BOLT ? 1 : Math.max(0.6 * share, 0.9 - lit * 0.7, 0) * comes;
    this.ground?.position.set(at.x, ON_WATER, at.z);
    this.under?.position.set(at.x, ON_WATER - 0.02, at.z);
    this.dark.value = 0.6 * comes * (1 - goes);
    if (isHumming && Math.random() < delta * (2 + share * 10)) {
      this.sparks(SPARKS, at.x + TIP.x, TIP.y, at.z + TIP.z, 1);
    }
  }

  protected override turned({ mood, at }: Sighted, before: string): void {
    const { playAt, shake } = this.world;
    if (mood === 'hums') playAt('huntHum', at.x, at.z);
    else if (mood === 'pulls' && before === 'hums') {
      this.boltAt = this.seconds.value;
      playAt('huntStrike', at.x, at.z);
      playAt('huntDeep', at.x, at.z);
      shake(2, 0.35);
      this.splashes(at, 3.4, 9);
      this.sparks(SPARKS, at.x + TIP.x, TIP.y, at.z + TIP.z, 14);
    } else if (mood === 'lands') playAt('huntWon', at.x, at.z);
    else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  hook({ at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, 1.6, at.z);
  }
}
