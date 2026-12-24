import type { IceBoss, IceMark } from '@fishly/content';
import type { IceWave } from '@fishly/content/secret';
import type { BossEvent, BossFighter } from './fight.ts';
import type { BossGround, GroundTools } from './ground.ts';
import {
  emptyFloor,
  type IceFloor,
  inLane,
  isHitOnIce,
  isWater,
  onFloor,
  plateAt,
  plateNeighbours,
  plateSpot,
  sawsAt,
  wayDown,
  whyNotSaw,
} from './iceFloor.ts';
import { type Laid, type Mark, mostMarks, type Spot, shuffled } from './marks.ts';

/** Its last phase: it stands up through the middle, and the floor goes. */
const LAST_PHASE = 2;
/** How far from the middle its light may come to lie, and from the edge a lane may end. */
const LIES_WITHIN = 8.5;
/** Seconds after its last blow of a turn until it can be hooked again. */
const HOOKED_AFTER = 0.6;
/** How far one may step while sawing, in metres. */
const STAYS = 0.6;
/** The middles of rounds keep this far apart, so that there is always a gap to step into. */
const APART = 4.6;
/** The rounds of a furrow: how many, how far from one to the next, and the seconds between. */
const FURROW = { count: 5, step: 2.5, later: 0.26 } as const;
/** Seconds somebody may stand where the floor is gone before they are lifted out. */
const SINKS = 0.6;
/** The turn between two lanes of its antlers. */
const FAN = 0.62;

interface Sawing {
  at: Spot;
  from: Spot;
  through: number;
}

/**
 * The ice that Orrowen comes up through. It opens and shuts by what players
 * and boss do to it: holes are sawn, trees of antler shut them and are run
 * down again, and at last whole plates of it go under and come back.
 */
export class IceGround implements BossGround {
  readonly floor: IceFloor;
  private readonly tools: GroundTools<IceBoss>;
  private readonly neighbours: number[][];
  private readonly sawing = new Map<string, Sawing>();
  /** When each plate that is under comes back. */
  private readonly back = new Map<number, number>();
  private readonly inWater = new Map<string, number>();
  private made = 0;
  private changed = false;

  /** Which wave of this phase comes next, how many are left of the turn, and when. */
  private wave = 0;
  private left = 0;
  private nextAt = 0;
  private stillAt: number | undefined;
  /** It has its eyes on these, and charges at them all at once. */
  private eyes: { on: string[]; until: number } | undefined;

  constructor(tools: GroundTools<IceBoss>) {
    this.tools = tools;
    this.floor = emptyFloor(tools.boss);
    this.neighbours = plateNeighbours(tools.boss);
  }

  holds(spot: Spot): boolean {
    return onFloor(this.tools.boss, spot);
  }

  isHit(mark: Mark, spot: Spot): boolean {
    return isHitOnIce(this.tools.boss, mark, spot);
  }

  mayCast(one: BossFighter): boolean {
    return wayDown(this.tools.boss, this.floor, one) !== undefined;
  }

  headAt(): Spot {
    return this.floor.heart;
  }

  news(): BossEvent[] {
    const { heart, holes, trees, out } = this.floor;
    return [
      {
        type: 'floor',
        heart: { ...heart },
        holes: holes.map((one) => ({ ...one })),
        trees: trees.map((one) => ({ ...one })),
        out: [...out],
      },
    ];
  }

  // -------------------------------------------------------------- its turns

  private get isLast(): boolean {
    return this.tools.number() >= LAST_PHASE;
  }

  hook(): void {
    const { boss, random } = this.tools;
    const { x, z } = boss.arena;
    if (this.isLast) {
      this.lie({ x, z });
      this.tools.facing = this.towards(this.floor.heart, this.somebody() ?? { x, z: z + 1 });
      return;
    }
    // By somebody, a few steps off, and never at the edge or under a tree.
    const near = this.somebody() ?? { x, z };
    let best: Spot = { x, z };
    for (let tries = 0; tries < 12; tries++) {
      const angle = random() * Math.PI * 2;
      const spot = this.within({
        x: near.x + Math.sin(angle) * 3.4,
        z: near.z + Math.cos(angle) * 3.4,
      });
      best = spot;
      const { trees } = this.floor;
      if (trees.every((tree) => Math.hypot(tree.x - spot.x, tree.z - spot.z) > 3)) break;
    }
    this.lie(best);
  }

  breakLoose(now: number): void {
    const { tools } = this;
    this.sawing.clear();
    this.left = tools.phase().count;
    this.nextAt = now + tools.secret.firstStrike;
    this.stillAt = undefined;
    this.eyes = undefined;
  }

