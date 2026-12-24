import type { ShadowKind, ShadowKindId, ShadowRules } from '@fishly/content';
import {
  aheadOf,
  castAmong,
  type ShadowDoes,
  type ShadowMove,
  type ShadowsMessage,
  shadowKind,
} from '@fishly/shared';
import { abs, float, positionLocal, sin, step, uniform } from 'three/tsl';
import * as THREE from 'three/webgpu';

/** Seconds a shadow takes to come into view, and to be gone. */
const COMES = 0.5;
const GOES = 0.35;
/** How quickly one turns, as a share of the way in a second. */
const TURNS = 5;
/** A cast is turned to a shadow no farther aside of the way the player looks than this, in radians. */
const ASIDE = 0.75;
/** And within these of the player, in metres: what a cast can reach. */
const NEAREST = 2;
const FARTHEST = 9.5;

interface Seen {
  id: number;
  kind: ShadowKind;
  does: ShadowDoes;
  mesh: THREE.Mesh;
  x: number;
  z: number;
  toX: number;
  toZ: number;
  left: number;
  heading: number;
  wanted: number;
  there: number;
  going: boolean;
}

/** What a bobber at a spot would do: tempt a shadow, frighten one, or neither. */
export type CastSays = 'takes' | 'flees' | 'nothing';

/**
 * The shadows of Skyglass Flats as this page sees them. The room says where each
 * goes; between its words they swim on by themselves. By the rule the room goes
 * by, this says what a cast would do, and turns a player to the shadow they mean.
 */
export class FlatShadows {
  readonly group = new THREE.Group();
  private readonly shadows = new Map<number, Seen>();
  private readonly seconds = uniform(0);
  private readonly tint = uniform(new THREE.Color(0x1c3a66));
  private readonly looks = new Map<
    ShadowKindId,
    { shape: THREE.PlaneGeometry; material: THREE.Material }
  >();
  /** The shadow that the cast now being charged is meant for. */
  private meant: number | undefined;

  constructor(
    private readonly rules: ShadowRules,
    private readonly level: number,
    /** Where they can be seen at all, and in what colour, if they are under something. */
    private readonly under?: { seen: THREE.Node<'float'>; day: number; night: number },
  ) {
    this.group.name = 'shadows';
  }

  hear({ all, moves, gone }: ShadowsMessage): void {
    if (all) {
      const kept = new Set(moves.map(({ id }) => id));
      for (const one of this.shadows.values()) if (!kept.has(one.id)) one.going = true;
    }
    for (const id of gone) {
      const one = this.shadows.get(id);
      if (one) one.going = true;
    }
    for (const move of moves) this.moved(move);
  }

  /** The connection is gone, and with it all that was known. */
  forget(): void {
    for (const one of this.shadows.values()) this.group.remove(one.mesh);
    this.shadows.clear();
    this.meant = undefined;
  }

  /** For tests: where each is drawn now. */
  get seen(): {
    id: number;
    kind: string;
    does: ShadowDoes;
    x: number;
    z: number;
    heading: number;
  }[] {
    return [...this.shadows.values()].map(({ id, kind, does, x, z, heading }) => ({
      id,
      kind: kind.id,
      does,
      x,
      z,
      heading,
    }));
  }

  update(delta: number, seconds: number, dark: number): void {
    this.seconds.value = seconds;
    if (this.under)
      this.tint.value.setHex(this.under.day).lerp(BLACK.setHex(this.under.night), dark);
    else this.tint.value.setHex(0x2a5a8c).lerp(NIGHT, dark);
    for (const one of [...this.shadows.values()]) {
      const share = one.left <= 0 ? 1 : Math.min(1, delta / one.left);
      one.x += (one.toX - one.x) * share;
      one.z += (one.toZ - one.z) * share;
      one.left = Math.max(0, one.left - delta);
      const turn = Math.atan2(
        Math.sin(one.wanted - one.heading),
        Math.cos(one.wanted - one.heading),
      );
      one.heading += turn * Math.min(1, delta * TURNS * (one.does === 'flees' ? 3 : 1));
      one.there += one.going ? -delta / GOES : delta / COMES;
      if (one.there <= 0) {
        this.group.remove(one.mesh);
        this.shadows.delete(one.id);
        continue;
      }
      one.there = Math.min(1, one.there);
      const { mesh } = one;
      mesh.position.set(one.x, this.level + 0.02, one.z);
      mesh.rotation.y = one.heading;
      mesh.scale.setScalar(one.there);
    }
  }

  /** What a bobber that lands at a spot would do, by what is on the screen. */
  castSays(x: number, z: number): CastSays {
    const { takes, flee } = castAmong(this.rules, this.free(), x, z);
    return takes ? 'takes' : flee.length > 0 ? 'flees' : 'nothing';
  }

  /** The player begins to charge a cast: the shadow most nearly before them is the one they mean. */
  begin(x: number, z: number, facing: number): void {
    let best = Number.POSITIVE_INFINITY;
    this.meant = undefined;
    for (const one of this.free()) {
      const spot = aheadOf(one.seen.kind, one.at);
      const away = Math.hypot(spot.x - x, spot.z - z);
      if (away < NEAREST || away > FARTHEST) continue;
      const aside = Math.abs(turnTo(facing, Math.atan2(spot.x - x, spot.z - z)));
      const score = aside + away * 0.04;
      if (aside > ASIDE || score >= best) continue;
      best = score;
      this.meant = one.seen.id;
    }
  }

