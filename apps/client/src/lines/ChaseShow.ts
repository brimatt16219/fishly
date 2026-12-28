import type { ChaseRules } from '@fishly/content';
import {
  type Along,
  afterGate,
  type ChaseNow,
  closingIn,
  type Gate,
  gatesOf,
  LEAN_LATE,
  type LineTrack,
  type Verdict,
  verdictOf,
  type Way,
} from '@fishly/shared';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { ChaseHud } from './ChaseHud';

/** How far a raft goes to the side that it leans to, in metres, and how fast. */
const LEANS_OUT = 1.6;
const LEANS_RATE = 6;
/** Where the stone and the quick water lie, to either side of the middle. */
const STONE_AT = 2.1;
const QUICK_AT = 1.9;
/** From the middle of a raft to its stern and then his nose. */
const BEHIND = 4.6;
/** How far ahead of a stone the small ones are seen to go past it, and how many go. */
const FRY_FROM = 13;
const FRY = 7;
const STREAKS = 16;
const ON_DECK = 6;
/** Seconds that he is still seen once it is over. */
const FAREWELL = 6;
/** Seconds in which the words say what it is, and how it is done. */
const COMES = 6;
const TEACHES = 9;
/** No leg has more of them. */
const MOST_GATES = 6;

export interface ChaseShowOptions {
  models: ModelLibrary;
  rules: ChaseRules;
  track: LineTrack;
  lean: (way: Way, time: number) => void;
  splash: (x: number, z: number, droplets: number, power: number) => void;
  play: (effect: 'quick' | 'stone' | 'comes' | 'first' | 'passed') => void;
  isTouch: () => boolean;
}

/** One raft that is chased, as the room told of it and as it is now. */
export interface ChasedRaft {
  root: THREE.Object3D;
  along: Along;
  before: Along;
  chase: ChaseNow;
  /** Seconds of the chase that are over by now. */
  time: number;
}

interface Pike {
  root: THREE.Group;
  tail: THREE.Object3D;
  fin: THREE.Object3D;
}

interface Passed {
  time: number;
  how: Verdict;
}

/** To one side of the way, in the sea's metres: more than 0 is to the right. */
function aside(
  track: LineTrack,
  along: Along,
  right: number,
): { x: number; z: number; facing: number } {
  const { x, z, facing } = track.at(along);
  return { x: x - Math.cos(facing) * right, z: z + Math.sin(facing) * right, facing };
}

/**
 * The old pike behind a raft, as the page draws him: the stones and the quick water ahead,
 * everything that flees, and the bar over it. It works out how each stone went as the raft
 * comes by, so nothing waits for the room, which decides (`packages/shared/src/chase.ts`).
 */
export class ChaseShow {
  readonly group = new THREE.Group();
  readonly hud: ChaseHud;
  /** Where the player leans. */
  private way: Way = 0;
  private seed: number | undefined;
  private lead = 0;
  private shownLead = 0;
  private passed: Passed[] = [];
  private aboard = 0;
  private time = 0;
  private jolt = 0;
  private over: { isFirst: boolean; at: Along; since: number } | undefined;
  private own: ChasedRaft | undefined;
  private pikes: Pike[] = [];
  private stones: THREE.Object3D[][] = [];
  private quick: THREE.Object3D[] = [];
  private fry: THREE.Object3D[] = [];
  private deck: THREE.Object3D[] = [];
  private streaks: THREE.Object3D[] = [];
  private isBuilt = false;

  constructor(private readonly options: ChaseShowOptions) {
    this.group.name = 'chase';
    this.hud = new ChaseHud((way) => this.steer(way));
  }

  get isOn(): boolean {
    return this.own !== undefined;
  }

  /** What the player's keys or stick push to the side: more than 0 is right. */
  push(sideways: number): void {
    if (Math.abs(sideways) > 0.35) this.steer(sideways < 0 ? -1 : 1);
  }

  private steer(way: -1 | 1): void {
    if (!this.own || way === this.way) return;
    this.way = way;
    this.options.lean(way, this.time);
  }

  /** Where the raft leans, as far as this page can say: alone it need not wait to be told. */
  private leaning({ chase }: ChasedRaft): Way {
    return chase.riders <= 1 ? this.way : chase.way;
  }