  phase(now: number): void {
    const { floor, tools } = this;
    this.wave = 0;
    if (!this.isLast) return;
    // The wood goes down at once, and the middle of the floor after a fair warning.
    floor.trees = [];
    floor.holes = [];
    const { x, z } = tools.boss.arena;
    this.lie({ x, z });
    const { size, warning } = tools.boss.marks.plate;
    const lands = warning + 1;
    tools.lay(now, [{ kind: 'plate', plate: 0, x, z, angle: 0, size, lands, warning: lands }]);
  }

  end(): void {
    this.sawing.clear();
    this.back.clear();
    Object.assign(this.floor, { holes: [], trees: [], out: [] });
    this.changed = true;
    this.tell();
  }

  tick(now: number): void {
    const { floor } = this;
    for (const [plate, at] of this.back) {
      if (now < at) continue;
      this.back.delete(plate);
      floor.out = floor.out.filter((one) => one !== plate);
      this.changed = true;
    }
    for (const [id, saw] of this.sawing) this.sawOn(id, saw, now);
    this.tell();
  }

  private tell(): void {
    if (!this.changed) return;
    this.changed = false;
    for (const event of this.news()) this.tools.say(event);
  }

  private lie(spot: Spot): void {
    this.floor.heart = { x: tenth(spot.x), z: tenth(spot.z) };
    this.changed = true;
  }

  // -------------------------------------------------------------- players on it

  keep(one: BossFighter, now: number): void {
    const { boss } = this.tools;
    if (!isWater(boss, this.floor, one)) {
      this.inWater.delete(one.id);
      return;
    }
    const since = this.inWater.get(one.id) ?? now;
    this.inWater.set(one.id, since);
    if (now - since < SINKS) return;
    this.inWater.delete(one.id);
    this.tools.hurt(one, now);
    this.tools.say({ type: 'lifted', to: one.id, ...this.ashore(one) });
  }

  /** The nearest whole piece of the floor, a step in from its edge. */
  private ashore(from: Spot): Spot {
    const { boss } = this.tools;
    let best = plateSpot(boss, 1);
    let least = Number.POSITIVE_INFINITY;
    for (let angle = 0; angle < 24; angle++) {
      for (let out = 1; out <= 12; out += 0.5) {
        const way = (angle / 24) * Math.PI * 2;
        const at = (far: number): Spot => ({
          x: from.x + Math.sin(way) * far,
          z: from.z + Math.cos(way) * far,
        });
        if (out >= least) break;
        if (!onFloor(boss, at(out + 0.8), 0)) break;
        if (isWater(boss, this.floor, at(out)) || isWater(boss, this.floor, at(out + 0.8)))
          continue;
        [least, best] = [out, at(out + 0.4)];
        break;
      }
    }
    return { x: tenth(best.x), z: tenth(best.z) };
  }

  saw(one: BossFighter, facing: number, now: number): void {
    const { boss, say } = this.tools;
    if (this.sawing.has(one.id) || this.floor.holes.length >= this.mostHoles()) return;
    const at = sawsAt(boss, one, facing);
    if (whyNotSaw(boss, this.floor, at)) return;
    const { seconds } = boss.hole;
    this.sawing.set(one.id, { at, from: { x: one.x, z: one.z }, through: now + seconds });
    say({ type: 'saws', by: one.id, x: tenth(at.x), z: tenth(at.z), seconds });
  }

  private mostHoles(): number {
    return this.tools.boss.hole.most + this.tools.counted() - 1;
  }

  private sawOn(id: string, { at, from, through }: Sawing, now: number): void {
    const one = this.tools.standing().find((fighter) => fighter.id === id);
    if (!one || Math.hypot(one.x - from.x, one.z - from.z) > STAYS) {
      this.sawing.delete(id);
      return;
    }
    if (now < through) return;
    this.sawing.delete(id);
    if (whyNotSaw(this.tools.boss, this.floor, at)) return;
    this.open(at);
  }

  private open(at: Spot): void {
    this.floor.holes.push({ id: ++this.made, x: tenth(at.x), z: tenth(at.z) });
    this.changed = true;
  }

  // -------------------------------------------------------------- its strikes

  strike(now: number): boolean {
    const { tools } = this;
    if (this.stillAt !== undefined) return now >= this.stillAt + HOOKED_AFTER;
    if (this.eyes) {
      if (now < this.eyes.until) return false;
      this.charge(this.eyes.on, now);
      this.eyes = undefined;
      return false;
    }
    if (now < this.nextAt) return false;
    if (this.left <= 0) {
      const last = this.isLast ? this.bow() : this.burst();
      this.stillAt = now + last.lands;
      tools.lay(now, [last]);
      return false;
    }
    this.left--;
    const waves = tools.phase().waves as readonly IceWave[];
    const kind = waves[this.wave++ % waves.length] ?? 'stamp';
    if (kind === 'charge') {
      this.look(now);
      return false;
    }
    this.lay(now, this.waveOf(kind));
    return false;
  }

