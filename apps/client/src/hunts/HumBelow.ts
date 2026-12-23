import { wayOf } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { PALETTE } from '../models/palette';
import { Beast, type BeastWorld, ease, type Sighted, towards } from './beast';
import { levelOf, ON_WATER, poolOfLight, Rings, shade } from './glow';

/** Its four lengths: the joint each hangs by, in metres ahead of its middle, and how long it is. */
const LENGTHS = [
  { model: 'hum-head', joint: 5.4, reach: 4 },
  { model: 'hum-chest', joint: 4.8, reach: -4 },
  { model: 'hum-loin', joint: 0.2, reach: -4 },
  { model: 'hum-tail', joint: -4.4, reach: -3.5 },
] as const;
/** The bells on it: which length each stands on, and where. */
const BELLS = [
  { on: 1, y: 1.5, z: -1.5 },
  { on: 1, y: 1.42, z: -4.0 },
  { on: 2, y: 1.2, z: -1.6 },
] as const;
/** How deep it goes, and how it lies when it is up. */
const DEEP = -6;
const LIES = -0.35;
/** Seconds to come up or go down, and by how much each length is behind the one before it. */
const TAKES = 2.4;
const BEHIND = 0.4;
const SONG = [PALETTE.sparkWhite, PALETTE.sparkAqua, PALETTE.serpentSheen].map(
  (colour) => new THREE.Color(colour),
);
const GOLD = [PALETTE.sparkWhite, PALETTE.sunGold, PALETTE.brass].map(
  (colour) => new THREE.Color(colour),
);

/** The Hum Below: a whale that comes up again and again, with three bells on its back that it would like to be rid of. */
export class HumBelow extends Beast {
  private readonly lengths: THREE.Group[] = [];
  private readonly bells: { whole: THREE.Group; frame: THREE.Group; swing: number }[] = [];
  private readonly shades: THREE.Mesh[] = [];
  private readonly under = levelOf(0);
  private readonly smooth = levelOf(0);
  private readonly up = [0, 0, 0, 0];
  private rings: Rings | undefined;
  private deep: Rings | undefined;
  private next: THREE.Group | undefined;
  private mood = '';
  private rang = -1;
  private nextMote = 0;
  private readonly spot = new THREE.Vector3();

  constructor(world: BeastWorld) {
    super(world, 0.55);
  }

  protected build(): void {
    for (const { model } of LENGTHS) {
      const part = new THREE.Group();
      part.rotation.order = 'YXZ';
      part.add(this.dressed(model));
      this.lengths.push(part);
      this.group.add(part);
    }
    for (const { on, y, z } of BELLS) {
      const whole = this.dressed('hum-bell');
      const frame = this.dressed('hum-bell', 1);
      for (const one of [whole, frame]) {
        one.position.set(0, y, z);
        this.lengths[on]?.add(one);
      }
      this.bells.push({ whole, frame, swing: 0 });
    }
    for (let i = 0; i < 2; i++) this.spots.push(new THREE.Vector3(0, -100, 0));
    // Under the water: a dark shape longer than a street, with its song going out from it.
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.rotateX(-Math.PI / 2);
    const dark = shade(PALETTE.serpentDeep, this.under);
    for (const [wide, long] of [
      [5, 10.5],
      [6.4, 12],
      [5.2, 11],
      [7.4, 4.8],
    ] as const) {
      const mesh = new THREE.Mesh(plane, dark);
      mesh.scale.set(wide, 1, long);
      mesh.renderOrder = 1;
      this.shades.push(mesh);
      this.light.add(mesh);
    }
    this.rings = new Rings(PALETTE.sparkAqua, { every: 5, speed: 7, reach: 42, thick: 0.34 });
    this.deep = new Rings(PALETTE.serpentSheen, { every: 5, speed: 7, reach: 30, thick: 0.2 });
    this.light.add(this.rings.mesh, this.deep.mesh);
    const { geometry, material } = poolOfLight(PALETTE.spiritPale, 6.5, this.smooth);
    const lies = new THREE.Mesh(geometry, material);
    lies.position.y = ON_WATER;
    lies.renderOrder = 2;
    this.next = new THREE.Group();
    this.next.add(lies);
    this.light.add(this.next);
  }