  /** How far to the right a raft is drawn, `now` so far already. */
  sideOf(now: number, chase: ChaseNow | undefined, isOwn: boolean, delta: number): number {
    const way = isOwn && this.own ? this.leaning(this.own) : (chase?.way ?? 0);
    return now + (way * LEANS_OUT - now) * Math.min(1, delta * LEANS_RATE);
  }

  /** The raft that the player is on goes on. `raft` is nothing while nothing is behind it. */
  walk(raft: ChasedRaft | undefined, delta: number): void {
    const { track, rules, play } = this.options;
    this.own = raft;
    if (!raft) {
      this.seed = undefined;
      return;
    }
    const { chase, along, before, time } = raft;
    if (this.seed !== chase.seed) {
      this.seed = chase.seed;
      this.way = 0;
      this.passed = [];
      this.aboard = chase.aboard;
      this.shownLead = chase.lead;
      this.over = undefined;
      play('comes');
    } else {
      const has = (leg: number, from: number, to: number): void => {
        for (const gate of gatesOf(track, rules, chase.seed, leg)) {
          if (gate.s > from && gate.s <= to) this.pass(raft, gate, { leg, s: gate.s });
        }
      };
      if (before.leg === along.leg) has(along.leg, before.s, along.s);
      else {
        has(before.leg, before.s, Number.POSITIVE_INFINITY);
        has(along.leg, 0, along.s);
      }
    }
    this.time = time;
    this.passed = this.passed.filter((one) => one.time > chase.time - LEAN_LATE);
    this.lead = this.passed.reduce(
      (lead, { how }) => afterGate(rules, lead, how),
      chase.lead - closingIn(track, rules, along.leg) * Math.max(0, time - chase.time),
    );
    this.shownLead += (this.lead - this.shownLead) * Math.min(1, delta * 4);
    this.jolt = Math.max(0, this.jolt - delta * 2.5);
  }

  private pass(raft: ChasedRaft, gate: Gate, at: Along): void {
    const { track, splash, play } = this.options;
    const how = verdictOf(gate, this.leaning(raft));
    this.passed.push({ how, time: raft.time });
    const bow = aside(track, { leg: at.leg, s: at.s + 1.5 }, this.leaning(raft) * LEANS_OUT);
    if (how === 'quick') {
      this.aboard++;
      splash(bow.x, bow.z, 6, 1);
      play('quick');
    } else if (how === 'stone') {
      this.jolt = 1;
      splash(bow.x, bow.z, 22, 2.2);
      play('stone');
    }
  }

  /** It is over. He is seen to go, in one way or the other. */
  end(isFirst: boolean, at: Along, seconds: number): void {
    this.over = { isFirst, at: { ...at }, since: seconds };
    this.options.play(isFirst ? 'first' : 'passed');
  }

  forget(): void {
    this.own = undefined;
    this.over = undefined;
    this.seed = undefined;
  }

  /** How a raft shakes as it runs into a stone, about its length and in height. */
  get shake(): number {
    return this.jolt > 0 ? Math.sin(this.jolt * 24) * this.jolt : 0;
  }

  /** The way to look while it lasts: down the river. */
  get looksAlong(): boolean {
    return this.own !== undefined;
  }

  // ------------------------------------------------------------ drawing

  private build(): void {
    if (this.isBuilt) return;
    this.isBuilt = true;
    const { models } = this.options;
    const many = (count: number, name: string, variants = 1): THREE.Object3D[] =>
      Array.from({ length: count }, (_, i) => {
        const one = models.spawn(name, i % variants);
        one.visible = false;
        this.group.add(one);
        return one;
      });
    this.pikes = Array.from({ length: 2 }, () => {
      const root = models.spawn('old-pike');
      const [tail, fin] = [models.spawn('old-pike-tail'), models.spawn('old-pike-fin')];
      tail.position.set(0, 0.02, -1.85);
      fin.position.set(0, 0.42, -0.95);
      root.add(tail, fin);
      root.visible = false;
      this.group.add(root);
      return { root, tail, fin };
    });
    this.stones = Array.from({ length: MOST_GATES }, () => {
      const kinds = [0, 1, 2].map((kind) => models.spawn('lw-midstream', kind));
      for (const one of kinds) one.visible = false;
      this.group.add(...kinds);
      return kinds;
    });
    this.quick = many(MOST_GATES, 'lw-quick');
    this.fry = many(FRY, 'lw-fry', 2);
    this.deck = many(ON_DECK, 'lw-fry', 2);
    this.streaks = many(STREAKS, 'lw-foam', 2);
  }

