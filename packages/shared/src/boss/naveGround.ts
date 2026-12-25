import type { NaveBoss } from '@fishly/content';
import type { NaveWave } from '@fishly/content/secret';
import type { BossEvent, BossFighter, Place } from './fight.ts';
import type { BossGround, GroundTools } from './ground.ts';
import { type Laid, type Mark, mostMarks, type Spot, shuffled } from './marks.ts';
import {
  bankOf,
  depthOf,
  fromAisle,
  hasArrived,
  hearsToll,
  inHall,
  inItsHall,
  type NaveFloor,
  type NaveRope,
  type NaveSide,
  type NaveWalk,
  type NaveWater,
  type NaveWork,
  onNaveFloor,
  ropeEnd,
  staveAt,
  walkedTo,
} from './naveWay.ts';

/** Its faces: in its bell, sitting under it, and out of it. */
const MUFFLED = 1;
const BARE = 2;
/** Seconds from the moment it holds still until it can be hooked. */
const HOOKED_AFTER = 0.8;
/** So full its hall has to be for a line to be thrown into it. */
const FULL = 0.85;
/** Seconds between the two rings of a peal. */
const PEAL = 1.5;
/** Rounds that come down keep this far apart, so that there is always a gap to step into. */
const APART = 4.4;
/** Seconds from one voice to the next, and from its flight until it creeps again. */
const BREATHES = 1.4;
const HIDES = 1.2;

/**
 * The Nave with Clamorne in it. It lives by the water that moves: while it is loose its
 * hall lies dry and players go down to it, and with the great stroke the hall fills, sets
 * everybody on the banks, and it is on their lines. What is done down there shows on the
 * line: the more ropes are tied, the longer it lies.
 */
export class NaveGround implements BossGround {
  private readonly tools: GroundTools<NaveBoss>;
  private readonly side: NaveSide;
  private water: NaveWater = { from: 0, to: 0, at: 0, takes: 0 };
  private walk: NaveWalk;
  private ropes: NaveRope[] = [];
  private needs = 0;
  private voices: NaveFloor['voices'];
  private bare: NaveFloor['bare'];
  private hand: NaveFloor['holds'] = { at: 0 };
  private changed = true;
  private now = 0;

  /** Whoever went down to it, threw a line at it or did something: only these are struck on the aisle. */
  private readonly joined = new Set<string>();

  private wave = 0;
  private left = -1;
  private nextAt = 0;
  private stillAt: number | undefined;
  /** It stands still for a ring, until then. */
  private standsUntil = 0;
  private way = 1;
  /** The share of its deed that was done in this turn, and the voices of the turn so far. */
  private done = 0;
  private sung = 0;
  private last = -1;
  private hidesUntil = 0;

  constructor(tools: GroundTools<NaveBoss>) {
    this.tools = tools;
    this.side = tools.side;
    const { deep } = tools.boss.arena;
    // It comes in at the far end, and is where it lies by the time it can be fought.
    const from = this.at([tools.boss.arena.pool[0], -deep + 3]);
    this.walk = { from, to: this.at(tools.boss.arena.pool), at: 0, speed: tools.boss.walk.speed };
  }

  private at(spot: readonly [number, number]): Spot {
    return inHall(this.tools.boss, this.side, spot);
  }

  private get number(): number {
    return this.tools.number();
  }

  private body(now = this.now): Spot {
    return walkedTo(this.walk, now);
  }

  private get depth(): number {
    return depthOf(this.water, this.now);
  }

  // -------------------------------------------------------------- where things are

  holds(spot: Place): boolean {
    return inItsHall(this.tools.boss, this.side, spot, this.number === MUFFLED);
  }

  claims(spot: Place): boolean {
    return inItsHall(this.tools.boss, this.side, spot);
  }

  tookPart(id: string): boolean {
    return this.joined.has(id);
  }

  isHit(mark: Mark, spot: Place & { id?: string }): boolean {
    const { boss } = this.tools;
    if (mark.kind === 'toll') return hearsToll(boss, this.side, mark, spot);
    return (
      Math.hypot(spot.x - mark.x, spot.z - mark.z) <= mark.size &&
      (spot.id === undefined || this.joined.has(spot.id))
    );
  }

