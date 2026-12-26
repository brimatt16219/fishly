import * as THREE from 'three/webgpu';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, shade } from './glow';

/** How deep it lies in the water, and where its neck joins it. */
const DEPTH = -0.5;
const NECK = { y: 0.5, z: 3.6 };
const LENGTHS = 5;
/** From one joint of its neck to the next. */
const EACH = 1.05;
/** How far to its side the boat with the lamp waits, and how far ahead of its middle. */
const BOAT = { across: 5.4, ahead: 5.2 };
const GOLD = rampOf('sparkWhite', 'emberWhite', 'sunGold');

/**
 * The One Outside: a long neck, a mild face, and lights down its sides that nobody was near
 * enough to see. It looks to the side it is to turn to, where there is a line or a lamp.
 */
export class OneOutside extends Beast {
  private readonly whole = new THREE.Group();
  private readonly flippers: THREE.Group[] = [];
  private readonly neck: THREE.Group[] = [];
  private readonly head = new THREE.Group();
  private readonly boat = new THREE.Group();
  private readonly dark = levelOf(0);
  private readonly gold = levelOf(0);
  private under: THREE.Mesh | undefined;
  private lamp: THREE.Mesh | undefined;
  private heading: number | undefined;
  private looks = 0;
  private rows = 0;
  private nextCall = 0;
  private nextStroke = 0;

  constructor(world: BeastWorld) {
    super(world, 0.22);
  }

  protected build(): void {
    this.there.value = 1;
    this.whole.add(this.dressed('outside-body'));
    for (const sign of [-1, 1]) {
      const flipper = this.dressed('outside-flipper');
      flipper.scale.x = sign;
      flipper.position.set(sign * 2, -0.1, 1);
      this.flippers.push(flipper);
      this.whole.add(flipper);
    }
    let from: THREE.Object3D = this.whole;
    for (let i = 0; i < LENGTHS; i++) {
      const joint = this.dressed('outside-neck');
      if (i === 0) joint.position.set(0, NECK.y, NECK.z);
      else joint.position.z = EACH / 0.94;
      joint.scale.setScalar(i === 0 ? 1.12 : 0.94);
      from.add(joint);
      this.neck.push(joint);
      from = joint;
    }
    this.head.add(this.dressed('outside-head'));
    this.head.position.z = EACH;
    from.add(this.head);
    this.boat.add(this.dressed('outside-boat'));
    this.under = this.flat(shade(0x102028, this.dark), 6.4, 13);
    this.lamp = this.pool(0xffd890, 3.4, this.gold);
    this.group.add(this.whole, this.boat);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, taken, hunt, pull } = sees;
    if (hunt.thing.kind !== 'leads') return;
    const isIn = mood === 'lands';
    const goes = mood === 'leaves' ? ease((since - 1) / 4) : 0;
    const sleeps = isIn ? ease((since - 3) / 4) : 0;
    const [there = 0, , hasBoat = 0, wanted = 0] = taken;
    const isLed = there + hasBoat > 0 && mood === 'follows';
    // It turns slowly, and it does not turn round on the spot when its way bends.
    this.heading ??= at.heading;
    const gap = Math.atan2(
      Math.sin(at.heading - this.heading),
      Math.cos(at.heading - this.heading),
    );
    this.heading += gap * Math.min(1, delta * 1.2);
    const come = ease(this.age / 4);
    const { heading } = this;
    this.whole.position.set(
      at.x,
      DEPTH + Math.sin(seconds * 0.7) * 0.12 - (1 - come + goes) * 6,
      at.z,
    );
    this.whole.rotation.set(Math.sin(seconds * 0.7 + 1) * 0.02, heading, this.looks * -0.05, 'YXZ');
    if (this.under) {
      this.under.position.set(at.x, 0.06, at.z);
      this.under.rotation.y = heading;
    }
    this.dark.value = 0.5 * come * (1 - goes);