  update(seconds: number, others: readonly ChasedRaft[], top: number): void {
    const { own, over } = this;
    if (own || over || others.length > 0) this.build();
    this.showBar(top);
    if (!this.isBuilt) return;
    this.drawRiver(seconds);
    this.drawFry(seconds);
    const [first, second] = this.pikes;
    if (first) {
      if (own) this.swim(first, own.along, this.shownLead, seconds);
      else if (over && seconds - over.since < FAREWELL) this.farewell(first, over, seconds);
      else {
        first.root.visible = false;
        this.over = undefined;
      }
    }
    const [other] = others;
    if (second) {
      if (other) this.swim(second, other.along, other.chase.lead, seconds);
      else second.root.visible = false;
    }
  }

  private showBar(top: number): void {
    const { own, options } = this;
    const { track, rules } = options;
    if (!own) {
      this.hud.update(undefined, 0, top);
      return;
    }
    const from = track.indexOf(rules.from.leg);
    const to = track.indexOf(rules.to);
    // How far it is, by the legs that they go through on the way they are going.
    let [all, done] = [0, 0];
    for (let leg: number | undefined = from; leg !== undefined && leg < to; ) {
      const long = track.long(leg);
      if (leg < own.along.leg) done += long;
      else if (leg === own.along.leg) done += own.along.s;
      all += long;
      // Two arms and two rooms of a fork are as long as each other, or nearly.
      leg = track.after(leg, 0);
    }
    const { how, howTouch, comes } = rules.words;
    const words =
      this.time < TEACHES
        ? options.isTouch()
          ? howTouch
          : how
        : this.lead < 4
          ? 'He has the pot plant in his eye!'
          : '';
    this.hud.update(
      {
        lead: this.shownLead / rules.most,
        along: done / all,
        name: this.time < COMES ? comes : '',
        words,
      },
      this.leaning(own),
      top,
    );
  }

  private drawRiver(seconds: number): void {
    const { own, options } = this;
    const { track, rules } = options;
    const gates = own ? gatesOf(track, rules, own.chase.seed, own.along.leg) : [];
    this.stones.forEach((kinds, i) => {
      const gate = gates[i];
      const quick = this.quick[i];
      const kind = own ? Math.abs(own.chase.seed + own.along.leg + i) % 3 : 0;
      kinds.forEach((one, k) => {
        one.visible = gate !== undefined && !gate.fork && k === kind;
      });
      if (quick) quick.visible = gate !== undefined;
      if (!own || !gate || !quick) return;
      const { leg } = own.along;
      // Where the river parts, the arrows stand well before it.
      const at = gate.fork ? gate.s - 3 : gate.s;
      const flow = (seconds * 1.6) % 0.9;
      const white = aside(track, { leg, s: at - 1 + flow }, gate.side * QUICK_AT);
      quick.position.set(white.x, 0.05, white.z);
      quick.rotation.y = white.facing;
      const stone = aside(track, { leg, s: at }, -gate.side * STONE_AT);
      for (const one of kinds) {
        one.position.set(stone.x, 0, stone.z);
        one.rotation.y = stone.facing;
      }
    });
    this.streaks.forEach((streak, i) => {
      streak.visible = own !== undefined;
      if (!own) return;
      const { leg, s } = own.along;
      // They stand still in the river, or nearly, and the raft goes by them.
      const every = 34 / STREAKS;
      const far = (((i * every + seconds * 1.5 - s) % 34) + 34) % 34;
      const across = (((i * 7) % 11) / 10 - 0.5) * 6.4;
      const { x, z, facing } = aside(track, { leg, s: s - 10 + far }, across);
      streak.position.set(x, 0.04, z);
      streak.rotation.y = facing;
    });
  }

  /** What the raft comes to next. */
  get next(): Gate | undefined {
    const { own } = this;
    if (!own) return undefined;
    const { track, rules } = this.options;
    const gates = gatesOf(track, rules, own.chase.seed, own.along.leg);
    return gates.find(({ s }) => s > own.along.s - 1);
  }

