import type { MothId, MothRules } from '@fishly/content';
import { type MothSeen, mothAt, netTakes } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { Sparks } from '../effects/Sparks';
import { AimMark } from '../fishing/AimMark';
import type { ModelLibrary } from '../models/ModelLibrary';
import type { TrapUse } from '../traps/TrapDesk';
import { createRandom } from '../util/random';
import { clock } from './clock';

/** Farther from the wood than this nothing of it is drawn. */
const SEEN_WITHIN = 75;
/** A moth this near the player brings the button up, in metres. */
const OFFERS_WITHIN = 4.6;
/** Beats of the wings a second, and how far up and down they go, in radians. */
const BEATS = 3.4;
const UP = 1.15;
const DOWN = -0.35;
/** How much larger than built they are drawn: a hand would hardly cover one. */
const SIZE = 1.5;
/** Seconds a caught moth takes to go into the jar, and one that leaves to be gone. */
const JARRED = 0.35;
const LEAVES = 1.6;
/** Seconds from the press until the net is where the moths are. */
export const NET_LANDS = 0.16;
/** How high over the ground the ring under a moth lies. */
const RING = 0.05;

interface Flying {
  seen: MothSeen;
  /** When its flight began, by the clock. */
  at: number;
  root: THREE.Group;
  left: THREE.Object3D;
  right: THREE.Object3D;
  beat: number;
  /** Where it was a frame ago, which is the way it faces. */
  was: THREE.Vector3;
  /** Out of the room's hands: into a net, or away. */
  end?: { at: number; by?: string | undefined };
}

export interface MothsOptions {
  rules: MothRules;
  models: ModelLibrary;
  sparks: Sparks;
  sound: (name: 'netSwing' | 'mothCaught' | 'mothMissed', x: number, z: number) => void;
  groundAt: (x: number, z: number) => number | undefined;
  /** Whether the player has the net. */
  hasNet: () => boolean;
  facing: () => number;
  /** Turns the player this way and swings the net in their hand. */
  swing: (facing: number) => void;
  /** Somebody else swings theirs. */
  swingOther: (id: string) => void;
  whereIs: (id: string) => { x: number; y: number; z: number } | undefined;
  ask: (facing: number) => void;
}

/**
 * The moths of Mothwick Wood, and catching them. The room says which there
 * are; both work out where each is from its seed. A ring lies under the moth
 * a swing would go for, and is bright while the net would reach it. The page
 * swings at once and the room says what was in the net.
 */
export class Moths {
  readonly group = new THREE.Group();
  private readonly moths = new Map<string, Flying>();
  /** Those the room told of before their models were here. */
  private waiting: MothSeen[] = [];
  private readonly ring = new AimMark();
  private readonly random = createRandom(59);
  private seconds = 0;
  private swungAt = Number.NEGATIVE_INFINITY;
  /** A swing of the player's own that the room has not answered. */
  private mayMiss: number | undefined;
  private readonly at = new THREE.Vector3();
  private readonly player = new THREE.Vector3();

  constructor(private readonly options: MothsOptions) {
    this.group.name = 'moths';
    this.group.add(this.ring.mesh);
  }

  /** How many are about, for tests. */
  get about(): { id: string; kind: MothId; x: number; z: number }[] {
    return [...this.moths.values()]
      .filter(({ end }) => !end)
      .map(({ seen: { id, kind }, root: { position } }) => ({
        id,
        kind,
        x: position.x,
        z: position.z,
      }));
  }

  private get isReady(): boolean {
    const { models } = this.options;
    return models.has('moth-body') && models.holds('islet-mothwick-wood');
  }

  /** All that are about, or some that have come or been startled. */
  hear(moths: readonly MothSeen[], isAll: boolean): void {
    if (isAll) this.clear();
    for (const seen of moths) {
      const at = clock() - seen.ago;
      const known = this.moths.get(seen.id);
      if (known) {
        // Startled: off to another lamp, quicker in the wing.
        known.seen = seen;
        known.at = at;
        known.beat += 0.4;
        this.dust(known.root.position, seen.kind, 4);
      } else if (this.isReady) this.put(seen, at);
      else this.waiting.push({ ...seen, ago: at });
    }
  }

  private put(seen: MothSeen, at: number): void {
    const { models, rules } = this.options;
    const kind = Math.max(
      0,
      rules.kinds.findIndex(({ id }) => id === seen.kind),
    );
    const root = new THREE.Group();
    const left = models.spawn('moth-wing', kind);
    const right = new THREE.Group();
    right.add(models.spawn('moth-wing', kind));
    right.scale.x = -1;
    root.add(models.spawn('moth-body', kind), left, right);
    root.scale.setScalar(SIZE);
    this.group.add(root);
    const beat = this.random() * 3;
    this.moths.set(seen.id, { seen, at, root, left, right, beat, was: new THREE.Vector3() });
  }

  /** Gone: into the net of `by`, or out of the wood. */
  gone(ids: readonly string[], by: string | undefined): void {
    this.waiting = this.waiting.filter(({ id }) => !ids.includes(id));
    for (const id of ids) {
      const moth = this.moths.get(id);
      if (!moth) continue;
      moth.end = { at: this.seconds, by };
      if (by !== undefined) this.dust(moth.root.position, moth.seen.kind, 18);
    }
  }

  /** The room says that the player's own swing caught something. */
  caught(): void {
    this.mayMiss = undefined;
    this.options.sound('mothCaught', this.player.x, this.player.z);
  }

  swung(by: string): void {
    this.options.swingOther(by);
    const at = this.options.whereIs(by);
    if (at) this.options.sound('netSwing', at.x, at.z);
  }

  clear(): void {
    for (const { root } of this.moths.values()) root.removeFromParent();
    this.moths.clear();
    this.waiting = [];
    this.ring.hide();
  }

