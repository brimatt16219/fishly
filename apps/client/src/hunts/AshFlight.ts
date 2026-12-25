import { rayLands, raySpot } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, rampOf, type Sighted } from './beast';
import { type Level, levelOf, lightMaterial, ON_WATER, poolOfLight } from './glow';

/** How high over the water one lies, and how far it swings out on its way down, in metres. */
const LIES = 0.24;
const SWINGS = 3.4;
/** Seconds before the end in which the player's own flickers. */
const LAST = 6;
const EMBERS = rampOf('sparkWhite', 'emberGold', 'mothCinder', 'ashDark');

interface Ray {
  whole: THREE.Group;
  pool: THREE.Mesh;
  isDown: boolean;
}

/**
 * The Ash Flight: a long breath out of the giant's nose, in some dozens of glowing rays that
 * glide down over the shore and lie on the water. The one on the player's own hook goes out
 * as they pull at it, and is stone in the end.
 */
export class AshFlight extends Beast {
  private readonly rays: Ray[] = [];
  private readonly round = levelOf(0);
  private readonly ownShine: Level = levelOf(1);
  private readonly ownRound: Level = levelOf(0);
  private readonly ownLit = lightMaterial(this.there, this.ownShine, this.seconds);
  private readonly rounds = poolOfLight(PALETTE.emberGold, 1.9, this.round, 0.6);
  private warm: THREE.Group | undefined;
  private stone: THREE.Group | undefined;
  private ownPool: THREE.Mesh | undefined;
  private wasStone = false;
  private nextEmber = 0;

  constructor(world: BeastWorld) {
    super(world, 0.25);
  }

  protected build(): void {
    this.there.value = 1;
    this.warm = this.dressed('ash-ray', 0);
    for (const part of this.warm.children) {
      if (part instanceof THREE.Mesh && part.material === this.lit) part.material = this.ownLit;
    }
    this.stone = this.dressed('ash-ray', 1);
    this.ownPool = this.pool(PALETTE.emberGold, 2.4, this.ownRound);
    this.group.add(this.warm, this.stone);
  }

  private ray(i: number): Ray {
    const old = this.rays[i];
    if (old) return old;
    const whole = this.dressed('ash-ray', 0);
    whole.scale.setScalar(0.85 + ((i * 7) % 5) * 0.07);
    const pool = new THREE.Mesh(this.rounds.geometry, this.rounds.material);
    pool.renderOrder = 2;
    this.light.add(pool);
    this.group.add(whole);
    const ray = { whole, pool, isDown: false };
    this.rays.push(ray);
    return ray;
  }

  protected draw(sees: Sighted, seconds: number): void {
    const { hunt, mood, since, count, taken } = sees;
    const { thing } = hunt;
    if (thing.kind !== 'flight') return;
    const isOver = mood === 'lands' || mood === 'leaves';
    const flown = mood === 'falls' ? since : Number.POSITIVE_INFINITY;
    const goes = isOver ? ease(since / 4) : 0;
    this.round.value = 0.75 * (1 - goes);
    this.shine.value = 1 - goes * 0.8;
    const [fromX, fromY, fromZ] = thing.from;
    for (let i = 0; i < count; i++) {
      const ray = this.ray(i);
      const { whole, pool } = ray;
      const spot = raySpot(thing, i, count);
      const share = 1 - (rayLands(thing, i, count) - flown) / thing.glides;
      whole.visible = share > 0 && !taken.includes(i) && goes < 1;
      pool.visible = whole.visible && share >= 1;
      if (!whole.visible) {
        ray.isDown ||= share >= 1;
        continue;
      }
      const heading = Math.atan2(spot.x - fromX, spot.z - fromZ);
      if (share >= 1) {
        const lift = Math.sin(seconds * 1.6 + i * 2.1) * 0.05;
        whole.position.set(spot.x, LIES + lift - goes * 0.8, spot.z);
        whole.rotation.set(0.04, heading + i, Math.sin(seconds * 1.1 + i) * 0.08, 'YXZ');
        pool.position.set(spot.x, ON_WATER, spot.z);
        if (!ray.isDown) this.comesDown(ray, spot, mood);
        continue;
      }
      // Down in a long glide, that swings out to one side and back.
      const t = share * share * (1.6 - 0.6 * share);
      const swing = Math.sin(share * Math.PI * 2 + i) * SWINGS * (1 - share);
      whole.position.set(
        fromX + (spot.x - fromX) * t + Math.cos(heading) * swing,
        fromY + (LIES - fromY) * ease(share) + Math.sin(share * Math.PI) * 2.5,
        fromZ + (spot.z - fromZ) * t - Math.sin(heading) * swing,
      );
      whole.rotation.set(0.25, heading, Math.cos(share * Math.PI * 2 + i) * 0.5, 'YXZ');
    }
    if (mood === 'falls' && seconds > this.nextEmber) {
      this.nextEmber = seconds + 0.12;
      const whole = this.rays[Math.floor(Math.random() * this.rays.length)]?.whole;
      if (whole?.visible) {
        const { x, y, z } = whole.position;
        this.sparks(EMBERS, x, y, z, 1);
      }
    }
    this.own(sees, thing.cools, seconds);
  }