  private drawFry(seconds: number): void {
    const { own, options } = this;
    const { track } = options;
    const { next } = this;
    this.fry.forEach((one, k) => {
      one.visible = own !== undefined;
      if (!own) return;
      const { leg, s } = own.along;
      // They run ahead of the raft, all to the side where the water is quick.
      const t = (seconds * 0.9 + k / FRY) % 1;
      const from = next ? Math.max(s + 1.5, next.s - FRY_FROM) : s + 1.5;
      const at = from + t * (next ? next.s + 3 - from : 8);
      const across = next ? next.side * QUICK_AT * Math.min(1, t * 2.2) : 0;
      const spot = aside(track, { leg, s: at }, across + Math.sin(k * 5) * 0.5);
      const hop = (t * 4 + k * 0.37) % 1;
      one.visible = hop < 0.86;
      one.position.set(spot.x, Math.sin(Math.min(1, hop / 0.86) * Math.PI) * 0.95 - 0.1, spot.z);
      one.rotation.set((hop - 0.43) * 1.9, spot.facing, 0);
    });
    const count = own ? Math.min(ON_DECK, this.aboard) : 0;
    this.deck.forEach((one, i) => {
      one.visible = i < count;
      if (!own || i >= count) return;
      const beat = Math.abs(Math.sin(seconds * 7 + i * 1.9));
      const spot = new THREE.Vector3(((i % 3) - 1) * 0.95, 0.48 + beat * 0.22, i < 3 ? 1.3 : -1.1);
      own.root.updateMatrixWorld();
      one.position.copy(own.root.localToWorld(spot));
      one.rotation.set(0, i * 2.2 + Math.floor(seconds * 2 + i) * 0.7, 1.35);
    });
  }

  /** He comes on behind: more of him over the water the nearer he is. */
  private swim({ root, tail, fin }: Pike, along: Along, lead: number, seconds: number): void {
    const { track, splash } = this.options;
    const behind = Math.max(0, lead) + BEHIND;
    const sway = Math.sin(seconds * 2.3) * 0.5;
    const { x, z, facing } = aside(track, { leg: along.leg, s: along.s - behind }, sway);
    const isNear = lead < 6;
    root.visible = true;
    root.scale.setScalar(1.35);
    root.position.set(x, -0.1 + (isNear ? 0.16 : 0) + Math.sin(seconds * 5) * 0.08, z);
    root.rotation.set(Math.sin(seconds * 5) * -0.07, facing + Math.cos(seconds * 2.3) * 0.12, 0);
    tail.rotation.y = Math.sin(seconds * 12) * 0.6;
    fin.rotation.set(0, 0, 0);
    // The bow wave of somebody in earnest.
    if (Math.random() < 0.25) {
      const nose = aside(track, { leg: along.leg, s: along.s - behind + 3 }, sway);
      splash(nose.x, nose.z, 3, 0.9);
    }
  }

  private farewell(
    { root, tail, fin }: Pike,
    { isFirst, at, since }: { isFirst: boolean; at: Along; since: number },
    seconds: number,
  ): void {
    const { track } = this.options;
    const t = seconds - since;
    root.visible = true;
    tail.rotation.y = Math.sin(seconds * (isFirst ? 3 : 9)) * 0.5;
    const down = Math.max(0, t - FAREWELL + 1.4) * 1.1;
    // First: he slows down, and looks at something else. Passed: he goes by on the left, and tips his fin.
    const ahead = isFirst ? -BEHIND - 1 + Math.min(t, 2) * 1.2 : -BEHIND + t * 3.4;
    const side = isFirst ? 0.4 : -3.3;
    const { x, z, facing } = aside(track, { leg: at.leg, s: at.s + ahead }, side);
    root.position.set(x, 0.02 - down + Math.sin(seconds * 3) * 0.05, z);
    const looksAway = isFirst ? Math.min(1, t / 1.5) * 1.2 : 0;
    root.rotation.set(0, facing + looksAway, 0);
    const tips = !isFirst && t > 1.2 && t < 4 ? Math.sin(((t - 1.2) / 2.8) * Math.PI * 2) ** 2 : 0;
    fin.rotation.set(0, 0, -tips * 1.15);
  }
}