  /** The moth a swing would go for: the nearest to the way the player faces, of those close by. */
  private aim(within: number): { moth: Flying; away: number; facing: number } | undefined {
    const { x, z } = this.player;
    return [...this.moths.values()]
      .filter(({ end }) => !end)
      .map((moth) => {
        const { position } = moth.root;
        const facing = Math.atan2(position.x - x, position.z - z);
        return { moth, away: Math.hypot(position.x - x, position.z - z), facing };
      })
      .filter(({ away }) => away <= within)
      .sort((a, b) => a.away - b.away)[0];
  }

  use(): TrapUse | undefined {
    if (!this.options.hasNet() || !this.aim(OFFERS_WITHIN)) return undefined;
    return { label: 'Swing the net', away: 1.4, use: () => this.swing() };
  }

  private swing(): void {
    const { rules, facing, swing, ask, sound } = this.options;
    if (this.seconds - this.swungAt < rules.rests) return;
    this.swungAt = this.seconds;
    // On a phone nobody can face a thing as small as a moth: the body turns to it by itself.
    const way = this.aim(rules.reach + 0.8)?.facing ?? facing();
    swing(way);
    ask(way);
    sound('netSwing', this.player.x, this.player.z);
    this.mayMiss = this.seconds;
  }

  private dust(at: THREE.Vector3, kind: MothId, count: number): void {
    const { sparks, rules } = this.options;
    const colors = rules.kinds.find(({ id }) => id === kind)?.colors ?? [0xffffff];
    const ramp = colors.map((hex) => new THREE.Color(hex));
    for (let i = 0; i < sparks.howMany(count); i++) {
      const way = this.random() * Math.PI * 2;
      const push = 0.4 + this.random() * (count > 10 ? 1.5 : 0.5);
      sparks.add({
        x: at.x + (this.random() - 0.5) * 0.3,
        y: at.y + (this.random() - 0.5) * 0.2,
        z: at.z + (this.random() - 0.5) * 0.3,
        vx: Math.cos(way) * push,
        vy: 0.3 + this.random() * 0.8,
        vz: Math.sin(way) * push,
        gravity: 0.7,
        drag: 0.9,
        life: 0.7 + this.random() * 0.7,
        ramp,
        shapes: count > 10 && i % 3 === 0 ? ['star', 'plus', 'dot'] : ['plus', 'dot', 'dot'],
      });
    }
  }

  update(seconds: number, delta: number, player: THREE.Vector3): void {
    this.seconds = seconds;
    this.player.copy(player);
    const { rules, groundAt, hasNet, sound } = this.options;
    const [lamp] = rules.lamps;
    this.group.visible =
      lamp !== undefined && Math.hypot(lamp.x - player.x, lamp.z - player.z) < SEEN_WITHIN;
    if (!this.group.visible) return;
    if (this.waiting.length > 0 && this.isReady) {
      for (const { ago: at, ...seen } of this.waiting.splice(0)) this.put({ ...seen, ago: 0 }, at);
    }
    for (const [id, moth] of this.moths) this.move(id, moth, delta);
    // Nothing in the net: said once the room has had the time to say otherwise.
    if (this.mayMiss !== undefined && seconds - this.mayMiss > 0.45) {
      this.mayMiss = undefined;
      sound('mothMissed', player.x, player.z);
    }
    const aimed = hasNet() ? this.aim(OFFERS_WITHIN) : undefined;
    if (!aimed) {
      this.ring.hide();
      return;
    }
    const { position } = aimed.moth.root;
    const inReach = netTakes(rules, { ...this.flat(player), facing: aimed.facing }, position);
    const ground = groundAt(position.x, position.z) ?? player.y;
    this.ring.show(position.x, ground + RING, position.z, true);
    this.ring.mesh.scale.setScalar(inReach ? 1.35 : 0.7);
  }

  private flat = ({ x, z }: THREE.Vector3): { x: number; z: number } => ({ x, z });

  private move(id: string, moth: Flying, delta: number): void {
    const { rules, whereIs } = this.options;
    const { seen, root, left, right, end } = moth;
    moth.beat += delta * BEATS;
    // Quick up and slow down, and a rest with the wings out now and then: a soft, heavy flight.
    const part = moth.beat % 1;
    const lift = part < 0.35 ? part / 0.35 : 1 - (part - 0.35) / 0.65;
    const rests = Math.floor(moth.beat) % 5 === 4;
    const angle = rests ? 0.12 : DOWN + (UP - DOWN) * lift;
    left.rotation.z = angle;
    right.rotation.z = -angle;
    if (end) {
      const since = this.seconds - end.at;
      const by = end.by === undefined ? undefined : whereIs(end.by);
      if (since > (by ? JARRED : LEAVES)) {
        root.removeFromParent();
        this.moths.delete(id);
        return;
      }
      if (by) {
        const share = since / JARRED;
        root.position.lerp(this.at.set(by.x, by.y + 0.9, by.z), share * share);
        root.scale.setScalar(SIZE * Math.max(0.15, 1 - share));
      } else root.position.y += delta * 2.2;
      return;
    }
    const spot = mothAt(rules, seen, clock() - moth.at);
    moth.was.copy(root.position);
    root.position.set(spot.x, rules.y + spot.up + (rests ? -0.03 : lift * 0.07), spot.z);
    const dx = root.position.x - moth.was.x;
    const dz = root.position.z - moth.was.z;
    if (Math.hypot(dx, dz) > 0.002) {
      const way = Math.atan2(dx, dz);
      const turn = Math.atan2(Math.sin(way - root.rotation.y), Math.cos(way - root.rotation.y));
      root.rotation.y += turn * Math.min(1, delta * 6);
      root.rotation.x = -0.25;
    }
  }
}
