import type { Boat, SeaBoss } from '@fishly/content';
import type { SeaWave } from '@fishly/content/secret';
import { Trail } from '../playtest/course.ts';
import { hookAt, towed } from '../playtest/tow.ts';
import { DRIFT, type Pose, type Sailing } from '../sail.ts';
import type { BossEvent, BossFighter, Place } from './fight.ts';
import type { BossGround, GroundTools } from './ground.ts';
import { type Laid, type Mark, mostMarks, type Spot, shuffled } from './marks.ts';
import {
  foamReaches,
  lapOf,
  lineOf,
  offTheFoam,
  onItsWay,
  onSeaWall,
  onSeaWater,
  type Swim,
  seaAt,
  speedAt,
  swumBy,
  towOf,
} from './seaWay.ts';

const STEP = 0.05;
/** Its speed is told of at least this often, so that pages keep to the room's clock, in seconds. */
const TELLS = 2;
/** And changes no oftener than this. */
const CHANGES = 1.2;
/** Seconds a line may be far too long before it comes off. */
const TOO_LONG = 1.5;
/** Seconds that all must have been towed before splinters come up in their way. */
const PULLED = 3;
/** Seconds from the last strike until it can be hooked again. */
const STILL = 1.6;
/** Bolts of a row, the seconds between two of them, and the metres. */
const ROW = 5;
const WALKS = 0.4;
const APART = 6.2;
/** Seconds from the first wave of a pair to the second, and how far that may come from another side. */
const AGAIN = 5;
const ASIDE = 1.1;
/** Seconds between two rounds of splashes on the wall. */
const SPLASHED = 3;
/** There a second splash comes so many seconds after the first, and so many metres beside it. */
const SPLASHES = 1.5;
const SPLASH = 3;
/** The middles of two rounds keep this far apart. */
const CLEAR = 8;

interface Boating {
  id: string;
  boat: Boat;
  at: Pose;
  trail: Trail;
  manned: boolean;
  slot: number | undefined;
  longSince: number | undefined;
}

/**
 * The Weatherback's: the sea. It swims an oval, and tows every boat with a
 * line on it, whose helm leans out of the way of what comes up ahead. Loose,
 * it brings waves that a bow has to meet and lightning that walks. Whoever has
 * no boat stands on the wall: a line from there reaches it anywhere, and forks
 * and a bell do their part.
 */
export class SeaGround implements BossGround {
  readonly strikesOnLine = true;
  private readonly tools: GroundTools<SeaBoss>;
  private swim: Swim | undefined;
  private toldAt = Number.NEGATIVE_INFINITY;
  private readonly boats = new Map<string, Boating>();
  private isUp = false;
  private upSince = 0;
  private nextPoints = 0;
  private wavesLeft = 0;
  private wave = 0;
  private nextWaveAt = 0;
  private nextSplashAt = 0;
  private stillAt: number | undefined;
  private now = 0;
  /** The forks a bolt is coming down by, and until when. */
  private hot: { forks: Set<number>; until: number } = { forks: new Set(), until: 0 };
  /** Waves on their way: when they go over the middle, and whether the bell was rung for them. */
  private foams: { id: number; at: number; rung: boolean }[] = [];

  constructor(tools: GroundTools<SeaBoss>) {
    this.tools = tools;
  }

  holds(spot: Place): boolean {
    const { boss } = this.tools;
    return spot.boat ? onSeaWater(boss, spot) : onSeaWall(boss, spot);
  }

  isHit(mark: Mark, spot: Place): boolean {
    const { foam } = this.tools.boss;
    if (mark.kind === 'foam') {
      if (!spot.boat) return false;
      const isRung = this.foams.some(({ id, rung }) => id === mark.id && rung);
      return offTheFoam(mark, spot.boat.at.facing) > (isRung ? foam.rung : foam.within);
    }
    // A round on the wall is for whoever stands there, and one on the water for boats.
    if ((mark.kind === 'circle') === (spot.boat !== undefined)) return false;
    const at = spot.boat?.at ?? spot;
    return Math.hypot(at.x - mark.x, at.z - mark.z) <= mark.size;
  }

