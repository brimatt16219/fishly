import * as THREE from 'three/webgpu';
import { levelOf, poolOfLight, Rings, shaft } from '../hunts/glow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';

export const BELL_PACK = 'clamorne';

/** How high the mouth of its bell is over its feet: as it walks, and as it sits under it. */
const WALKS = 1.5;
const SITS = 0.04;
/** Hips of the right side: how far out, and along; and which way each leg stands. */
const HIPS = [
  { x: 1.7, z: 1.3, turn: -0.5 },
  { x: 1.85, z: -0.3, turn: 0 },
  { x: 1.6, z: -1.8, turn: 0.5 },
] as const;
/** Metres of way to one swing of a leg. */
const STRIDE = 1.5;
/** How the bell swings once it has struck: how far, how quickly, and seconds until it hangs still. */
const SWING = { far: 0.17, rate: 7.5, lasts: 2.6 };
/** How high the new bell hangs over the floor: out of reach, and held low. */
const HANGS = { high: 3.6, low: 1.7 };
const LINKS = 3;

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export interface BellSight {
  x: number;
  y: number;
  z: number;
  /** It sits under its bell with everything drawn in. */
  isTucked: boolean;
  /** It wears the old bell, the new one, or nothing. */
  wears: 'old' | 'new' | 'none';
  /** It takes fright: the bell trembles, 0 to 1. */
  trembles: number;
  /** Its eyes are shut: it has just been struck at, or it thinks nobody sees it. */
  isShut: boolean;
  /** Whom it looks at, while it stands. */
  sees: { x: number; z: number };
  calm: boolean;
}

/** The old bell where it fell, and the new one on its chain. */
export interface BellThings {
  old?: { x: number; y: number; z: number };
  hung?: { x: number; y: number; z: number; isLow: boolean };
}

/** Clamorne: a hermit crab under a bell as high as a house, on its six legs, with its light and its sound. */
export class Bell {
  readonly group = new THREE.Group();
  /** What lies flat on the floor, for the pipeline to leave out of the water's mirror. */
  readonly light = new THREE.Group();
  /** How high over the ground a line takes hold of it. */
  height = 2.2;
  private readonly whole = new THREE.Group();
  private readonly tilts = new THREE.Group();
  private readonly crab = new THREE.Group();
  private readonly legs: { leg: THREE.Group; side: number; row: number }[] = [];
  private readonly claws: { claw: THREE.Group; side: number }[] = [];
  private readonly eyes: { open: THREE.Group; shut: THREE.Group; stalk: THREE.Group }[] = [];
  private head = new THREE.Group();
  private bare = new THREE.Group();
  private old = new THREE.Group();
  private fresh = new THREE.Group();
  private readonly fallen = new THREE.Group();
  private readonly hung = new THREE.Group();
  private readonly halo = levelOf(0);
  private readonly shines = levelOf(0);
  private readonly seconds = levelOf(0);
  private readonly waves = new Rings(PALETTE.choirGoldPale, {
    every: 0.62,
    speed: 6,
    reach: 10,
    thick: 0.16,
  });
  private isBuilt = false;
  private struckAt = Number.NEGATIVE_INFINITY;
  private tucked = 0;
  private gone = 0;
  private facing = 0;
  private hangs = HANGS.high + 6;
  private readonly before = new THREE.Vector3(Number.NaN, 0, 0);
  /** How fast it goes, smoothed. */
  private pace = 0;

  constructor(private readonly models: ModelLibrary) {
    this.group.name = 'clamorne';
    const { geometry, material } = poolOfLight(PALETTE.lampYellow, 7, this.halo);
    const pool = new THREE.Mesh(geometry, material);
    pool.renderOrder = 1;
    const beam = shaft(
      PALETTE.choirGoldPale,
      { low: 3.4, high: 2.2, tall: 11 },
      this.shines,
      this.seconds,
    );
    this.light.add(pool, this.waves.mesh);
    this.tilts.add(this.old, this.fresh);
    this.whole.add(this.crab, this.tilts, beam);
    this.group.add(this.whole, this.fallen, this.hung);
    this.hide();
  }

  hide(): void {
    for (const one of [this.whole, this.fallen, this.hung, this.light]) one.visible = false;
    this.before.x = Number.NaN;
  }

