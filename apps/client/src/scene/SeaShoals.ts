import * as THREE from 'three/webgpu';
import { type FishShadow, Shoal } from '../fish/shoal';
import type { ModelLibrary } from '../models/ModelLibrary';
import { createRandom } from '../util/random';
import { SEEN_FAR } from '../view/seen';

/**
 * The shoals of the open sea as they are seen: gulls circling and now and
 * then diving, splashes, and dark shapes under the water. The room says where
 * each is and moves it; this only draws, and only those near the player.
 */

/** How many gulls circle each shoal. */
const GULLS = 6;
/** Farther from the player than this a shoal is not drawn: well out of view. */
const DRAWN_WITHIN = 75;
/** Its fish are drawn, and it is heard, within this. */
const NEAR = SEEN_FAR - 7;
/** The fish shapes under each: no more than the water draws at once. */
const SHAPES = 13;
/** How quickly a shoal glides to where the room says: the share closed in a second. */
const GLIDE = 0.6;
/** Farther than this from where it is drawn, it is put there at once. */
const JUMP = 12;
/** Seconds a gull's dive takes, there and back. */
const DIVE_SECONDS = 1.8;
/** A gull's shoulders, either side of its middle and above it. */
const SHOULDER = { out: 0.08, up: 0.06 };

export interface SeaShoalsOptions {
  models: ModelLibrary;
  ripple: (x: number, z: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  sound: (name: 'plunk' | 'gull', x: number, z: number) => void;
}

interface Gull {
  root: THREE.Object3D;
  right: THREE.Object3D;
  left: THREE.Object3D;
  /** How far round, how wide and how high it circles, and how fast, in radians a second. */
  start: number;
  wide: number;
  high: number;
  rate: number;
  flap: number;
}

interface Flock {
  id: string;
  /** Where it is drawn, and where the room has it. */
  at: { x: number; z: number };
  to: { x: number; z: number };
  radius: number;
  group: THREE.Group;
  gulls: Gull[];
  swimming: Shoal;
  fish: FishShadow[];
  /** The gull that is diving and when it began. */
  dive: { gull: number; since: number; wet: boolean } | undefined;
  nextDive: number;
  nextSplash: number;
}

export class SeaShoals {
  readonly group = new THREE.Group();
  private readonly flocks = new Map<string, Flock>();
  private readonly random = createRandom(77);

  constructor(private readonly options: SeaShoalsOptions) {
    this.group.name = 'sea shoals';
  }

  /** The room has a shoal here. */
  apply(id: string, { x, z, radius }: { x: number; z: number; radius: number }): void {
    const known = this.flocks.get(id);
    if (known) {
      known.to = { x, z };
      return;
    }
    const seed = Number.parseInt(id, 10) || 1;
    const group = new THREE.Group();
    group.visible = false;
    this.group.add(group);
    const swimming = new Shoal({
      seed,
      count: SHAPES,
      fishLength: 0.8,
      homeX: 0,
      homeZ: 0,
      roam: radius * 0.45,
      spread: radius * 0.6,
      speed: 1.1,
    });
    this.flocks.set(id, {
      id,
      at: { x, z },
      to: { x, z },
      radius,
      group,
      gulls: Array.from({ length: GULLS }, () => this.gull(group, radius)),
      swimming,
      fish: swimming.fish.map((one) => ({ ...one })),
      dive: undefined,
      nextDive: 0,
      nextSplash: 0,
    });
  }

  remove(id: string): void {
    this.flocks.get(id)?.group.removeFromParent();
    this.flocks.delete(id);
  }

  clear(): void {
    for (const id of [...this.flocks.keys()]) this.remove(id);
  }

  /** The nearest shoal within so many metres of a spot, and how far its edge is. */
  nearest(x: number, z: number, most: number): { x: number; z: number; away: number } | undefined {
    let best: { x: number; z: number; away: number } | undefined;
    for (const { at, radius } of this.flocks.values()) {
      const away = Math.max(0, Math.hypot(at.x - x, at.z - z) - radius);
      if (away <= most && away < (best?.away ?? Number.POSITIVE_INFINITY)) best = { ...at, away };
    }
    return best;
  }

  /** The shoal a spot lies in, by its id in the room. */
  idAt(x: number, z: number): string | undefined {
    for (const { id, to, radius } of this.flocks.values()) {
      if (Math.hypot(to.x - x, to.z - z) <= radius) return id;
    }
    return undefined;
  }

  /** The fish of a shoal near a spot, for the water to draw, or none. */
  shadows(x: number, z: number): readonly FishShadow[] {
    for (const { at, fish } of this.flocks.values()) {
      if (Math.hypot(at.x - x, at.z - z) <= NEAR) return fish;
    }
    return [];
  }