  later(mark: Mark, one?: BossFighter): number {
    const { boss } = this.tools;
    if (mark.kind !== 'foam') return 0;
    return one ? foamReaches(boss, mark, one.boat?.at ?? one) : boss.foam.span / boss.foam.speed;
  }

  /** Whoever rides along could not have steered clear: a flame is the helm's to lose. */
  spares({ boat }: BossFighter): boolean {
    return boat !== undefined && !boat.helm;
  }

  keep({ boat }: BossFighter, now: number): void {
    if (!boat) return;
    const known = this.boats.get(boat.id);
    if (known) {
      Object.assign(known, { boat: boat.boat, at: boat.at, manned: boat.manned });
      known.trail.push(now, boat.at);
      return;
    }
    const trail = new Trail();
    trail.push(now, boat.at);
    const { id, at, manned } = boat;
    this.boats.set(id, {
      id,
      boat: boat.boat,
      at,
      manned,
      trail,
      slot: undefined,
      longSince: undefined,
    });
  }

  // -------------------------------------------------------------- the line

  mayCast({ boat, x, z }: BossFighter): boolean {
    if (!boat) return true;
    // With nobody at its wheel a boat cannot follow.
    if (!boat.manned) return false;
    const head = this.headAt();
    return Math.hypot(head.x - x, head.z - z) <= this.tools.boss.tow.reach;
  }

  took({ boat }: BossFighter): void {
    const own = boat && this.boats.get(boat.id);
    if (!own || own.slot !== undefined) return;
    const taken = new Set([...this.boats.values()].map(({ slot }) => slot));
    const each = this.tools.boss.tow.hooks.length;
    const far = (slot: number): number => {
      const hook = this.hookOf(slot, this.now);
      return hook ? Math.hypot(hook.x - own.at.x, hook.z - own.at.z) : 0;
    };
    // The nearest free place in the first row that has one.
    for (let row = 0; own.slot === undefined; row++) {
      const places = Array.from({ length: each }, (_, i) => row * each + i);
      own.slot = places.filter((slot) => !taken.has(slot)).sort((a, b) => far(a) - far(b))[0];
    }
    own.longSince = undefined;
    this.tools.say(this.towing());
  }

  private hookOf(slot: number, moment: number) {
    const { swim } = this;
    const { boss } = this.tools;
    if (!swim) return undefined;
    return hookAt(boss.tow, lineOf(boss, slot).hook, (at) => seaAt(boss, swim, at), moment);
  }

  tows(boat: string): boolean {
    return this.boats.get(boat)?.slot !== undefined;
  }

  headAt(): Spot {
    const { boss } = this.tools;
    const { x, z } = this.swim ? seaAt(boss, this.swim, this.now) : onItsWay(boss, 0);
    return { x, z };
  }

  hook(): void {
    this.isUp = true;
    this.upSince = this.now;
    this.nextPoints = this.now + PULLED;
    this.hot.forks.clear();
  }

  // -------------------------------------------------------------- time

  tick(now: number): void {
    this.now = now;
    const { boss } = this.tools;
    if (!this.swim) {
      // It comes round from the far side, and is off the wall when it is there.
      const { comes } = boss.tow.speeds;
      const gone = lapOf(boss) * 0.97 - comes * boss.seconds.entrance;
      this.swim = { at: now, gone, was: comes, speed: comes };
      this.tellSwim(now);
    }
    this.lines(now);
    if (this.isUp) {
      this.goOn(this.pace(now), now);
      this.points(now);
    }
    if (now - this.toldAt >= TELLS) this.tellSwim(now);
  }