  /** A ring gets to those farther off later. */
  later(mark: Mark, one?: BossFighter): number {
    if (mark.kind !== 'toll') return 0;
    const { speed } = this.tools.boss.toll;
    return (one ? Math.hypot(one.x - mark.x, one.z - mark.z) : mark.size) / speed;
  }

  mayCast(one: BossFighter): boolean {
    return this.depth >= FULL && !onNaveFloor(this.tools.boss, this.side, one);
  }

  took(one: BossFighter): void {
    this.joined.add(one.id);
  }

  headAt(): Spot {
    return this.body();
  }

  /** Seconds it lies on the lines: the more was done to it before, the longer. */
  lies(): number {
    const { hookedSeconds } = this.tools.secret;
    const { slack = hookedSeconds } = this.tools.phase();
    return slack + (hookedSeconds - slack) * this.done;
  }

  news(): BossEvent[] {
    const { now, side, hand, water, walk, needs, voices, bare } = this;
    return [
      {
        type: 'nave',
        now,
        side,
        holds: { ...hand },
        water: { ...water },
        walk: { ...walk },
        ropes: this.ropes.map((rope) => ({ ...rope })),
        needs,
        ...(voices && {
          voices: { ...voices, called: [...voices.called], answered: [...voices.answered] },
        }),
        ...(bare && { bare: { ...bare } }),
      },
    ];
  }

  private tell(): void {
    if (!this.changed) return;
    this.changed = false;
    for (const event of this.news()) this.tools.say(event);
  }

  // -------------------------------------------------------------- the water and its feet

  private flow(to: number, now: number): void {
    if (this.water.to === to) return;
    const { takes } = this.tools.boss.water;
    this.water = { from: depthOf(this.water, now), to, at: now, takes };
    this.changed = true;
  }

  private go(to: Spot, now: number, speed: number): void {
    this.walk = { from: walkedTo(this.walk, now), to, at: now, speed };
    this.changed = true;
  }

  private stand(now: number): void {
    const here = walkedTo(this.walk, now);
    this.walk = { from: here, to: here, at: now, speed: 1 };
    this.changed = true;
  }

  // -------------------------------------------------------------- its turns

  hook(): void {
    const { now, tools } = this;
    this.voices = undefined;
    this.ropes = this.ropes.map(({ pier }) => (pier === undefined ? {} : { pier }));
    this.flow(1, now);
    if (this.number === BARE) {
      this.bare = this.bare?.under ? { under: true } : {};
      if (!this.bare.under) this.go(this.at(tools.boss.arena.pool), now, tools.boss.walk.hurries);
    } else this.go(this.at(tools.boss.arena.pool), now, tools.boss.walk.hurries);
    this.changed = true;
  }

  breakLoose(now: number): void {
    const { tools } = this;
    const { boss } = tools;
    this.left = tools.phase().count;
    this.nextAt = now + tools.secret.firstStrike;
    this.standsUntil = 0;
    this.stillAt = undefined;
    this.done = 0;
    this.sung = 0;
    this.ropes = [];
    this.changed = true;
    if (this.number === MUFFLED) {
      const [x, z] = boss.voices.seat;
      this.go({ x: boss.arena.x + x, z: boss.arena.z + z }, now, boss.walk.hurries);
      return;
    }
    if (this.number === BARE) {
      this.flow(boss.water.knee, now);
      this.bare = {};
      this.flee(now);
      return;
    }
    this.flow(0, now);
    const [one, few, more] = boss.ropes.needs;
    const count = tools.counted();
    this.needs = count === 1 ? one : count <= 3 ? few : more;
    this.ropes = Array.from({ length: this.needs }, () => ({}));
  }

  phase(): void {
    this.wave = 0;
  }

  end(): void {
    this.hand = { ...this.hand, ends: this.now };
    this.voices = undefined;
    this.ropes = [];
    this.changed = true;
    this.tell();
  }

  tick(now: number): void {
    this.now = now;
    // Its way in begins with the fight.
    if (this.walk.at === 0) {
      this.walk.at = now;
      this.hand = { at: now };
    }
    this.tell();
  }

  // -------------------------------------------------------------- the players