  /** Which way to throw to have that shadow, or nothing if none is meant any more. */
  wayTo(x: number, z: number): number | undefined {
    const one = this.meant === undefined ? undefined : this.shadows.get(this.meant);
    if (!one || one.going || one.does !== 'swims') return undefined;
    const spot = aheadOf(one.kind, one);
    if (Math.hypot(spot.x - x, spot.z - z) < 0.8) return undefined;
    return Math.atan2(spot.x - x, spot.z - z);
  }

  private free() {
    return [...this.shadows.values()]
      .filter(({ does, going }) => does === 'swims' && !going)
      .map((seen) => ({
        seen,
        kind: seen.kind.id,
        at: { x: seen.x, z: seen.z, heading: seen.wanted },
      }));
  }

  private moved({ id, kind: kindId, does, x, z, toX, toZ, takes }: ShadowMove): void {
    const kind = shadowKind(this.rules, kindId);
    let one = this.shadows.get(id);
    const heading = Math.atan2(toX - x, toZ - z);
    if (!one) {
      const mesh = new THREE.Mesh(...this.lookOf(kind));
      mesh.renderOrder = 2;
      this.group.add(mesh);
      const seen: Seen = {
        ...{ id, kind, does, mesh, x, z, toX, toZ },
        ...{ left: takes, heading, wanted: heading, there: 0.01, going: false },
      };
      this.shadows.set(id, seen);
      one = seen;
    }
    // From wherever it is drawn: a word that comes a little late makes it hurry and not jump.
    Object.assign(one, { does, toX, toZ, left: Math.max(0.05, takes), wanted: heading });
    if (Math.hypot(one.x - x, one.z - z) > 3) Object.assign(one, { x, z });
  }

  private lookOf(kind: ShadowKind): [THREE.PlaneGeometry, THREE.Material] {
    let look = this.looks.get(kind.id);
    if (!look) {
      const plane = new THREE.PlaneGeometry(kind.length * 1.5, kind.length * 1.5);
      plane.rotateX(-Math.PI / 2);
      const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
      material.colorNode = this.tint;
      material.opacity = this.under ? 0.85 : 0.62;
      const shape = this.outline(kind);
      material.maskNode = (this.under ? shape.mul(this.under.seen) : shape).greaterThan(0.5);
      look = { shape: plane, material };
      this.looks.set(kind.id, look);
    }
    return [look.shape, look.material];
  }

  /** The outline of a kind, in its own lengths: `along` from -0.5 at the tail to 0.5 at the nose. */
  private outline(kind: ShadowKind): THREE.Node<'float'> {
    const t = this.seconds;
    const along = positionLocal.z.div(kind.length);
    const across = positionLocal.x.div(kind.length);
    /** One fish: an oval and a tail that swings, so long and so wide, its middle here. */
    const fish = (at: number, aside: number, long: number, wide: number, beat: number) => {
      const u = along.sub(at).div(long);
      const tailward = float(0.5).sub(u).clamp(0, 1.2);
      const swing = sin(
        t
          .mul(beat)
          .add(u.mul(4))
          .add(aside * 20),
      )
        .mul(tailward)
        .mul(tailward)
        .mul(0.13);
      const v = across.sub(aside).div(long).sub(swing);
      const body = step(
        u
          .sub(0.12)
          .div(0.38)
          .pow(2)
          .add(v.div(wide / 2).pow(2)),
        1,
      );
      const back = float(-0.2).sub(u).div(0.3);
      const tail = step(0, back)
        .mul(step(back, 1))
        .mul(step(abs(v), back.mul(wide * 0.42).add(0.02)));
      return body.max(tail);
    };
    if (kind.id === 'dart') {
      // Three together, one before the others.
      return fish(0.2, 0.03, 0.6, 0.34, 13)
        .max(fish(-0.2, 0.32, 0.52, 0.34, 12))
        .max(fish(-0.28, -0.27, 0.56, 0.34, 14));
    }
    if (kind.id === 'leaf') return fish(0, 0, 1, kind.width / kind.length, 6);
    if (kind.id === 'hulk') {
      // Long and heavy, with a paddle of a fin to each side, and in no hurry at all.
      const body = fish(0, 0, 1, (kind.width / kind.length) * 1.5, 1.6);
      const fins = step(abs(along.sub(0.16).sub(abs(across).mul(-0.7))), 0.035).mul(
        step(abs(across), 0.24),
      );
      return body.max(fins);
    }
    // A kite: wings that beat slowly, drawn in at the tips as they do, and a long thin tail.
    const beat = sin(t.mul(1.7)).mul(0.05).add(0.5);
    const wing = abs(across).div(beat);
    const front = float(0.42).sub(wing.mul(wing).mul(0.42));
    const rear = float(-0.18).add(wing.mul(0.16));
    const wings = step(wing, 1).mul(step(along, front)).mul(step(rear, along));
    const tail = step(abs(across.sub(sin(t.mul(2).add(along.mul(7))).mul(0.03))), 0.022)
      .mul(step(along, -0.1))
      .mul(step(-0.72, along));
    return wings.max(tail);
  }
}

/** By night the water is darker than any shadow, so what swims in it is seen by the moon on its back. */
const NIGHT = new THREE.Color(0x9ab4f0);

const BLACK = new THREE.Color();

const turnTo = (from: number, to: number): number =>
  Math.atan2(Math.sin(to - from), Math.cos(to - from));