  /** How fast it goes with so many on: it looks round for whoever has let go. */
  private pace(now: number): number {
    const { waits, tows } = this.tools.boss.tow.speeds;
    const standing = this.tools.standing();
    // It gives everybody a moment to throw before it is off.
    if (standing.length === 0 || now - this.upSince < 1.5) return waits;
    const on = standing.filter(({ id }) => this.tools.hasLine(id)).length / standing.length;
    return waits + (tows - waits) * Math.min(1, on * 1.25);
  }

  private goOn(speed: number, now: number): void {
    const { swim } = this;
    if (!swim || Math.abs(speed - swim.speed) < 0.3 || now - swim.at < CHANGES) return;
    this.swim = { at: now, gone: swumBy(swim, now), was: speedAt(swim, now), speed };
    this.tellSwim(now);
  }

  private tellSwim(now: number): void {
    if (!this.swim) return;
    this.toldAt = now;
    this.tools.say({ type: 'swims', now, swim: this.swim });
  }

  private towing(): BossEvent {
    const boats = [...this.boats.values()].flatMap(({ id, slot }) =>
      slot === undefined ? [] : [{ id, slot }],
    );
    return { type: 'tows', boats };
  }

  news(): BossEvent[] {
    const { swim, now } = this;
    return swim ? [{ type: 'swims', now, swim }, this.towing()] : [];
  }

  /** Boats nobody has a line from any more are let go, and so are those that do not come along. */
  private lines(now: number): void {
    const { boss } = this.tools;
    const held = new Map<string, string[]>();
    for (const { id, boat } of this.tools.standing()) {
      if (!boat || !this.tools.hasLine(id)) continue;
      held.set(boat.id, [...(held.get(boat.id) ?? []), id]);
    }
    let changed = false;
    for (const own of this.boats.values()) {
      if (own.slot === undefined) continue;
      const hands = held.get(own.id) ?? [];
      if (hands.length > 0) {
        const hook = this.hookOf(own.slot, now);
        const far = hook ? Math.hypot(hook.x - own.at.x, hook.z - own.at.z) : 0;
        const most = Math.max(lineOf(boss, own.slot).line + boss.tow.parts, boss.tow.reach + 12);
        if (far <= most) own.longSince = undefined;
        else own.longSince ??= now;
        const isLost = own.longSince !== undefined && now - own.longSince > TOO_LONG;
        if (!isLost && own.manned) continue;
        for (const id of hands) this.tools.letGo(id);
      }
      own.slot = undefined;
      own.longSince = undefined;
      changed = true;
    }
    if (changed) this.tools.say(this.towing());
  }

  /** Splinters of the crown come up where towed boats would be if nobody leant on their wheels. */
  private points(now: number): void {
    const { tools, swim } = this;
    const { boss } = tools;
    if (!swim || now < this.nextPoints) return;
    if (speedAt(swim, now) < boss.tow.speeds.tows * 0.6) return;
    this.nextPoints = now + boss.tow.points * (0.8 + tools.random() * 0.4);
    const until = now + tools.warning('point');
    const laid: Laid[] = [];
    for (const own of shuffled(tools.random, [...this.boats.values()])) {
      if (own.slot === undefined || laid.length >= mostMarks(this.boats.size)) continue;
      const at = this.driftsTo(own, own.slot, now, until);
      if (!at || !onSeaWater(boss, at)) continue;
      if (laid.some(({ x, z }) => Math.hypot(x - at.x, z - at.z) < CLEAR)) continue;
      laid.push(this.round('point', at));
    }
    if (laid.length > 0) tools.lay(now, laid);
  }

  /** Where a towed boat gets to by a moment if nobody touches its wheel. */
  private driftsTo(own: Boating, slot: number, now: number, until: number): Spot | undefined {
    const before = own.trail.at(now - 0.5);
    if (!before) return undefined;
    const { rules } = towOf(this.tools.boss, slot);
    let going: Sailing = {
      ...own.at,
      vx: (own.at.x - before.x) / 0.5,
      vz: (own.at.z - before.z) / 0.5,
      spin: 0,
    };
    for (let t = now; t < until; t += STEP) {
      const hook = this.hookOf(slot, t);
      if (hook) going = towed(rules, own.boat, going, DRIFT, hook, STEP);
    }
    return { x: going.x, z: going.z };
  }