  ready(): boolean {
    if (this.isBuilt) return true;
    const { models } = this;
    models.fetch(BELL_PACK);
    if (!models.holds(BELL_PACK)) return false;
    this.isBuilt = true;
    this.old.add(models.spawn('clamorne-bell', 0));
    this.fresh.add(models.spawn('clamorne-bell', 1));
    this.fallen.add(models.spawn('clamorne-bell', 0));
    this.hung.add(models.spawn('clamorne-bell', 1));
    for (let i = 0; i < LINKS; i++) {
      const chain = models.spawn('clamorne-chain');
      chain.position.y = 6 + i * 2;
      this.hung.add(chain);
    }
    this.head = models.spawn('clamorne-head');
    this.head.scale.setScalar(1.15);
    this.bare = models.spawn('clamorne-body');
    this.crab.add(this.head, this.bare);
    for (const side of [1, -1]) {
      HIPS.forEach(({ x, z }, row) => {
        const leg = models.spawn('clamorne-leg');
        leg.position.set(x * side, 0, z);
        leg.scale.x = side;
        this.crab.add(leg);
        this.legs.push({ leg, side, row });
      });
      const claw = models.spawn('clamorne-claw', side === 1 ? 0 : 1);
      claw.scale.x = side;
      this.crab.add(claw);
      this.claws.push({ claw, side });
      const stalk = new THREE.Group();
      const [open, shut] = [models.spawn('clamorne-eye', 0), models.spawn('clamorne-eye', 1)];
      stalk.add(open, shut);
      stalk.position.set(0.55 * side, 0.75, 0.55);
      stalk.scale.x = side;
      this.head.add(stalk);
      this.eyes.push({ open, shut, stalk });
    }
    return true;
  }

  /** The bell has struck. */
  strikes(now: number): void {
    this.struckAt = now;
    this.waves.since.value = 0;
  }

  /** Where the rim of what it wears is, on one side of it: ropes are fast there. */
  rim(out: THREE.Vector3, x: number, z: number): THREE.Vector3 {
    const far = Math.hypot(x, z) || 1;
    return out.set(
      this.whole.position.x + (x / far) * 2.9,
      this.whole.position.y + this.tilts.position.y + 0.25,
      this.whole.position.z + (z / far) * 2.9,
    );
  }

  update(sight: BellSight | undefined, things: BellThings, now: number, delta: number): void {
    if (!sight || !this.ready()) {
      this.hide();
      return;
    }
    this.seconds.value = now;
    this.whole.visible = true;
    this.light.visible = true;
    this.stand(sight, now, delta);
    this.wear(sight, now, delta);
    this.lay(things, now, delta);
  }

  /** Its place, its way, and how its legs go. */
  private stand({ x, y, z, isTucked, sees, isShut }: BellSight, now: number, delta: number): void {
    const { whole, before } = this;
    const [dx, dz] = Number.isNaN(before.x) ? [0, 0] : [x - before.x, z - before.z];
    const way = Math.hypot(dx, dz);
    before.set(x, y, z);
    this.gone += Math.min(way, 1);
    const pace = delta > 0 ? Math.min(12, way / delta) : 0;
    this.pace += (pace - this.pace) * Math.min(1, delta * 6);
    // Crabs go sideways, but it likes to see whom it is afraid of.
    const to = Math.atan2(sees.x - x, sees.z - z);
    const off = Math.atan2(Math.sin(to - this.facing), Math.cos(to - this.facing));
    this.facing += off * Math.min(1, delta * (isTucked ? 0.4 : 2.2));
    whole.position.set(x, y, z);
    whole.rotation.y = this.facing;

    this.tucked += ((isTucked ? 1 : 0) - this.tucked) * Math.min(1, delta * 7);
    const tuck = ease(this.tucked);
    this.crab.visible = tuck < 0.97;
    const moves = Math.min(1, this.pace / 1.2);
    const swing = (this.gone / STRIDE) * Math.PI;
    const breath = Math.sin(now * 1.7) * 0.04;
    const up = WALKS + breath;
    for (const { leg, side, row } of this.legs) {
      const step = swing + row * 2.1 + (side > 0 ? 0 : Math.PI);
      leg.position.y = up * (1 - tuck * 0.6);
      leg.rotation.y = (HIPS[row]?.turn ?? 0) * side + Math.cos(step) * 0.28 * moves * side;
      leg.rotation.z = Math.max(0, Math.sin(step)) * 0.34 * moves * side;
      leg.scale.setScalar(1 - tuck * 0.75);
      leg.scale.x *= side;
    }
    this.head.position.set(0, up - 0.45 - tuck * 0.5, 2.2 - tuck * 2.4);
    this.head.rotation.x = Math.sin(now * 0.9) * 0.05;
    this.eyes.forEach(({ open, shut, stalk }, i) => {
      const blinks = (now + i * 0.03) % 4.3 < 0.14;
      open.visible = !isShut && !blinks;
      shut.visible = !open.visible;
      stalk.rotation.z = Math.sin(now * 1.3 + i * 2) * 0.12;
      stalk.rotation.x = Math.sin(now * 1.1 + i) * 0.09;
    });
    this.claws.forEach(({ claw, side }) => {
      claw.position.set(1.5 * side, up - 0.35 - tuck * 0.4, 1.9 - tuck * 2);
      claw.rotation.y = side * (0.1 + Math.sin(now * 1.2 + side) * 0.12);
      claw.rotation.x = -0.12 + Math.sin(now * 1.6 + side * 2) * 0.1;
    });
    this.height = 2.4 - tuck;
  }

