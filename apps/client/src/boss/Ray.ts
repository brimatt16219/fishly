import type { Pose } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { levelOf, ON_WATER, poolOfLight, shade } from '../hunts/glow';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { boltShape } from '../stormcrown/bolt';
import type { SerpentMood } from './view';

export const RAY_PACK = 'weatherback';

/** Where a wing hangs on its body, and its tip on the wing. */
const WING = { x: 5, y: 0 };
const TIP = { x: 6.2, y: 0 };
/** Lengths of its tail, where the first hangs, and how far apart they are. */
const TAIL = { count: 9, z: -8.8, y: 0.1, apart: 2 };
const TREES = [
  { x: 3.2, y: 1.1, z: -3.6, turn: 1 },
  { x: -3.6, y: 0.9, z: 1.2, turn: 2.6 },
] as const;
const CLOUDS = [
  { x: 1.4, y: 4.6, z: 2.6, size: 1 },
  { x: -3.4, y: 4, z: -1.6, size: 0.85 },
  { x: 2.6, y: 3.8, z: -4.8, size: 0.7 },
] as const;
/** How high it is over the sea: afloat, and once it has taken off. */
const FLOATS = 0.25;
const FLIES = 5.4;
/** Seconds at the end in which it goes up and away, or under. */
const GOES = 9;
/** Teeth of the crown that stand in the water at once, how long, and how they come and go. */
const TEETH = { most: 6, stays: 5, up: 0.25, sinks: 1.4 };
const BOLT_SECONDS = 0.34;
const BOLTS = 5;

/** Drops of its rain, as streaks. */
const DROPS = 110;

const ease = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export interface RayWorld {
  /** Foam behind something that goes through the water. */
  foam: (x: number, z: number) => void;
}

export interface RaySight {
  at: Pose;
  mood: SerpentMood;
  since: number;
  phase: number;
  strength: number;
  /** The mark on the player's own bar, 0 to 1, while they have a line on it. */
  pull: number | undefined;
}

/** The Weatherback: a ray of rock and turf with its own weather, on the way it swims. */
export class Ray {
  readonly group = new THREE.Group();
  /** What lies flat on the sea, for the pipeline to leave out of its mirror. */
  readonly light = new THREE.Group();
  /** How high its back is, for the lines that hold it. */
  height = FLOATS;
  private readonly whole = new THREE.Group();
  private readonly wings: { wing: THREE.Group; tip: THREE.Group; side: number }[] = [];
  private readonly tail: THREE.Group[] = [];
  private readonly clouds: { pale: THREE.Group; dark: THREE.Group }[] = [];
  private readonly trees: { out: THREE.Group; lit: THREE.Group }[] = [];
  private readonly teeth: { model: THREE.Group; at: number }[] = [];
  private readonly bolts: { mesh: THREE.Mesh; at: number }[] = [];
  private readonly dark = levelOf(0);
  private readonly calm = levelOf(0);
  private readonly under: THREE.Mesh;
  private readonly disc: THREE.Mesh;
  private isBuilt = false;
  private wake = 0;
  private readonly drops: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private nextBolt = 0;
  private nextTooth = 0;
  private turnedBy = 0;
  private before = 0;