  // -------------------------------------------------------------- loose

  phase(): void {
    this.wave = 0;
  }

  breakLoose(now: number): void {
    const { tools } = this;
    this.isUp = false;
    this.stillAt = undefined;
    this.foams = [];
    this.wavesLeft = tools.phase().count;
    this.nextWaveAt = now + tools.secret.firstStrike;
    this.nextSplashAt = this.nextWaveAt;
    const { swim } = this;
    if (!swim) return;
    const { loose } = tools.boss.tow.speeds;
    this.swim = { at: now, gone: swumBy(swim, now), was: speedAt(swim, now), speed: loose };
    this.tellSwim(now);
  }

  strike(now: number): boolean {
    if (this.stillAt !== undefined) return now >= this.stillAt;
    const { tools } = this;
    if (now >= this.nextSplashAt) {
      this.nextSplashAt = now + SPLASHED;
      const laid = this.onWall();
      if (laid.length > 0) tools.lay(now, laid);
    }
    if (now < this.nextWaveAt) return false;
    if (this.wavesLeft <= 0) {
      this.stillAt = now + STILL;
      return false;
    }
    this.wavesLeft--;
    const { waves, every } = tools.phase();
    const kind = (waves as readonly SeaWave[])[this.wave++ % waves.length];
    const isFoam = kind === 'foam' || kind === 'twice';
    const hands = tools.standing().filter(({ boat }) => boat === undefined).length;
    if (hands > 0) this.heat(hands);
    const laid = isFoam ? this.foam(kind === 'twice') : this.lightning(kind === 'walk');
    for (const { id, kind, lands } of tools.lay(now, laid)) {
      if (kind === 'foam') this.foams.push({ id, at: now + lands, rung: false });
    }
    // A wave has to have gone by everybody before anything else is asked of them.
    const passes = isFoam ? this.farthest(laid[0]) : 0;
    const last = Math.max(0, ...laid.map(({ lands }) => lands)) + passes;
    this.nextWaveAt = now + Math.max(every, last + 0.7);
    return false;
  }

  private afloat(): BossFighter[] {
    return this.tools.standing().filter(({ boat }) => boat !== undefined);
  }

  /** Seconds until a wave has gone by the last of them. */
  private farthest(foam: Laid | undefined): number {
    if (!foam) return 0;
    const { boss } = this.tools;
    return Math.max(0, ...this.afloat().map((one) => foamReaches(boss, foam, one)));
  }

  private foam(twice: boolean): Laid[] {
    const { tools } = this;
    const { boss, random } = tools;
    const boats = this.afloat();
    const head = this.headAt();
    const mean = (of: (spot: Spot) => number): number =>
      boats.length === 0 ? of(head) : boats.reduce((sum, one) => sum + of(one), 0) / boats.length;
    const [x, z] = [mean((spot) => spot.x), mean((spot) => spot.z)];
    const angle = random() * Math.PI * 2;
    const warning = tools.warning('foam');
    const one = { kind: 'foam' as const, x, z, size: boss.marks.foam.size, warning };
    const first = { ...one, angle, lands: warning };
    if (!twice) return [first];
    const side = random() < 0.5 ? -ASIDE : ASIDE;
    return [first, { ...one, angle: angle + side, lands: warning + AGAIN }];
  }