  protected draw(sees: Sighted, seconds: number, delta: number): void {
    const { hunt, mood, since, along, count, at } = sees;
    this.there.value = 1;
    const isUp = mood === 'up' || mood === 'rings' || (mood === 'lands' && since < 9);
    const way = wayOf(hunt);
    LENGTHS.forEach(({ joint, reach }, i) => {
      const part = this.lengths[i];
      if (!part) return;
      // Head first, both ways.
      const share = ease((since - i * BEHIND) / TAKES);
      const target = isUp ? 1 : 0;
      const was = this.up[i] ?? 0;
      this.up[i] =
        since > TAKES + i * BEHIND ? target : towards(was, target, 1.2 + share * 3, delta);
      const height = this.up[i] ?? 0;
      const here = way.at(along + joint);
      const there = way.at(along + joint + reach);
      const heading = Math.atan2(
        (there.x - here.x) * Math.sign(reach),
        (there.z - here.z) * Math.sign(reach),
      );
      const wave = seconds * 0.85 - i * 0.7;
      const rolls = mood === 'lands' ? 0.5 : 0;
      part.position.set(
        here.x,
        DEEP + (LIES - DEEP) * height + (Math.sin(wave) * 0.16 + rolls * 0.6) * height,
        here.z,
      );
      // Going down the back arches, and the tail comes up out of the water last of all.
      const dives = !isUp && height > 0.02 ? Math.sin(height * Math.PI) : 0;
      const tail = i === 3 ? 0.95 : i === 2 ? 0.3 : -0.25;
      part.rotation.set(Math.cos(wave) * -0.05 + dives * tail, heading, 0);
      if (i === 3) part.position.y += dives * 3.2;
      part.visible = height > 0.01;
      const shadow = this.shades[i];
      if (!shadow) return;
      const middle = way.at(along + joint + reach / 2);
      shadow.position.set(middle.x, ON_WATER - 0.02, middle.z);
      shadow.rotation.y = heading;
    });
    const height = this.up[1] ?? 0;
    // The bells throw the light of its song over its back, a moment at a time.
    this.spots.forEach((spot, i) => {
      const on = way.at(along + (i ? -1.5 : 4));
      if (height < 0.8) spot.y = -100;
      else if (spot.y < 0 || Math.hypot(spot.x - on.x, spot.z - on.z) > 0.8)
        spot.set(on.x, 3.4, on.z);
    });
    this.under.value = 0.75 * (mood === 'leaves' ? 1 - ease(since / 5) : 1);
    this.shine.value = 0.75 + Math.max(0, 1 - ((since % 5) / 5) * 2.4) * 0.8;
    this.ring(sees, seconds, delta);
    if (this.rings && this.deep) {
      const over = mood === 'lands' || mood === 'leaves' ? 1 - ease(since / 4) : 1;
      this.rings.mesh.position.set(at.x, ON_WATER, at.z);
      this.rings.since.value = mood === 'up' ? since : 0;
      this.rings.level.value = height * over;
      this.deep.mesh.position.set(at.x, ON_WATER, at.z);
      this.deep.since.value = 60 + (seconds % 5);
      this.deep.level.value = (1 - height) * 0.5 * over;
    }
    if (this.next) {
      this.next.visible = sees.next > 0;
      if (sees.next > 0) {
        const spot = way.at(sees.next);
        this.next.position.set(spot.x, 0, spot.z);
        const left = sees.next - along;
        this.smooth.value = (0.45 + 0.3 * Math.sin(seconds * 2.2)) * ease((60 - left) / 20 + 0.35);
        if (seconds >= this.nextMote) this.bubbles(spot, seconds, left);
      }
    }
    this.heard(sees, count);
  }