    // Side 0, the shore, is where x is less as it swims along +z. It looks about when nobody is there.
    const side = wanted === 0 ? -1 : 1;
    const about = mood === 'strays' ? Math.sin(seconds * 0.9) * 0.9 : side * 0.35;
    const eager = ((pull ?? 0.5) - 0.5) * 0.3;
    this.looks = towards(this.looks, isIn || goes > 0 ? 0 : isLed ? side + eager : about, 2, delta);
    const lift = (1 - sleeps) * (isLed ? 0.85 : 1);
    this.neck.forEach((joint, i) => {
      // Up out of the water, then over, and laid down at last.
      const up = (i < 2 ? -0.52 : i === 2 ? -0.1 : 0.34) * lift + (i === 0 ? sleeps * 0.12 : 0);
      const sways = Math.sin(seconds * 0.8 - i * 0.6) * 0.04;
      joint.rotation.set(up + sways, this.looks * 0.17 + sways, 0);
    });
    this.head.rotation.set(0.24 * lift, this.looks * 0.2, Math.sin(seconds * 0.5) * 0.05 * lift);

    this.rows = towards(this.rows, isLed ? 1 : 0.4, 2, delta);
    const stroke = Math.sin(seconds * 1.4) * this.rows;
    this.flippers.forEach((flipper, i) => {
      const sign = i === 0 ? -1 : 1;
      flipper.rotation.set(0, stroke * 0.4 * sign, stroke * -0.16 * sign);
    });
    this.putBoat(sees, side, seconds, delta);
    this.makeWaves(sees, seconds);
  }

  /** The surveyor's boat with its lamp, ahead of it on the side it is wanted. */
  private putBoat(
    { at, taken, mood }: Sighted,
    side: number,
    seconds: number,
    delta: number,
  ): void {
    const isOut = (taken[2] ?? 0) > 0 && mood !== 'lands' && mood !== 'leaves';
    this.gold.value = towards(this.gold.value, isOut ? 0.8 : 0, 3, delta);
    this.boat.visible = this.gold.value > 0.04;
    if (this.lamp) this.lamp.visible = this.boat.visible;
    if (!this.boat.visible) return;
    const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
    // It comes from farther out, and goes back there.
    const across = side * (BOAT.across + (1 - Math.min(1, this.gold.value / 0.8)) * 7);
    const x = at.x + sin * BOAT.ahead + cos * across;
    const z = at.z + cos * BOAT.ahead - sin * across;
    this.boat.position.set(x, 0.1 + Math.sin(seconds * 1.6) * 0.05, z);
    this.boat.rotation.set(0, at.heading, Math.sin(seconds * 1.3) * 0.05);
    this.lamp?.position.set(x, this.lamp.position.y, z);
  }

  private makeWaves({ at, mood }: Sighted, seconds: number): void {
    const { world } = this;
    const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
    if (seconds > this.nextStroke && mood !== 'leaves') {
      this.nextStroke = seconds + 2.2;
      world.ripple(at.x + sin * 3.4, at.z + cos * 3.4);
      world.ripple(at.x - sin * 4.6, at.z - cos * 4.6);
    }
    // Out there it calls, and one hears it before one sees it.
    if (seconds > this.nextCall && (mood === 'strays' || this.nextCall === 0)) {
      this.nextCall = seconds + 9;
      world.playAt('huntCallsOut', at.x, at.z);
    }
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt, shake } = this.world;
    if (mood === 'lands') {
      playAt('huntTwelve', at.x, at.z);
      playAt('huntWon', at.x, at.z);
      shake(2, 0.7);
      this.splashes(at, 4, 10);
      this.sparks(GOLD, at.x, 1.4, at.z, 18);
    } else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  /** At its shoulder, on the side that whoever holds it stands on. */
  hook({ at }: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
    const side = (from.x - at.x) * cos - (from.z - at.z) * sin < 0 ? -1 : 1;
    return out.set(at.x + cos * side * 1.7 + sin * 2, 0.9, at.z - sin * side * 1.7 + cos * 2);
  }
}