  keep(one: BossFighter, now: number): void {
    const { boss } = this.tools;
    this.now = now;
    const isDown = onNaveFloor(boss, this.side, one);
    if (isDown) {
      this.joined.add(one.id);
      if (this.depth >= boss.water.lifts) {
        const { x, z } = bankOf(boss, this.side, one);
        this.letGo(one.id);
        this.tools.say({ type: 'lifted', to: one.id, x: tenth(x), z: tenth(z) });
        return;
      }
    }
    // The hall stays full while it sits on the aisle: whoever is on the far bank is carried over.
    if (this.number === MUFFLED && this.left >= 0 && this.joined.has(one.id)) {
      const { out, along } = fromAisle(boss, this.side, one);
      if (out > boss.arena.bank - 0.5) {
        const { x, z } = this.at([boss.arena.aisle - 2.6, along]);
        this.tools.say({ type: 'lifted', to: one.id, x: tenth(x), z: tenth(z) });
        return;
      }
    }
    this.carry(one, now);
    if (this.bare?.by === one.id && !this.isAtBell(one)) this.letGo(one.id);
  }

  /** Somebody goes about with a rope in their hand: by a pier it is tied, and too far off it slips away. */
  private carry(one: BossFighter, now: number): void {
    const held = this.ropes.find(({ by }) => by === one.id);
    if (!held) return;
    const { boss, phase } = this.tools;
    const { ties, slips } = boss.ropes;
    const body = this.body(now);
    const pier = boss.arena.piers.findIndex((spot, i) => {
      const { x, z } = this.at(spot);
      return (
        !this.ropes.some((rope) => rope.pier === i) && Math.hypot(x - one.x, z - one.z) <= ties
      );
    });
    if (pier >= 0) {
      delete held.by;
      held.pier = pier;
      this.done = this.ropes.filter((rope) => rope.pier !== undefined).length / this.needs;
      this.tools.weaken((phase().deed ?? 0) / this.needs);
      this.did(one, 'tied');
    } else if (Math.hypot(body.x - one.x, body.z - one.z) > slips) this.letGo(one.id);
  }

  private did(one: BossFighter, what: 'tied' | 'answered' | 'wrong' | 'housed'): void {
    this.changed = true;
    this.tools.say({ type: 'did', by: one.id, what });
    // Whoever does the work of the fight has fought, whether or not a line was theirs.
    if (what !== 'wrong') one.pulled += 4;
  }

  /** Whatever somebody has in their hands falls. */
  private letGo(id: string): void {
    for (const rope of this.ropes) {
      if (rope.by !== id) continue;
      delete rope.by;
      this.changed = true;
    }
    if (this.bare?.by === id) {
      this.bare = {};
      this.changed = true;
    }
  }

  struck(id: string, by: 'mark' | 'snap'): void {
    this.letGo(id);
    if (by === 'snap' || this.number !== 0) return;
    // Whoever is struck goes over into the ropes, and one that was tied is off again.
    const tied = [...this.ropes].reverse().find(({ pier }) => pier !== undefined);
    if (!tied || !this.isLoose) return;
    delete tied.pier;
    this.done -= 1 / this.needs;
    this.tools.mend((this.tools.phase().deed ?? 0) / this.needs);
    this.changed = true;
  }

  gone(id: string): void {
    this.letGo(id);
  }

  work(one: BossFighter, what: string, now: number): void {
    this.now = now;
    if (!this.isLoose) return;
    this.joined.add(one.id);
    switch (what as NaveWork) {
      case 'rope':
        this.takeRope(one, now);
        break;
      case 'answer':
        this.answer(one, now);
        break;
      case 'hold':
        if (this.bare && !this.bare.under && !this.bare.by && this.isAtBell(one)) {
          this.bare = { by: one.id };
          this.changed = true;
        } else if (this.bare?.by === one.id) this.letGo(one.id);
        break;
    }
  }

  /** Only while it is loose, and not before the first breath of that. */
  private get isLoose(): boolean {
    return this.left >= 0 && this.stillAt === undefined;
  }

  private takeRope(one: BossFighter, now: number): void {
    const { boss } = this.tools;
    if (this.ropes.some(({ by }) => by === one.id)) {
      this.letGo(one.id);
      return;
    }
    const body = this.body(now);
    let best: NaveRope | undefined;
    let least = boss.ropes.reach + 0.6;
    this.ropes.forEach((rope, i) => {
      if (rope.by !== undefined || rope.pier !== undefined) return;
      const end = ropeEnd(boss, body, i);
      const away = Math.hypot(end.x - one.x, end.z - one.z);
      if (away <= least) [best, least] = [rope, away];
    });
    if (!best) return;
    best.by = one.id;
    this.changed = true;
  }

