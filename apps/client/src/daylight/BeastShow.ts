import type { Beast, Boat, DaylightRules } from '@fishly/content';
import {
  type BeastPose,
  type BeastRun,
  beastRound,
  byItsHead,
  deckOf,
  kindOf,
  onTheWalk,
  ownHour,
  type Perch,
  type Pose,
  perchAt,
  poseAt,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { BODIES, type BodyPlan, bend, footAt } from './bodies';

export const BEAST_PACK = 'islet-old-daylight-beasts';
/** Nearer than this it is drawn. The view reaches about 35 m, and the longest of them is 25 m. */
const DRAWN_WITHIN = 62;
/** Seconds in which its head comes round to where it should be, after it was somewhere else. */
const EASES = 0.6;
const FORWARD = new THREE.Vector3(0, 0, 1);

/** What the page knows of the moment, the same for all twelve. */
export interface BeastMoment {
  delta: number;
  seconds: number;
  hour: number;
  now: number;
  /** How full their chests are in the ring, from 0 to 1, while they breathe on the lake. */
  breath: number | undefined;
  player: { x: number; z: number };
}

interface Leg {
  thigh: THREE.Object3D;
  shin: THREE.Object3D;
  side: 1 | -1;
  z: number;
  isDown: boolean;
}
interface Body {
  body: THREE.Object3D;
  head: THREE.Object3D;
  legs: Leg[];
  neck: THREE.Object3D[];
  tail: THREE.Object3D[];
  club: THREE.Object3D | undefined;
  wings: { arm: THREE.Object3D; hand: THREE.Object3D; side: 1 | -1 }[];
}

/**
 * One of the twelve as this page shows it. Where it is comes from the hour, and
 * from what the room says of one that somebody has made stop. Whoever is on it
 * stands on `root` as on a boat's deck, so `Boats` takes it for one that nobody sails.
 */
export class BeastShow {
  readonly id: string;
  readonly boat: Boat;
  readonly group = new THREE.Group();
  /** What players stand on: the top of its head or its back. */
  readonly root = new THREE.Object3D();
  readonly at: Pose = { x: 0, z: -4000, facing: 0 };
  readonly was: Pose = { x: 0, z: -4000, facing: 0 };
  isKnown = false;
  run: BeastRun | undefined;
  /** Whether it is on its way, so that nobody casts from it. */
  goes = false;
  pose: BeastPose | undefined;
  private readonly plan: BodyPlan;
  private body: Body | undefined;
  private readonly head = new THREE.Vector3();
  private headKnown = false;

  /** Tonight the oldest goes out into the surf (`DaylightRules.walk`). */
  walksOut = false;

  constructor(
    private readonly rules: DaylightRules,
    private readonly usual: Beast,
    private readonly models: ModelLibrary,
    private readonly foot: (x: number, z: number, size: number) => void,
  ) {
    const beast = usual;
    this.id = beast.id;
    this.boat = deckOf(rules, beast);
    this.plan = BODIES[beast.kind];
    this.group.name = beast.id;
    this.group.visible = false;
    this.group.scale.setScalar(beast.scale);
    this.root.rotation.order = 'YXZ';
  }

  get beast(): Beast {
    return this.walksOut ? onTheWalk(this.rules, this.usual) : this.usual;
  }

  get parts(): number {
    return 0;
  }

  covers(): boolean {
    return false;
  }

  hitched(): Pose {
    return this.at;
  }

  away(x: number, z: number): number {
    return this.pose ? Math.hypot(this.pose.x - x, this.pose.z - z) : Number.POSITIVE_INFINITY;
  }

  /** Works out where it is, before anything that it carries. */
  walk({ hour, now, seconds, breath }: BeastMoment, carries: boolean): void {
    const { rules, beast, run } = this;
    const own = ownHour(run, hour);
    const round = beastRound(rules, beast, own);
    const pose = poseAt(rules, beast, own);
    const perch = perchAt(rules, beast, run, hour, now);
    this.pose = pose;
    this.goes = round.walked !== undefined || (run?.mood !== undefined && run.mood !== 'keeps');
    if (byItsHead(kindOf(rules, beast)) && !carries && !run?.mood)
      this.idle(perch, pose, round.stand === 'ring' ? breath : undefined, seconds);
    Object.assign(this.was, this.isKnown ? this.at : perch);
    this.at.x = perch.x;
    this.at.z = perch.z;
    this.at.facing = perch.facing;
    this.isKnown = true;
    this.root.position.set(perch.x, perch.y, perch.z);
    this.root.rotation.y = perch.facing;
    this.root.updateMatrix();
  }

  /** What it does with its head when nobody is on it: looks about it, or breathes on the lake. */
  private idle(perch: Perch, pose: BeastPose, breath: number | undefined, seconds: number): void {
    const { scale, ring } = this.beast;
    const kind = kindOf(this.rules, this.beast);
    if (breath !== undefined) {
      // Its head goes down over the water, up a little as it draws in, and out again.
      const ahead = (kind.bows.ahead * (0.98 - breath * 0.1) - 0.6) * scale;
      perch.x = pose.x + Math.sin(pose.facing) * ahead;
      perch.z = pose.z + Math.cos(pose.facing) * ahead;
      perch.y = pose.y + (kind.carries.up * 0.42 + 0.8 + breath * 1.3) * scale;
      return;
    }
    const slow = seconds * 0.23 + ring * 1.7;
    const sway = Math.sin(slow) * 0.9 * scale * (0.35 + pose.stands * 0.65);
    perch.x += Math.cos(pose.facing) * sway;
    perch.z -= Math.sin(pose.facing) * sway;
    perch.y += (Math.sin(slow * 1.7) * 0.35 + pose.stands * Math.sin(slow * 0.6) * 0.5) * scale;
  }

  /** Draws it, if it is near. */
  update({ delta, seconds, player, breath }: BeastMoment): void {
    const { pose, group, beast } = this;
    const near = pose !== undefined && this.away(player.x, player.z) < DRAWN_WITHIN;
    if (near && !this.body) {
      if (this.models.holds(BEAST_PACK)) this.build();
      else this.models.fetch(BEAST_PACK);
    }
    group.visible = near && this.body !== undefined;
    if (!pose || !this.body || !near) {
      this.headKnown = false;
      return;
    }
    const { body, plan } = this;
    const { scale } = beast;
    const kind = kindOf(this.rules, beast);
    group.position.set(pose.x, pose.y, pose.z);
    group.rotation.y = pose.facing;
    const isHead = byItsHead(kind);
    // One that kneels lets its body down as far as those on its back come down.
    const sinks = isHead
      ? 0
      : Math.max(0, kind.carries.up - (this.root.position.y - pose.y) / scale);
    const chest = beast.ring >= 0 && breath !== undefined && pose.stands > 0.9 ? breath : 0;
    const walks = pose.isWalking && pose.aloft === 0;
    const bob = walks
      ? Math.abs(Math.sin((pose.gone / scale / plan.stride) * Math.PI * 2)) * 0.05
      : 0;
    const own = Math.sin(seconds * 0.8 + beast.ring) * 0.012;
    body.body.position.y = -sinks - bob;
    body.body.scale.set(1 + chest * 0.05 + own, 1 + chest * 0.04 + own, 1);
    this.stand(body, pose, sinks + bob, walks);
    this.look(body, isHead, sinks + bob, delta, seconds);
    this.trail(body, sinks + bob, seconds, walks);
    this.spread(body, pose, seconds, sinks);
  }

  private stand(body: Body, pose: BeastPose, sinks: number, walks: boolean): void {
    const { plan, beast } = this;
    const { hip, side, thigh, shin } = plan.legs;
    const gone = pose.gone / beast.scale;
    body.legs.forEach((leg, i) => {
      const foot = walks ? footAt(plan, gone, i) : { ahead: 0, up: 0, down: true };
      const y = hip - sinks;
      const isFront = leg.z > 0;
      // In the air they are drawn up behind it.
      const at =
        pose.aloft > 0.05
          ? { thigh: 1.2, shin: 1.5 }
          : bend(thigh, shin, Math.max(0.1, y - foot.up - 0.02), foot.ahead, isFront ? -1 : 1);
      leg.thigh.position.set(leg.side * side, y, leg.z);
      leg.thigh.rotation.x = at.thigh;
      leg.shin.position.set(
        leg.side * side,
        y - Math.cos(at.thigh) * thigh,
        leg.z - Math.sin(at.thigh) * thigh,
      );
      // The foot itself stays flat enough on the ground.
      leg.shin.rotation.x = at.shin;
      if (foot.down && !leg.isDown && walks) {
        const spot = this.outward(leg.side * side, leg.z + foot.ahead);
        this.foot(spot.x, spot.z, beast.scale * (thigh > 1 ? 1 : 0.6));
      }
      leg.isDown = foot.down;
    });
  }

  /** A spot beside its middle as one in the sea. */
  private outward(x: number, z: number): { x: number; z: number } {
    const { pose, beast } = this;
    const [sin, cos] = [Math.sin(pose?.facing ?? 0), Math.cos(pose?.facing ?? 0)];
    const s = beast.scale;
    return {
      x: (pose?.x ?? 0) + (x * cos + z * sin) * s,
      z: (pose?.z ?? 0) + (z * cos - x * sin) * s,
    };
  }

  private look(body: Body, isHead: boolean, sinks: number, delta: number, seconds: number): void {
    const { plan, pose, beast, root } = this;
    if (!isHead || !plan.neck) {
      const [y, z] = plan.face ?? [0, 0];
      const nods = Math.sin(seconds * 0.5 + beast.ring) * 0.06;
      body.head.position.set(0, y - sinks, z);
      body.head.rotation.set(nods + sinks * 0.12, Math.sin(seconds * 0.27 + beast.ring) * 0.16, 0);
      const [link] = body.neck;
      if (link) this.stretch(link, [0, 1.95 - sinks, 1.4], [0, y - sinks, z], 0.5);
      return;
    }
    const dx = root.position.x - (pose?.x ?? 0);
    const dz = root.position.z - (pose?.z ?? 0);
    const [sin, cos] = [Math.sin(pose?.facing ?? 0), Math.cos(pose?.facing ?? 0)];
    const to = new THREE.Vector3(
      (dx * cos - dz * sin) / beast.scale,
      (root.position.y - (pose?.y ?? 0)) / beast.scale,
      (dx * sin + dz * cos) / beast.scale,
    );
    const isHeld = this.run !== undefined;
    if (!this.headKnown || isHeld) this.head.copy(to);
    else this.head.lerp(to, Math.min(1, delta / EASES));
    this.headKnown = true;
    body.head.position.copy(this.head);
    const [y0, z0] = plan.neck.from;
    // To the back of the skull: out ahead of its shoulders first, and then up or down.
    const end = new THREE.Vector3(this.head.x, this.head.y - 0.85, this.head.z - 1.1);
    const bow = new THREE.Vector3(
      this.head.x * 0.3,
      y0 - sinks + (end.y - y0) * 0.3 + (end.y < y0 ? plan.neck.thick[0] * 0.4 : 0),
      z0 + (end.z - z0) * 0.7,
    );
    const { links, thick } = plan.neck;
    const point = (t: number): readonly [number, number, number] => {
      const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t];
      return [
        bow.x * b + end.x * c,
        (y0 - sinks) * a + bow.y * b + end.y * c,
        z0 * a + bow.z * b + end.z * c,
      ];
    };
    body.neck.forEach((one, i) => {
      const share = i / Math.max(1, links - 1);
      this.stretch(
        one,
        point(i / links),
        point((i + 1) / links),
        thick[0] + (thick[1] - thick[0]) * share,
      );
    });
  }

  private trail(body: Body, sinks: number, seconds: number, walks: boolean): void {
    const { tail } = this.plan;
    if (!tail) return;
    const [y0, z0] = tail.from;
    const pace = walks ? 1.1 : 0.4;
    const point = (t: number): readonly [number, number, number] => [
      Math.sin(seconds * pace + this.beast.ring - t * 2.2) * t * tail.long * 0.16,
      Math.max(0.35, y0 - sinks - tail.drops * t * (2 - t) * 0.8),
      z0 - tail.long * t,
    ];
    body.tail.forEach((one, i) => {
      const share = i / Math.max(1, tail.links - 1);
      const thick = tail.thick[0] + (tail.thick[1] - tail.thick[0]) * share;
      this.stretch(one, point(i / tail.links), point((i + 1) / tail.links), thick);
    });
    if (!body.club) return;
    body.club.position.set(...point(1));
    body.club.rotation.y = Math.PI;
  }

  private spread(body: Body, pose: BeastPose, seconds: number, sinks: number): void {
    const { wing } = this.plan;
    if (!wing) return;
    const [y, x, z] = wing;
    const air = Math.min(1, pose.aloft * 3);
    // Slow, and with long rests between: it lies on the air more than it beats it.
    const beat = Math.sin(seconds * 3.1) * (0.5 + 0.5 * Math.sin(seconds * 0.7)) * air;
    for (const { arm, hand, side } of body.wings) {
      arm.position.set(side * x, y - sinks, z);
      arm.rotation.set(
        0,
        side * (1 - air) * 1.15,
        side * (0.1 * air + beat * 0.42 - (1 - air) * 0.25),
      );
      hand.rotation.set(0, (1 - air) * 1.75, -0.12 * air + beat * 0.3);
    }
  }

  /** Lays a link of a neck or a tail from one spot to another. */
  private stretch(
    one: THREE.Object3D,
    from: readonly [number, number, number],
    to: readonly [number, number, number],
    thick: number,
  ): void {
    const along = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const long = along.length() || 0.01;
    one.position.set(...from);
    one.quaternion.setFromUnitVectors(FORWARD, along.divideScalar(long));
    one.scale.set(thick, thick, long);
  }

  private build(): void {
    const { models, beast, plan, group } = this;
    const part = (name: string): THREE.Object3D => {
      const one = models.spawn(`beast-${beast.kind}-${name}`, beast.look);
      group.add(one);
      return one;
    };
    const many = (count: number): THREE.Object3D[] =>
      Array.from({ length: count }, () => part('link'));
    const { front, hind } = plan.legs;
    this.body = {
      body: part('body'),
      head: part('head'),
      legs: (
        [
          [1, front],
          [-1, front],
          [1, hind],
          [-1, hind],
        ] as const
      ).map(([side, z]) => ({ thigh: part('thigh'), shin: part('shin'), side, z, isDown: true })),
      neck: many(plan.neck?.links ?? (plan.wing ? 1 : 0)),
      tail: many(plan.tail?.links ?? 0),
      club: plan.club ? part('club') : undefined,
      wings: plan.wing
        ? ([1, -1] as const).map((side) => {
            const arm = part('arm');
            const hand = part('hand');
            hand.position.x = 2.7;
            arm.add(hand);
            arm.scale.x = side;
            return { arm, hand, side };
          })
        : [],
    };
  }

  /**
   * Where somebody goes who has walked into it, or nothing if they are clear. Under
   * the high ones one may walk between the legs. On this page alone: the room does not mind.
   */
  keepOut(x: number, z: number): { x: number; z: number } | undefined {
    const { pose, beast, plan } = this;
    if (!pose || pose.aloft > 0 || this.away(x, z) > 9) return undefined;
    const s = beast.scale;
    const [dx, dz] = [x - pose.x, z - pose.z];
    const [sin, cos] = [Math.sin(pose.facing), Math.cos(pose.facing)];
    const u = dx * cos - dz * sin;
    const w = dx * sin + dz * cos;
    const back = (a: number, b: number) => ({
      x: pose.x + a * cos + b * sin,
      z: pose.z + b * cos - a * sin,
    });
    const kind = kindOf(this.rules, beast);
    // A head on the ground takes up room too: whoever it bows to stands before it, not in it.
    const mood = this.run?.mood;
    if (byItsHead(kind) && (mood === 'bows' || mood === 'waits')) {
      const { x: hx, z: hz } = this.root.position;
      const round = Math.max(kind.top.x, kind.top.z) * s + 0.35;
      const out = Math.hypot(x - hx, z - hz);
      if (this.root.position.y - pose.y < 3 * s && out < round) {
        const way = out > 0.05 ? Math.atan2(x - hx, z - hz) : this.at.facing + Math.PI / 2;
        return { x: hx + Math.sin(way) * round, z: hz + Math.cos(way) * round };
      }
    }
    const { long, wide, high } = kind.body;
    if (high < 3.9) {
      const [halfX, halfZ] = [(wide / 2) * s + 0.3, (long / 2) * s + 0.3];
      if (Math.abs(u) >= halfX || Math.abs(w) >= halfZ) return undefined;
      // Out by the nearer side.
      return halfX - Math.abs(u) < halfZ - Math.abs(w)
        ? back(Math.sign(u || 1) * halfX, w)
        : back(u, Math.sign(w || 1) * halfZ);
    }
    const { side, front, hind } = plan.legs;
    const thick = 0.75 * s + 0.25;
    for (const [a, b] of [
      [side, front],
      [-side, front],
      [side, hind],
      [-side, hind],
    ] as const) {
      const [ox, oz] = [u - a * s, w - b * s];
      const out = Math.hypot(ox, oz);
      if (out < thick) {
        const k = thick / (out || 1);
        return back(a * s + (out ? ox * k : thick), b * s + oz * k);
      }
    }
    return undefined;
  }
}