  update(delta: number, seconds: number, x: number, z: number): void {
    for (const flock of this.flocks.values()) {
      const { at, to } = flock;
      const off = Math.hypot(to.x - at.x, to.z - at.z);
      const share = off > JUMP ? 1 : Math.min(1, delta * GLIDE);
      at.x += (to.x - at.x) * share;
      at.z += (to.z - at.z) * share;
      const away = Math.hypot(at.x - x, at.z - z);
      flock.group.visible = away <= DRAWN_WITHIN;
      if (!flock.group.visible) continue;
      flock.group.position.set(at.x, 0, at.z);
      this.fly(flock, seconds, away <= NEAR);
      if (away > NEAR) continue;
      flock.swimming.update(seconds);
      flock.swimming.fish.forEach((one, index) => {
        const shown = flock.fish[index];
        if (!shown) return;
        shown.x = one.x + at.x;
        shown.z = one.z + at.z;
        shown.heading = one.heading;
      });
      if (seconds < flock.nextSplash) continue;
      flock.nextSplash = seconds + 0.25 + this.random() * 0.6;
      // A fish of the shoal breaks the surface.
      const jumper = flock.fish[Math.floor(this.random() * flock.fish.length)];
      if (!jumper) continue;
      this.options.splash(jumper.x, jumper.z, 4, 0.8);
      this.options.ripple(jumper.x, jumper.z);
      if (this.random() < 0.3) this.options.sound('plunk', jumper.x, jumper.z);
    }
  }

  private gull(group: THREE.Group, radius: number): Gull {
    const { models } = this.options;
    const root = new THREE.Group();
    root.add(models.spawn('flying-gull'));
    const right = models.spawn('flying-gull-wing-right');
    const left = models.spawn('flying-gull-wing-left');
    right.position.set(SHOULDER.out, SHOULDER.up, 0);
    left.position.set(-SHOULDER.out, SHOULDER.up, 0);
    root.add(right, left);
    group.add(root);
    const round = this.random() < 0.7 ? 1 : -1;
    return {
      root,
      right,
      left,
      start: this.random() * Math.PI * 2,
      wide: radius * (0.25 + this.random() * 0.55),
      high: 2.6 + this.random() * 2.6,
      rate: (round * (2.6 + this.random())) / (radius * 0.55),
      flap: this.random() * 10,
    };
  }

  private fly(flock: Flock, seconds: number, near: boolean): void {
    if (seconds >= flock.nextDive) {
      const first = flock.nextDive === 0;
      flock.nextDive = seconds + 2.5 + this.random() * 4;
      if (!first) {
        const gull = Math.floor(this.random() * flock.gulls.length);
        flock.dive = { gull, since: seconds, wet: false };
        const { x, z } = flock.at;
        if (near && this.random() < 0.6) this.options.sound('gull', x, z);
      }
    }
    const { dive } = flock;
    const down = dive ? (seconds - dive.since) / DIVE_SECONDS : 0;
    flock.gulls.forEach((gull, index) => {
      const turn = gull.start + seconds * gull.rate;
      const x = Math.sin(turn) * gull.wide;
      const z = Math.cos(turn) * gull.wide;
      const diving = dive?.gull === index && down < 1;
      // Down to the water and up again, nose first.
      const stoop = diving ? Math.sin(down * Math.PI) ** 2 : 0;
      const high = gull.high + Math.sin(seconds * 0.7 + gull.flap) * 0.3;
      gull.root.position.set(x, high + (0.15 - high) * stoop, z);
      const way = turn + (gull.rate > 0 ? Math.PI / 2 : -Math.PI / 2);
      const pitch = diving ? Math.cos(down * Math.PI) * 0.8 : 0;
      gull.root.rotation.set(pitch, way, gull.rate > 0 ? 0.25 : -0.25, 'YXZ');
      // Gulls beat their wings for a moment, then glide.
      const beating = Math.sin(seconds * 0.8 + gull.flap) > -0.1 && !diving;
      const lift = beating ? Math.sin(seconds * 11 + gull.flap) * 0.6 : diving ? 0.9 : 0.12;
      gull.right.rotation.z = lift;
      gull.left.rotation.z = -lift;
      if (!dive || !diving || dive.wet || down < 0.5) return;
      dive.wet = true;
      if (!near) return;
      this.options.splash(flock.at.x + x, flock.at.z + z, 6, 1);
      this.options.ripple(flock.at.x + x, flock.at.z + z);
      this.options.sound('plunk', flock.at.x + x, flock.at.z + z);
    });
    if (down >= 1) flock.dive = undefined;
  }
}