  /** What it wears, how that swings and trembles, and the light and the sound round it. */
  private wear({ wears, trembles, calm }: BellSight, now: number, delta: number): void {
    const tuck = ease(this.tucked);
    this.old.visible = wears === 'old';
    this.fresh.visible = wears === 'new';
    this.bare.visible = wears === 'none';
    this.bare.position.y = 0.35 + Math.sin(now * 3.1) * 0.05;
    this.tilts.position.y = WALKS + (SITS - WALKS) * tuck;
    const since = now - this.struckAt;
    const rings = since >= 0 && since < SWING.lasts ? (1 - since / SWING.lasts) ** 2 : 0;
    const shivers = calm ? 0 : trembles * 0.022;
    const walks = Math.min(1, this.pace / 2) * 0.035;
    this.tilts.rotation.z =
      Math.sin(since * SWING.rate) * SWING.far * rings +
      Math.sin(now * 47) * shivers +
      Math.sin((this.gone / STRIDE) * Math.PI) * walks;
    this.tilts.rotation.x = Math.sin(now * 53 + 1) * shivers;

    const isBell = wears !== 'none';
    const glow = isBell ? 0.3 + 0.5 * rings + 0.35 * trembles + (wears === 'new' ? 0.25 : 0) : 0.1;
    this.halo.value += (glow - this.halo.value) * Math.min(1, delta * 6);
    const shines = wears === 'new' ? 0.8 : 0;
    this.shines.value += (shines - this.shines.value) * Math.min(1, delta * 1.5);
    this.waves.since.value += delta;
    this.waves.level.value = isBell ? Math.max(rings, wears === 'new' ? 0.35 : 0) : 0;
    const { x, y, z } = this.whole.position;
    this.light.position.set(x, y + 0.08, z);
  }

  private lay({ old, hung }: BellThings, now: number, delta: number): void {
    this.fallen.visible = old !== undefined;
    if (old) {
      const since = now - this.struckAt;
      const rings = since >= 0 && since < SWING.lasts ? (1 - since / SWING.lasts) ** 2 : 0;
      this.fallen.position.set(old.x + 2.2, old.y + 2.35, old.z);
      this.fallen.rotation.set(0, 0.5, 1.32 + Math.sin(since * SWING.rate) * 0.08 * rings);
      if (rings > 0) {
        this.light.position.set(old.x, old.y + 0.08, old.z);
        this.waves.level.value = rings;
      }
    }
    this.hung.visible = hung !== undefined;
    if (!hung) {
      this.hangs = HANGS.high + 6;
      return;
    }
    const to = hung.isLow ? HANGS.low : HANGS.high;
    this.hangs += (to - this.hangs) * Math.min(1, delta * 2.6);
    this.hung.position.set(hung.x, hung.y + this.hangs, hung.z);
    this.hung.rotation.z = Math.sin(now * 1.1) * 0.03;
  }
}