  /** Lightning: one bolt for each boat it picks, or a row that walks through where one is. */
  private lightning(walks: boolean): Laid[] {
    const { tools } = this;
    const { random } = tools;
    const most = mostMarks(tools.counted());
    const laid: Laid[] = [];
    const add = (kind: 'bolt' | 'circle', spot: Spot, later = 0): void => {
      const isFree = laid.every(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) >= CLEAR / 2);
      if (isFree) laid.push(this.round(kind, spot, later));
    };
    const boats = shuffled(random, this.afloat()).slice(0, walks ? 2 : most);
    for (const { x, z } of boats) {
      if (!walks) {
        add('bolt', { x, z });
        continue;
      }
      const angle = random() * Math.PI * 2;
      for (let i = 0; i < ROW; i++) {
        const on = (i - (ROW - 1) / 2) * APART;
        add('bolt', { x: x + Math.sin(angle) * on, z: z + Math.cos(angle) * on }, i * WALKS);
      }
    }
    // With nobody to strike at, it strikes about itself.
    if (laid.length === 0 && boats.length === 0) add('bolt', this.headAt());
    return laid;
  }

  // -------------------------------------------------------------- the wall

  /** What comes down on the wall all the while it is loose: where some stand, and once more where they would step to. */
  private onWall(): Laid[] {
    const { random, boss } = this.tools;
    const wall = this.tools.standing().filter(({ boat }) => boat === undefined);
    if (wall.length === 0) return [];
    const laid: Laid[] = [];
    for (const { x, z } of shuffled(random, wall).slice(0, mostMarks(wall.length))) {
      const angle = random() * Math.PI * 2;
      const [far, size] = [SPLASH, boss.marks.circle.size];
      const spots = [0, 1, 2].map((i) => {
        const turn = angle + (i * Math.PI * 2) / 3;
        return { x: x + Math.sin(turn) * far, z: z + Math.cos(turn) * far };
      });
      const next = spots.find((spot) => onSeaWall(boss, spot));
      for (const [spot, later] of [
        [{ x, z }, 0],
        [next, SPLASHES],
      ] as const) {
        const isFree = spot && laid.every((o) => Math.hypot(o.x - spot.x, o.z - spot.z) > size);
        if (isFree) laid.push(this.round('circle', spot, later));
      }
    }
    return laid;
  }

  /** Some of the forks begin to hum: whoever holds one up in time catches a bolt with it. */
  private heat(hands: number): void {
    const { tools, now } = this;
    const { forks } = tools.boss;
    const count = Math.min(forks.at.length, Math.ceil(hands / 2));
    const hot = shuffled(
      tools.random,
      forks.at.map((_, i) => i),
    ).slice(0, count);
    this.hot = { forks: new Set(hot), until: now + forks.each };
    tools.say({ type: 'forks', hot, seconds: forks.each });
  }

  work(one: BossFighter, what: 'fork' | 'ring', now: number): void {
    if (one.boat) return;
    const { tools } = this;
    const { forks, bell, foam } = tools.boss;
    const isBy = (x: number, z: number, reach: number): boolean =>
      Math.hypot(one.x - x, one.z - z) <= reach + 0.5;
    if (what === 'ring') {
      if (!isBy(bell.x, bell.z, bell.reach)) return;
      // Its first edge is a while ahead of its middle: rung as it comes in is in time.
      const next = this.foams.find(({ at, rung }) => !rung && now < at);
      if (!next || now < next.at - bell.before - foam.span / foam.speed / 2) return;
      next.rung = true;
      tools.say({ type: 'rung', mark: next.id, by: one.id });
      return;
    }
    if (now > this.hot.until) return;
    for (const fork of this.hot.forks) {
      const [x, z] = forks.at[fork] ?? [0, 0];
      if (!isBy(x, z, forks.reach)) continue;
      this.hot.forks.delete(fork);
      tools.weaken(tools.phase().fork ?? 0);
      tools.say({ type: 'caught', fork, by: one.id });
      return;
    }
  }

  private round(kind: 'point' | 'bolt' | 'circle', { x, z }: Spot, later = 0): Laid {
    const warning = this.tools.warning(kind);
    const { size } = this.tools.boss.marks[kind];
    return { kind, x, z, angle: 0, size, lands: warning + later, warning };
  }
}
