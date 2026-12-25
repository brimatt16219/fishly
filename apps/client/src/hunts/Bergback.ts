import { sideOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { Beast, type BeastWorld, ease, rampOf, type Sighted, towards } from './beast';
import { levelOf, shade } from './glow';

/** Where the ice sits on it, and how deep it lies in the water. */
const ICE = { y: 0.75, z: -0.9 };
const DEPTH = -0.35;
/** Where a line or an anchor holds, out from its middle. */
const HOLDS = { across: 2.5, y: 1.35, z: -0.6 };
/** Seconds after it is landed until one sees what was under it all. */
const SHOWN = 2.2;
const SNOW = rampOf('sparkWhite', 'snow', 'iceSheet');
const JOY = rampOf('sparkWhite', 'blossomLight', 'coralPink');

/** Bergback: something the size of a barge that lay down for a moment, one winter, and it snowed. */
export class Bergback extends Beast {
  private readonly whole = new THREE.Group();
  private readonly berg = new THREE.Group();
  private readonly flippers: THREE.Group[] = [];
  /** An anchor for its left and its right, and how firmly each has bitten, 0 to 1. */
  private readonly anchors: THREE.Group[] = [];
  private readonly bites = [0, 0];
  private pink: THREE.Group | undefined;
  private readonly dark = levelOf(0);
  private under: THREE.Mesh | undefined;
  private lean = 0;
  private nextStroke = 0;

  constructor(world: BeastWorld) {
    super(world, 0.18);
  }

  protected build(): void {
    this.there.value = 1;
    this.berg.add(this.dressed('berg-ice'));
    this.whole.add(this.dressed('berg-body'), this.berg);
    for (const sign of [-1, 1]) {
      const flipper = this.dressed('berg-flipper');
      flipper.scale.x = sign;
      flipper.position.set(sign * 2.1, 0, 1.5);
      const anchor = new THREE.Group();
      const hooks = this.dressed('berg-anchor');
      hooks.rotation.z = -sign * 0.7;
      // Its rope goes back over the ice to whoever threw it.
      const rope = this.dressed('berg-rope');
      rope.position.set(sign * 0.55, 0.65, 0);
      rope.scale.x = -sign;
      anchor.add(hooks, rope);
      anchor.position.set(sign * HOLDS.across, HOLDS.y, HOLDS.z);
      this.flippers.push(flipper);
      this.anchors.push(anchor);
      this.whole.add(flipper, anchor);
    }
    this.pink = this.dressed('berg-pink');
    this.pink.visible = false;
    this.under = this.flat(shade(0x0a2440, this.dark), 9, 14);
    this.group.add(this.whole, this.pink);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { mood, since, at, taken, hunt, count, pull } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'sides') return;
    const isLanded = mood === 'lands';
    const slides = isLanded ? ease((since - 0.6) / 1.8) : 0;
    const from = isLanded ? 2.4 : 1;
    const goes = isLanded || mood === 'leaves' ? ease((since - from) / 3) : 0;
    const [left = 0, right = 0, heldLeft = 0, heldRight = 0] = taken;
    const isHeld = left + right > 0 && left + heldLeft >= count && right + heldRight >= count;
    // Held from one side only, it leans over from there and goes round.
    const leans = isHeld ? ((pull ?? 0.5) - 0.5) * 0.15 : Math.sign(left - right) * 0.14;
    this.lean = towards(this.lean, leans, 3, delta);
    const rolled = mood === 'rolls' ? Math.min(1, since / thing.rolls) : 0;
    let roll = Math.sin(seconds * 1.1) * 0.03 + this.lean + ease(rolled) * Math.PI * 2;
    if (mood === 'sways') roll += Math.sin(since * 3.2) * 0.1 * Math.min(3, since);
    const sunk = Math.sin(rolled * Math.PI) * 1.1 + (1 - ease(this.age / 3) + goes) * 6;
    this.whole.position.set(at.x, DEPTH + Math.sin(seconds * 0.9) * 0.1 - sunk, at.z);
    this.whole.rotation.set(Math.sin(seconds * 0.9 + 1) * 0.03, at.heading, roll, 'YXZ');
    this.berg.position.set(slides * 4.5, ICE.y - slides * 4, ICE.z);
    this.berg.rotation.z = -slides * 1.1;
    this.dark.value = 0.55 * (1 - goes);
    if (this.under) {
      this.under.position.set(at.x, 0.06, at.z);
      this.under.rotation.y = at.heading;
    }

    const stroke = Math.sin(seconds * 1.8);
    this.flippers.forEach((flipper, i) => {
      const sign = i === 0 ? -1 : 1;
      flipper.rotation.set(0, stroke * 0.45 * sign, stroke * -0.12 * sign);
    });
    this.anchors.forEach((anchor, i) => {
      const isOn = (i === 0 ? heldLeft : heldRight) > 0 && !isLanded;
      const bites = towards(this.bites[i] ?? 0, isOn ? 1 : 0, isOn ? 7 : 12, delta);
      this.bites[i] = bites;
      anchor.visible = bites > 0.1;
      anchor.position.y = HOLDS.y + (1 - bites) * 2.5;
    });
    if (seconds > this.nextStroke && mood !== 'leaves' && !isLanded) {
      this.nextStroke = seconds + 1.75;
      const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
      this.world.splash(at.x + sin * 4.6, at.z + cos * 4.6, 6, 1);
      this.world.ripple(at.x - sin * 4, at.z - cos * 4);
    }
    this.gladden(isLanded ? since - SHOWN : -1, at);
  }

  /** Up out of where all that was, and round in a ring for joy. */
  private gladden(glad: number, at: { x: number; z: number }): void {
    const { pink } = this;
    if (!pink) return;
    pink.visible = glad > 0;
    if (glad <= 0) return;
    const round = glad * 2.4;
    const hop = Math.abs(Math.sin(glad * 3.4)) * 1.1 * ease(glad);
    pink.position.set(at.x + Math.sin(round) * 1.8, 0.15 + hop, at.z + Math.cos(round) * 1.8);
    pink.rotation.set(-Math.cos(glad * 6.8) * 0.4, round + Math.PI / 2, 0, 'YXZ');
  }

  protected override turned({ mood, at }: Sighted): void {
    const { playAt, shake } = this.world;
    if (mood === 'sways') playAt('huntCreak', at.x, at.z);
    else if (mood === 'rolls') {
      playAt('huntRoll', at.x, at.z);
      shake(3, 0.8);
      for (const out of [2.5, 4]) this.splashes(at, out, 9);
    } else if (mood === 'lands') {
      playAt('huntRoll', at.x, at.z);
      playAt('huntWon', at.x, at.z);
      shake(4, 1);
      this.splashes(at, 4, 12);
      this.sparks(SNOW, at.x, 2, at.z, 14);
      this.sparks(JOY, at.x, 1, at.z, 10);
    } else if (mood === 'leaves') playAt('huntDives', at.x, at.z);
  }

  /** On the side that whoever holds it stands on. */
  hook({ at }: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const across = (sideOf(at, from.x, from.z) === 0 ? -1 : 1) * HOLDS.across;
    const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
    return out.set(at.x + cos * across, HOLDS.y, at.z - sin * across);
  }
}