  private answer(one: BossFighter, now: number): void {
    const { boss, phase, weaken } = this.tools;
    const { voices } = this;
    if (!voices || now > voices.until + 0.3) return;
    const stave = boss.voices.staves.findIndex((_, voice) => {
      const { x, z } = staveAt(boss, voice);
      return Math.hypot(x - one.x, z - one.z) <= boss.voices.reach + 0.4;
    });
    if (stave < 0 || voices.answered.includes(stave)) return;
    if (!voices.called.includes(stave)) {
      // It takes fright at a wrong voice, and holds its breath until the next.
      this.did(one, 'wrong');
      voices.until = now;
      return;
    }
    voices.answered.push(stave);
    const share = 1 / (phase().count * voices.called.length);
    this.done = Math.min(1, this.done + share);
    weaken((phase().deed ?? 0) * share);
    this.did(one, 'answered');
    if (voices.answered.length === voices.called.length) voices.until = now;
  }

  // -------------------------------------------------------------- its strikes

  strike(now: number): boolean {
    this.now = now;
    if (this.stillAt !== undefined) return now >= this.stillAt + HOOKED_AFTER;
    if (this.number === MUFFLED) this.sing(now);
    else if (this.number === BARE) this.run(now);
    else this.pace(now);
    return false;
  }

  /** The great stroke: whatever it was about is over, and the water comes. */
  private hold(now: number, after = 0): void {
    this.left = -1;
    this.voices = undefined;
    this.stillAt = now + after;
    this.changed = true;
  }

  private next(): NaveWave {
    const waves = this.tools.phase().waves as readonly NaveWave[];
    return waves[this.wave++ % waves.length] ?? 'toll';
  }

  /** In its bell: up and down the hall, standing still whenever it takes fright. */
  private pace(now: number): void {
    const { boss } = this.tools;
    if (this.done >= 1) {
      this.stand(now);
      this.hold(now, 0.6);
      return;
    }
    if (now >= this.standsUntil && hasArrived(this.walk, now)) {
      this.way = -this.way;
      this.go(this.at([boss.arena.pool[0], boss.walk.along * this.way]), now, boss.walk.speed);
    }
    if (now < this.nextAt) return;
    if (this.left <= 0) {
      this.stand(now);
      this.hold(now);
      return;
    }
    this.left--;
    this.lay(this.next(), now, this.body(now));
  }

  private lay(kind: NaveWave, now: number, from: Spot): void {
    const { tools } = this;
    const { boss } = tools;
    if (kind === 'knock') {
      this.nextAt = now + Math.max(tools.phase().every, this.knock(now) + 0.4);
      return;
    }
    const { size } = boss.marks.toll;
    const warning = tools.warning('toll');
    const ring = (later: number): Laid => ({
      kind: 'toll',
      ...{ x: tenth(from.x), z: tenth(from.z) },
      angle: 0,
      size,
      lands: warning + later,
      warning: warning + later,
    });
    const rings = kind === 'peal' ? [ring(0), ring(PEAL)] : [ring(0)];
    tools.lay(now, rings);
    const until = now + (rings.at(-1)?.lands ?? 0);
    if (this.number !== BARE) {
      this.stand(now);
      this.standsUntil = until + 0.3;
      // And then on, the way it was going.
      this.way = -this.way;
    }
    // The next only once this one has gone over the hall.
    this.nextAt = Math.max(now + tools.phase().every, until + 2.4);
  }

  /** Stone comes loose over whoever takes part. How long until the last of it is down. */
  private knock(now: number): number {
    const { tools } = this;
    const most = mostMarks(tools.counted());
    const { size } = tools.boss.marks.circle;
    const warning = tools.warning('circle');
    const out: Laid[] = [];
    for (const { id, x, z } of shuffled(tools.random, tools.standing())) {
      if (out.length >= most) break;
      if (!this.joined.has(id)) continue;
      if (out.some((one) => Math.hypot(one.x - x, one.z - z) < APART)) continue;
      out.push({ kind: 'circle', x, z, angle: 0, size, lands: warning, warning });
    }
    tools.lay(now, out);
    return warning;
  }