  constructor(
    private readonly models: ModelLibrary,
    private readonly world: RayWorld,
  ) {
    this.group.name = 'weatherback';
    const plane = new THREE.PlaneGeometry(38, 24);
    plane.rotateX(-Math.PI / 2);
    this.under = new THREE.Mesh(plane, shade(PALETTE.serpentDeep, this.dark));
    this.under.renderOrder = 1;
    // The round of still water that it has about it.
    const { geometry, material } = poolOfLight(PALETTE.basinShallow, 23, this.calm);
    this.disc = new THREE.Mesh(geometry, material);
    this.light.add(this.disc, this.under);
    this.group.add(this.whole);
    const paint = new THREE.MeshBasicNodeMaterial({
      color: PALETTE.sparkWhite,
      side: THREE.DoubleSide,
    });
    const wet = new THREE.MeshBasicNodeMaterial({ color: PALETTE.lampSky });
    this.drops = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 1, 0.07), wet, DROPS);
    this.drops.frustumCulled = false;
    this.drops.visible = false;
    this.group.add(this.drops);
    const shape = boltShape();
    for (let i = 0; i < BOLTS; i++) {
      const mesh = new THREE.Mesh(shape, paint);
      mesh.visible = false;
      this.group.add(mesh);
      this.bolts.push({ mesh, at: -10 });
    }
    this.whole.visible = false;
    this.light.visible = false;
  }

  /** Sends for its models, and puts it together as they are there. */
  ready(): boolean {
    if (this.isBuilt) return true;
    const { models } = this;
    models.fetch(RAY_PACK);
    if (!models.holds(RAY_PACK)) return false;
    this.isBuilt = true;
    this.whole.add(models.spawn('weatherback-body'));
    for (const side of [1, -1]) {
      const wing = new THREE.Group();
      wing.add(models.spawn('weatherback-wing'));
      wing.position.set(WING.x * side, WING.y, 0);
      wing.scale.x = side;
      const tip = new THREE.Group();
      tip.add(models.spawn('weatherback-tip'));
      tip.position.set(TIP.x, TIP.y, 0);
      wing.add(tip);
      this.whole.add(wing);
      this.wings.push({ wing, tip, side });
    }
    let last: THREE.Group = this.whole;
    for (let i = 0; i < TAIL.count; i++) {
      const joint = new THREE.Group();
      joint.add(models.spawn('weatherback-tail', i === TAIL.count - 1 ? 1 : 0));
      if (i === 0) joint.position.set(0, TAIL.y, TAIL.z);
      else {
        joint.position.z = -TAIL.apart;
        joint.scale.setScalar(0.94);
      }
      last.add(joint);
      this.tail.push(joint);
      last = joint;
    }
    for (const { x, y, z, turn } of TREES) {
      const [out, lit] = [models.spawn('weatherback-tree', 0), models.spawn('weatherback-tree', 1)];
      for (const one of [out, lit]) {
        one.position.set(x, y, z);
        one.rotation.y = turn;
        this.whole.add(one);
      }
      this.trees.push({ out, lit });
    }
    for (const { size } of CLOUDS) {
      const pale = models.spawn('weatherback-cloud', 0);
      const dark = models.spawn('weatherback-cloud', 1);
      for (const one of [pale, dark]) {
        one.scale.setScalar(size);
        this.whole.add(one);
      }
      this.clouds.push({ pale, dark });
    }
    for (let i = 0; i < TEETH.most; i++) {
      const model = models.spawn('weatherback-tooth', i % 2);
      model.visible = false;
      this.group.add(model);
      this.teeth.push({ model, at: -10 });
    }
    return true;
  }

  /** A splinter of the crown comes up out of the sea. */
  tooth(x: number, z: number, now: number): void {
    const one = this.teeth[this.nextTooth++ % TEETH.most];
    if (!one) return;
    one.at = now;
    one.model.position.set(x, -8, z);
    one.model.rotation.y = this.nextTooth * 2.4;
  }

  /** Lightning comes down at a spot. */
  bolt(x: number, y: number, z: number, now: number): void {
    const one = this.bolts[this.nextBolt++ % BOLTS];
    if (!one) return;
    one.at = now;
    one.mesh.position.set(x, y, z);
    one.mesh.rotation.y = this.nextBolt * 1.3;
  }

  update(sees: RaySight | undefined, now: number, delta: number): void {
    for (const one of this.bolts) {
      const lit = now - one.at;
      one.mesh.visible = lit >= 0 && lit < BOLT_SECONDS && Math.floor(lit * 18) % 3 !== 2;
    }
    for (const one of this.teeth) {
      const stood = now - one.at;
      const left = TEETH.stays + TEETH.sinks - stood;
      one.model.visible = stood >= 0 && left > 0;
      if (!one.model.visible) continue;
      one.model.position.y = -7 * (1 - Math.min(ease(stood / TEETH.up), ease(left / TEETH.sinks)));
    }
    const isSeen = sees !== undefined && this.ready();
    this.whole.visible = isSeen;
    this.light.visible = isSeen;
    if (!isSeen) this.drops.visible = false;
    if (isSeen) this.draw(sees, now, delta);
  }

  private draw(sees: RaySight, now: number, delta: number): void {
    const { at, mood, since, phase, strength, pull } = sees;
    const isFlying = phase === 2 && mood !== 'sunk';
    const comes = mood === 'entrance' ? ease(since / 5) : 1;
    // Broken, it throws itself about and goes half under, and comes up in its next weather.
    const dives = mood === 'shatter' ? Math.sin(Math.PI * Math.min(1, since / 5)) * 3.4 : 0;
    let wants = isFlying && mood !== 'shatter' ? FLIES : FLOATS;
    if (isFlying && mood === 'line') wants -= (1 - strength) * 1.6;
    if (mood === 'won') wants = FLIES + ease((since - 3) / GOES) * 42;
    if (mood === 'sunk') wants = FLOATS - ease(since / GOES) * 9;
    const drawn = Math.min(1, delta * (mood === 'won' || mood === 'sunk' ? 4 : 1.3));
    this.height += (wants - this.height) * drawn;
    const y = this.height + Math.sin(now * 0.9) * 0.18 - (1 - comes) * 7 - dives;

    const turning = Math.atan2(
      Math.sin(at.facing - this.before),
      Math.cos(at.facing - this.before),
    );
    this.before = at.facing;
    const rate = delta > 0 ? Math.max(-0.3, Math.min(0.3, turning / delta)) : 0;
    this.turnedBy += (rate - this.turnedBy) * Math.min(1, delta * 2);
    const flies = mood === 'won' ? ease((since - 3) / 2) * 0.35 : 0;
    this.whole.position.set(at.x, y, at.z);
    this.whole.rotation.set(
      -flies + Math.sin(now * 0.9 + 1) * 0.02,
      at.facing,
      this.turnedBy * -0.7 + ((pull ?? 0.5) - 0.5) * 0.1,
      'YXZ',
    );

    const isLoose = mood === 'loose' || mood === 'shatter';
    const beats = isFlying || mood === 'won' ? 1.9 : isLoose ? 2.6 : 1.25;
    const wide = isFlying || mood === 'won' ? 0.34 : isLoose ? 0.24 : 0.13;
    for (const { wing, tip, side } of this.wings) {
      const up = Math.sin(now * beats) * wide;
      wing.rotation.z = side * (up + 0.03);
      tip.rotation.z = Math.sin(now * beats - 0.9) * wide * 1.25;
    }
    this.tail.forEach((joint, i) => {
      joint.rotation.y = Math.sin(now * 1.1 - i * 0.55) * 0.07 - this.turnedBy * 0.25;
      joint.rotation.x = Math.sin(now * 0.8 - i * 0.4) * 0.03;
    });

    // Its weather: fair, then dark, and at the end none at all but rain that falls the wrong way.
    const isDark = phase >= 1;
    const isLit = isDark && Math.sin(now * 3.1) + Math.sin(now * 7.3) > 0.9;
    this.clouds.forEach(({ pale, dark }, i) => {
      const { x, y: over, z } = CLOUDS[i] ?? CLOUDS[0];
      pale.visible = !isDark;
      dark.visible = isDark;
      for (const one of [pale, dark]) {
        one.position.set(
          x + Math.sin(now * 0.4 + i * 2) * 0.7,
          over + Math.sin(now * 0.7 + i) * 0.25 + (phase === 2 ? 1.2 : 0),
          z + Math.cos(now * 0.33 + i * 2) * 0.7,
        );
        one.rotation.y = now * 0.05 + i * 1.7;
      }
    });
    for (const { out, lit } of this.trees) {
      out.visible = !isLit;
      lit.visible = isLit;
    }

    const above = ease(1 - (y - 1) / 26);
    this.under.position.set(at.x, ON_WATER - 0.03, at.z);
    this.under.rotation.y = at.facing;
    this.dark.value = 0.62 * comes * above;
    this.disc.position.set(at.x, ON_WATER - 0.05, at.z);
    this.calm.value = mood === 'won' || mood === 'sunk' ? Math.max(0, 0.3 - since * 0.05) : 0.3;
    this.leaves(at, y, delta);
    this.pours(at, y, phase, mood, now);
  }

  /** Foam from the tips of its wings. */
  private leaves(at: Pose, y: number, delta: number): void {
    const [sin, cos] = [Math.sin(at.facing), Math.cos(at.facing)];
    const spot = (x: number, z: number): { x: number; z: number } => ({
      x: at.x + x * cos + z * sin,
      z: at.z - x * sin + z * cos,
    });
    this.wake -= delta;
    if (this.wake <= 0 && y < 1.6 && y > -3) {
      this.wake = 0.14;
      for (const [x, z] of [
        [14.5, -4],
        [-14.5, -4],
        [6, -7.5],
        [-6, -7.5],
      ] as const) {
        const { x: fx, z: fz } = spot(x, z);
        this.world.foam(fx, fz);
      }
    }
  }

  /** Its rain: under its clouds while it is dark, and from the whole sea round it upwards at the end. */
  private pours(at: Pose, y: number, phase: number, mood: SerpentMood, now: number): void {
    const isRising = phase === 2 || mood === 'won';
    this.drops.visible = isRising || phase === 1;
    if (!this.drops.visible) return;
    const wide = isRising ? 26 : 8;
    const high = isRising ? 15 : 5;
    const { dummy } = this;
    for (let i = 0; i < DROPS; i++) {
      const goes = (now * (isRising ? 0.62 : 1.5) + i * 0.618) % 1;
      // Each time round it is another drop, somewhere else.
      const turn = Math.floor(now * (isRising ? 0.62 : 1.5) + i * 0.618) * 2.4 + i * 1.9;
      const out = wide * Math.sqrt((i + 0.5) / DROPS);
      dummy.position.set(
        at.x + Math.sin(turn) * out,
        isRising ? goes * high : y + (1 - goes) * high,
        at.z + Math.cos(turn) * out,
      );
      dummy.scale.set(1, isRising ? 1.3 : 0.7, 1);
      dummy.updateMatrix();
      this.drops.setMatrixAt(i, dummy.matrix);
    }
    this.drops.instanceMatrix.needsUpdate = true;
  }
}