  /** The bells: those that are left swing, and the one that is won goes up in light. */
  private ring(sees: Sighted, seconds: number, delta: number): void {
    const { count, mood, since, lines } = sees;
    this.bells.forEach((bell, i) => {
      const isOff = i < count;
      bell.whole.visible = !isOff;
      bell.frame.visible = isOff;
      const isPulled = i === count && lines > 0 && mood === 'up';
      const wide = isPulled ? 0.42 : 0.12;
      bell.swing = towards(bell.swing, wide, 2, delta);
      bell.whole.rotation.z = Math.sin(seconds * (isPulled ? 6.5 : 2) + i) * bell.swing;
    });
    // At the beat of its hum, for whoever is about.
    const beat = Math.floor(mood === 'up' ? since / 5 : seconds / 5);
    if (beat === this.rang) return;
    this.rang = beat;
    this.world.playAt(mood === 'up' ? 'huntHum' : 'huntDeep', sees.at.x, sees.at.z);
  }

  private bubbles({ x, z }: { x: number; z: number }, seconds: number, left: number): void {
    this.nextMote = seconds + (left < 14 ? 0.06 : 0.3);
    const angle = Math.random() * Math.PI * 2;
    const out = Math.sqrt(Math.random()) * 5;
    this.world.spark({
      x: x + Math.sin(angle) * out,
      y: 0.2,
      z: z + Math.cos(angle) * out,
      vy: 0.6 + Math.random() * 0.4,
      life: 1.2,
      ramp: SONG,
      shapes: ['ring', 'plus', 'dot'],
    });
    if (left < 14 && Math.random() < 0.25)
      this.world.ripple(x + Math.sin(angle) * out, z + Math.cos(angle) * out);
  }

  private heard({ mood, at, since }: Sighted, count: number): void {
    if (mood === this.mood) return;
    const before = this.mood;
    this.mood = mood;
    if (before === '' || since > 1.5) return;
    const { playAt, splash, shake, spark } = this.world;
    const burst = (droplets: number): void => {
      for (let i = -3; i <= 3; i++) {
        const ahead = i * 2.6;
        const side = i % 2 ? 1.8 : -1.8;
        splash(
          at.x + Math.sin(at.heading) * ahead + Math.cos(at.heading) * side,
          at.z + Math.cos(at.heading) * ahead - Math.sin(at.heading) * side,
          droplets,
          2.2,
        );
      }
    };
    if (mood === 'up') {
      playAt('huntRises', at.x, at.z);
      shake(2, 0.8);
      burst(12);
    } else if (mood === 'under' && (before === 'up' || before === 'rings')) {
      playAt('huntDives', at.x, at.z);
      burst(14);
    } else if (mood === 'rings' || mood === 'lands') {
      playAt(mood === 'lands' ? 'huntWon' : 'huntBell', at.x, at.z);
      shake(2, 0.4);
      const bell = this.bells[Math.max(0, count - 1)];
      const from = bell ? bell.frame.getWorldPosition(this.spot) : this.spot.set(at.x, 1.5, at.z);
      for (let i = 0; i < 26; i++) {
        const angle = i * 2.39996;
        spark({
          x: from.x,
          y: from.y + 0.8,
          z: from.z,
          vx: Math.sin(angle) * (1 + (i % 5) * 0.5),
          vy: 2.4 + (i % 7) * 0.4,
          vz: Math.cos(angle) * (1 + (i % 5) * 0.5),
          gravity: 2.2,
          life: 1.5,
          ramp: i % 3 ? GOLD : SONG,
          shapes: ['star', 'plus', 'plus', 'dot'],
        });
      }
    }
  }

  /** The line is fast to the next bell. */
  hook({ count, at }: Sighted, _from: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
    const bell = this.bells[Math.min(BELLS.length - 1, count)];
    if (!bell) return out.set(at.x, 1.4, at.z);
    bell.whole.getWorldPosition(out);
    out.y += 1.1;
    return out;
  }
}
