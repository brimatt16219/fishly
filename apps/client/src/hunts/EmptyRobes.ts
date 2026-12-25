import { wayOf } from '@fishly/shared';
import { abs, length, step, uv } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { type Float, lay, overlay, toneOf } from '../render/light';
import { Beast, type BeastWorld, ease, rampOf, type Sighted } from './beast';
import { type Level, levelOf, poolOfLight } from './glow';

/** The neck of a robe, and the candle between its sleeves. */
const NECK = 1.5;
const CANDLE = { y: 1.24, z: 0.72 };
/** How high they float over the aisle, and how much higher at a stroke of the drum. */
const FLOATS = 0.1;
const HOPS = 0.16;
/** The ring that closes round the player's feet with the drum: how wide it begins, and ends. */
const RING = { wide: 2.6, tight: 0.7 };
const GOLD = rampOf('sparkWhite', 'choirGoldPale', 'choirGold');

interface Robe {
  whole: THREE.Group;
  hood: THREE.Group;
  eyes: THREE.Group;
  flame: THREE.Group;
  pool: THREE.Mesh;
  /** How far its hood has come round to the player, 0 to 1. */
  turned: number;
  /** How much of it is there still, 0 to 1. */
  there: number;
}

/** The Empty Robes: a line of them, each with a candle and nobody in it, round the aisle to a drum. */
export class EmptyRobes extends Beast {
  private readonly robes: Robe[] = [];
  private readonly glow = levelOf(0);
  private readonly tight: Level = levelOf(RING.wide);
  private readonly shown: Level = levelOf(0);
  private ring: THREE.Mesh | undefined;
  private strokes = -1;

  constructor(world: BeastWorld) {
    super(world, 0.3);
  }

  protected build(): void {
    this.there.value = 1;
    // In flat steps, as every light: one bright line that closes, and where it closes to.
    const material = overlay();
    const far = length(uv().sub(0.5)).mul(RING.wide * 2 + 0.6) as unknown as Float;
    const line = step(abs(far.sub(this.tight)), 0.09);
    const goal = step(abs(far.sub(RING.tight)), 0.06).mul(0.7);
    lay(
      material,
      toneOf(PALETTE.choirGoldPale),
      line.add(goal).clamp(0, 1).mul(this.shown) as unknown as Float,
      0.6,
    );
    const plane = new THREE.PlaneGeometry(RING.wide * 2 + 0.6, RING.wide * 2 + 0.6);
    plane.rotateX(-Math.PI / 2);
    this.ring = new THREE.Mesh(plane, material);
    this.ring.renderOrder = 3;
    this.light.add(this.ring);
  }

  private robe(i: number): Robe {
    const old = this.robes[i];
    if (old) return old;
    const whole = new THREE.Group();
    const hood = new THREE.Group();
    const eyes = this.dressed('robe-eyes');
    const flame = this.dressed('robe-candle');
    hood.add(this.dressed('robe-hood', i % 3), eyes);
    hood.position.set(0, NECK, 0.02);
    flame.position.set(0, CANDLE.y, CANDLE.z);
    whole.add(this.dressed('robe-body', i % 3), hood, flame);
    const { geometry, material } = poolOfLight(PALETTE.lampYellow, 1.5, this.glow, 0.6);
    const pool = new THREE.Mesh(geometry, material);
    pool.renderOrder = 2;
    this.light.add(pool);
    this.group.add(whole);
    const robe = { whole, hood, eyes, flame, pool, turned: 0, there: 1 };
    this.robes.push(robe);
    this.spots.push(new THREE.Vector3(0, -100, 0));
    return robe;
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, at, count, taken, player, worked = 0 } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'robes') return;
    const isOver = mood === 'lands' || mood === 'leaves';
    const { every } = thing.drum;
    const phase = (since / every) % 1;
    // They rise a little at each stroke, and settle until the next.
    const hop = isOver ? 0 : Math.max(0, 1 - phase * 3) * HOPS;
    const comes = ease(this.age / 2.5) * (isOver ? 1 - ease((since - 1) / 3) : 1);
    this.glow.value = 0.7 * comes;
    this.shine.value = 1 + (1 - phase) * 0.5;
    const floor = hunt.lies ?? 0;
    const way = wayOf(hunt);
    const isKnown = worked >= thing.steps;
    let near = -1;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < count; i++) {
      const spot = way.at(along - i * thing.gap);
      const far = player ? Math.hypot(spot.x - player.x, spot.z - player.z) : least;
      if (!taken.includes(i) && far < least) [near, least] = [i, far];
    }
    for (let i = 0; i < count; i++) {
      const robe = this.robe(i);
      const { whole, hood, eyes, flame, pool } = robe;
      const spot = way.at(along - i * thing.gap);
      const isTaken = taken.includes(i);
      robe.there += ((isTaken ? 0 : 1) - robe.there) * Math.min(1, delta * 2);
      // One that somebody has on their hook lies down in a heap, for there is nothing left to hold it up.
      const stands = Math.max(0.06, robe.there * comes);
      whole.visible = robe.there * comes > 0.08;
      whole.position.set(spot.x, floor + FLOATS + hop * robe.there, spot.z);
      whole.scale.set(1 + (1 - stands) * 0.3, stands, 1 + (1 - stands) * 0.3);
      const sway = Math.sin(seconds * 2.1 + i * 1.3) * 0.05;
      whole.rotation.set(0.05, spot.heading, sway);
      const looks = player && isKnown && i === near && !isOver ? 1 : 0;
      robe.turned += (looks - robe.turned) * Math.min(1, delta * 3);
      const to = player ? Math.atan2(player.x - spot.x, player.z - spot.z) - spot.heading : 0;
      hood.rotation.y = Math.atan2(Math.sin(to), Math.cos(to)) * robe.turned;
      hood.position.y = NECK + robe.turned * 0.12;
      eyes.visible = robe.turned > 0.55;
      flame.position.y = CANDLE.y + Math.sin(seconds * 7 + i) * 0.015;
      pool.visible = whole.visible && robe.there > 0.5;
      pool.position.set(spot.x, floor + 0.07, spot.z);
      // Every third has a light of its own on whoever walks there.
      this.spots[i]?.set(spot.x, i % 3 === 0 && pool.visible ? floor + 1.3 : -100, spot.z);
    }

    const walks = player !== undefined && !isOver && !isKnown && least <= thing.near;
    this.shown.value = walks ? 0.95 : 0;
    this.tight.value = RING.wide + (RING.tight - RING.wide) * phase;
    if (this.ring && player) this.ring.position.set(player.x, player.y + 0.08, player.z);

    const stroke = Math.floor(since / every);
    if (stroke === this.strokes || isOver) return;
    this.strokes = stroke;
    this.world.playAt('huntDrum', at.x, at.z);
    const lead = this.robes[stroke % Math.max(1, count)];
    if (lead?.pool.visible) {
      const { x, z } = lead.pool.position;
      this.sparks(GOLD, x, floor + 1.4, z, 1);
    }
  }

  protected override turned({ mood, at }: Sighted): void {
    if (mood === 'lands' || mood === 'leaves') this.world.playAt('huntPuff', at.x, at.z);
  }

  hook({ at, hunt }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    return out.set(at.x, (hunt.lies ?? 0) + 1.4, at.z);
  }
}