  /** One lies on the water: a hiss, and a ring. */
  private comesDown(ray: Ray, { x, z }: { x: number; z: number }, mood: string): void {
    ray.isDown = true;
    if (mood !== 'falls') return;
    this.world.ripple(x, z);
    this.world.playAt('huntSizzle', x, z);
  }

  /** The one on the player's own hook: how much warmth it has left can be seen. */
  private own({ hooked, fought = 0, player }: Sighted, cools: number, seconds: number): void {
    const { warm, stone, ownPool } = this;
    if (!warm || !stone || !ownPool) return;
    const left = 1 - Math.min(1, fought / cools);
    const isStone = left <= 0;
    warm.visible = hooked !== undefined && !isStone;
    stone.visible = hooked !== undefined && isStone;
    ownPool.visible = warm.visible;
    if (!hooked) {
      this.wasStone = false;
      return;
    }
    const facing = player ? Math.atan2(player.x - hooked.x, player.z - hooked.z) : 0;
    // Breath flaps, and stone hangs on the line.
    const flaps = isStone ? 0 : Math.sin(seconds * 9) * 0.25;
    const one = isStone ? stone : warm;
    one.position.set(hooked.x, LIES - (isStone ? 0.12 : 0), hooked.z);
    one.rotation.set(isStone ? -0.25 : 0, facing + Math.sin(seconds * 2) * 0.3, flaps, 'YXZ');
    const isLast = left * cools < LAST;
    const flicker = isLast && Math.floor(seconds * 6) % 2 === 0 ? 0.45 : 1;
    this.ownShine.value = (0.15 + left) * flicker;
    this.ownRound.value = left * flicker;
    ownPool.position.set(hooked.x, ON_WATER, hooked.z);
    if (isStone && !this.wasStone) {
      this.world.playAt('huntQuench', hooked.x, hooked.z);
      this.world.splash(hooked.x, hooked.z, 8, 1.2);
    }
    this.wasStone = isStone;
  }

  protected override turned({ mood, hunt }: Sighted): void {
    if (mood !== 'falls') return;
    this.sigh(hunt.thing);
  }

  private sigh(thing: Sighted['hunt']['thing']): void {
    if (thing.kind !== 'flight') return;
    const [x, , z] = thing.from;
    this.world.playAt('huntSigh', x, z);
    this.world.shake(2, 0.8);
  }

  hook({ hunt }: Sighted, from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const { thing } = hunt;
    out.copy(from);
    if (thing.kind !== 'flight') return out;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < thing.least; i++) {
      const { x, z } = raySpot(thing, i, thing.least);
      const far = Math.hypot(x - from.x, z - from.z);
      if (far >= least) continue;
      least = far;
      out.set(x, LIES, z);
    }
    return out;
  }

  override dispose(): void {
    super.dispose();
    this.ownLit.dispose();
    this.rounds.material.dispose();
  }
}