  /** Lays a wave, and has the next wait for it. */
  private lay(now: number, laid: readonly Laid[]): void {
    this.tools.lay(now, laid);
    const slowest = Math.max(...laid.map(({ lands }) => lands), 0);
    this.nextAt = now + Math.max(this.tools.phase().every, slowest + 0.7);
  }

  private mark(kind: IceMark, { x, z }: Spot, more: Partial<Laid> = {}, later = 0): Laid {
    const { size } = this.tools.boss.marks[kind];
    const warning = this.tools.warning(kind);
    return { kind, x, z, angle: 0, size, lands: warning + later, warning, ...more };
  }

  private waveOf(kind: Exclude<IceWave, 'charge'>): Laid[] {
    const { tools } = this;
    const { random, boss } = tools;
    const most = mostMarks(tools.counted());
    const standing = shuffled(random, tools.standing());
    const middle = { x: boss.arena.x, z: boss.arena.z };
    const near = standing[0] ?? middle;
    switch (kind) {
      case 'stamp':
      case 'grow': {
        // Under their feet, and beside somebody, so that one does not step out of one into nothing.
        const angle = random() * Math.PI * 2;
        const beside = this.within(
          { x: near.x + Math.sin(angle) * 5, z: near.z + Math.cos(angle) * 5 },
          boss.arena.radius - 2,
        );
        const out: Laid[] = [];
        for (const spot of [...standing, beside]) {
          if (out.length >= most) break;
          if (out.some((one) => Math.hypot(one.x - spot.x, one.z - spot.z) < APART)) continue;
          out.push(this.mark('circle', spot));
        }
        if (kind === 'stamp') return out;
        const free = Math.max(0, this.mostTrees() - this.floor.trees.length);
        return out.map((one, i) => (i < free ? { ...one, grows: true } : one));
      }
      case 'furrow': {
        const teams = tools.counted() <= 8 ? [near] : standing.slice(0, 2);
        return teams.flatMap((one) => {
          const way = random() * Math.PI * 2;
          return Array.from({ length: FURROW.count }, (_, i) => {
            const out = (i - (FURROW.count - 1) / 2) * FURROW.step;
            const spot = { x: one.x + Math.sin(way) * out, z: one.z + Math.cos(way) * out };
            return this.mark('circle', spot, {}, i * FURROW.later);
          }).filter((mark) => onFloor(boss, mark, 0));
        });
      }
      case 'floes':
        return this.floes(standing, most);
      case 'sweep': {
        const wide = Math.min(4, most);
        const way = random() < 0.5 ? 1 : -1;
        const from = this.towards(middle, near) - ((wide - 1) / 2) * FAN * way;
        tools.facing = this.towards(middle, near);
        return Array.from({ length: wide }, (_, i) =>
          this.mark(
            'lane',
            middle,
            { angle: from + i * way * FAN, long: boss.arena.radius },
            i * 0.24,
          ),
        );
      }
    }
  }

  private mostTrees(): number {
    const { most, each } = this.tools.boss.trees;
    return most + Math.floor((this.tools.counted() - 1) / each);
  }

  /**
   * The plates that go: under players first. Whatever is left hangs together,
   * and every plate that goes touches one that stays, so there is always a way
   * off it and always one floor.
   */
  private floes(standing: readonly Spot[], most: number): Laid[] {
    const { tools, floor } = this;
    const { boss, random } = tools;
    const all = boss.arena.plates.length - 1;
    const free = Math.floor(all * boss.thaw.most) - (floor.out.length - 1);
    const under = standing.map((spot) => plateAt(boss, spot));
    const others = shuffled(
      random,
      Array.from({ length: all }, (_, i) => i + 1),
    );
    const going: number[] = [];
    for (const plate of [...under, ...others]) {
      if (going.length >= Math.min(most, free)) break;
      if (plate === 0 || going.includes(plate) || floor.out.includes(plate)) continue;
      if (this.mayGo([...going, plate])) going.push(plate);
    }
    return going.map((plate) => this.mark('plate', plateSpot(boss, plate), { plate }));
  }

  private mayGo(going: readonly number[]): boolean {
    const gone = new Set([...this.floor.out, ...going]);
    const whole = this.neighbours.flatMap((_, plate) => (gone.has(plate) ? [] : [plate]));
    const beside = (plate: number): number[] =>
      (this.neighbours[plate] ?? []).filter((one) => !gone.has(one));
    if (going.some((plate) => beside(plate).length === 0)) return false;
    const [first] = whole;
    if (first === undefined) return false;
    const seen = new Set([first]);
    for (const plate of seen) for (const one of beside(plate)) seen.add(one);
    return seen.size === whole.length;
  }