  /** Under its bell: voices, and somebody has to answer each. */
  private sing(now: number): void {
    const { tools, voices } = this;
    if (voices) {
      if (now < voices.until) return;
      // Nobody answered: it makes itself comfortable again in there.
      const { phase, mend } = tools;
      const missed = voices.called.length - voices.answered.length;
      if (missed > 0) mend(((phase().deed ?? 0) * missed) / (phase().count * voices.called.length));
      this.voices = undefined;
      this.changed = true;
      this.nextAt = now + BREATHES;
      return;
    }
    if (now < this.nextAt) return;
    if (this.left <= 0) {
      this.hold(now, 1.6);
      this.go(this.at(tools.boss.arena.pool), now, tools.boss.walk.hurries * 1.6);
      return;
    }
    this.left--;
    const count = tools.counted();
    const many = count === 1 ? 1 : count <= 3 ? 2 : 4;
    const all = shuffled(tools.random, [0, 1, 2, 3]);
    // Not the one again that has just been, for somebody would be standing there.
    if (many < 4) all.sort((a, b) => Number(a === this.last) - Number(b === this.last));
    const called = all.slice(0, many).sort((a, b) => a - b);
    this.last = called[0] ?? -1;
    this.sung++;
    this.voices = { called, answered: [], until: now + tools.boss.voices.seconds };
    this.changed = true;
    this.knock(now);
  }

  /** With nothing on: it creeps to the new bell while that is held low and nobody is near, and runs otherwise. */
  private run(now: number): void {
    const { boss, phase, weaken } = this.tools;
    const { bare: rules } = boss;
    const body = this.body(now);
    const ring = this.at(rules.ring);
    const holder = this.bare?.by;
    const isNear = this.tools
      .standing()
      .filter((one) => one.id !== holder && onNaveFloor(boss, this.side, one))
      .some(
        ({ x, z }) =>
          Math.hypot(x - body.x, z - body.z) < rules.shy ||
          Math.hypot(x - ring.x, z - ring.z) < rules.shy,
      );
    const goesThere = this.walk.to.x === tenth(ring.x) && this.walk.to.z === tenth(ring.z);
    if (goesThere && (isNear || holder === undefined)) this.flee(now);
    else if (goesThere && hasArrived(this.walk, now)) {
      const one = this.tools.standing().find(({ id }) => id === holder);
      this.bare = { under: true };
      this.done = 1;
      weaken(phase().deed ?? 0);
      if (one) this.did(one, 'housed');
      this.hold(now, 1.4);
      return;
    } else if (!goesThere && holder !== undefined && !isNear && now >= this.hidesUntil) {
      this.go({ x: tenth(ring.x), z: tenth(ring.z) }, now, rules.creeps);
    }
    if (now < this.nextAt) return;
    if (this.left <= 0) {
      this.hold(now);
      return;
    }
    this.left--;
    // The old bell lies where it fell, and goes on by itself.
    this.lay(this.next(), now, this.at(rules.old));
  }

  /** Behind the pier that is farthest from everybody, and never the one of the rope. */
  private flee(now: number): void {
    const { boss, standing } = this.tools;
    const there = standing().filter((one) => onNaveFloor(boss, this.side, one));
    let best = this.body(now);
    let most = -1;
    boss.arena.piers.forEach((spot, i) => {
      if (i === boss.bare.pier) return;
      const pier = this.at([spot[0] + Math.sign(spot[0] - boss.arena.pool[0]) * 2.2, spot[1]]);
      const away = Math.min(20, ...there.map(({ x, z }) => Math.hypot(x - pier.x, z - pier.z)));
      if (away > most) [best, most] = [pier, away];
    });
    this.go({ x: tenth(best.x), z: tenth(best.z) }, now, boss.bare.runs);
    this.hidesUntil = now + HIDES;
  }

  private isAtBell(one: Spot): boolean {
    const { boss } = this.tools;
    const spot = boss.arena.piers[boss.bare.pier];
    if (!spot) return false;
    const { x, z } = this.at(spot);
    return Math.hypot(x - one.x, z - one.z) <= boss.bare.reach + 0.4;
  }
}

const tenth = (value: number): number => Math.round(value * 10) / 10;