  /** It fixes its eyes on somebody, or on a few of many, and they have that long to choose where it runs. */
  private look(now: number): void {
    const { tools } = this;
    const most = Math.min(3, Math.ceil(mostMarks(tools.counted()) / 2));
    const on = shuffled(tools.random, tools.standing())
      .slice(0, most)
      .map(({ id }) => id);
    const { eyes: seconds } = tools.boss;
    this.eyes = { on, until: now + seconds };
    for (const id of on) tools.say({ type: 'eyes', on: id, seconds });
  }

  /** From where its light is, through where they stand, and on to the far edge. */
  private charge(on: readonly string[], now: number): void {
    const { tools, floor } = this;
    const { boss } = tools;
    const { heart } = floor;
    const there = tools.standing().filter(({ id }) => on.includes(id));
    const laid = there.map((one) => {
      const angle = this.towards(heart, one);
      return this.mark('lane', heart, { angle, long: this.toEdge(heart, angle) });
    });
    if (laid.length === 0) {
      this.nextAt = now + 1;
      return;
    }
    this.lay(now, laid);
    const [first] = laid;
    if (!first) return;
    // It comes to lie at the end of the first of them.
    const far = Math.max(0, (first.long ?? 0) - 2);
    this.lie(
      this.within(
        {
          x: heart.x + Math.sin(first.angle) * far,
          z: heart.z + Math.cos(first.angle) * far,
        },
        boss.arena.radius - 4,
      ),
    );
  }

  private toEdge(from: Spot, angle: number): number {
    const { boss } = this.tools;
    let long = 1;
    while (
      long < boss.arena.radius * 2 &&
      onFloor(boss, { x: from.x + Math.sin(angle) * long, z: from.z + Math.cos(angle) * long }, 0)
    )
      long += 0.5;
    return long;
  }

  private burst(): Laid {
    const at = this.within(this.somebody() ?? this.floor.heart, this.tools.boss.arena.radius - 3);
    this.lie(this.within(at));
    return this.mark('burst', at);
  }

  private bow(): Laid {
    const { tools } = this;
    const { x, z, radius } = tools.boss.arena;
    const angle = this.towards({ x, z }, this.somebody() ?? { x, z: z + 1 });
    tools.facing = angle;
    return this.mark('lunge', { x, z }, { angle, long: radius });
  }

  landed(mark: Mark, now: number): void {
    const { tools, floor } = this;
    const { boss } = tools;
    const holes = floor.holes.length;
    switch (mark.kind) {
      case 'circle':
      case 'burst': {
        const shuts = mark.grows ? boss.trees.chills : mark.size;
        floor.holes = floor.holes.filter(
          (hole) => Math.hypot(hole.x - mark.x, hole.z - mark.z) > shuts,
        );
        if (mark.kind === 'burst') {
          floor.trees = floor.trees.filter(
            (tree) => Math.hypot(tree.x - mark.x, tree.z - mark.z) > mark.size,
          );
          this.changed = true;
        }
        if (mark.grows) {
          floor.trees.push({ id: ++this.made, x: tenth(mark.x), z: tenth(mark.z) });
          this.changed = true;
        }
        break;
      }
      case 'lane': {
        const down = floor.trees.filter((tree) => inLane(mark, tree, boss.trees.trunk));
        if (down.length === 0) break;
        floor.trees = floor.trees.filter((tree) => !down.includes(tree));
        for (const tree of down) this.open(tree);
        // With more players there are more trees, and each counts for less.
        const share = (tools.phase().tree ?? 0) / (1 + 0.2 * (tools.counted() - 1));
        tools.weaken(share * down.length);
        break;
      }
      case 'plate':
        if (mark.plate === undefined || floor.out.includes(mark.plate)) break;
        floor.out.push(mark.plate);
        if (mark.plate !== 0) this.back.set(mark.plate, now + boss.thaw.under);
        this.changed = true;
        break;
    }
    if (floor.holes.length !== holes) this.changed = true;
  }

  // -------------------------------------------------------------- where things are

  private somebody(): Spot | undefined {
    const there = this.tools.standing();
    return there[Math.floor(this.tools.random() * there.length)];
  }

  private towards(from: Spot, to: Spot): number {
    return Math.atan2(to.x - from.x, to.z - from.z);
  }

  /** A spot drawn in until it lies within so many metres of the middle. */
  private within({ x, z }: Spot, most = LIES_WITHIN): Spot {
    const { arena } = this.tools.boss;
    const [dx, dz] = [x - arena.x, z - arena.z];
    const away = Math.hypot(dx, dz);
    const share = away > most ? most / away : 1;
    return { x: arena.x + dx * share, z: arena.z + dz * share };
  }
}

const tenth = (value: number): number => Math.round(value * 10) / 10;
