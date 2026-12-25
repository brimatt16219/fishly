import type { BedBoss } from '@fishly/content';
import type { BedWave } from '@fishly/content/secret';
import {
  atBed,
  type BedBreath,
  type BedWork,
  bedBreathAt,
  bedMark,
  byHook,
  gripAt,
  noiseAt,
  onBed,
} from './bedWay.ts';
import type { BossEvent, BossFighter, Place } from './fight.ts';
import type { BossGround, GroundTools } from './ground.ts';
import { type Laid, type Mark, mostMarks, type Spot, shuffled } from './marks.ts';

/** Seconds from the moment it is quiet until lines can be let down. */
const HOOKED_AFTER = 1;
/** Rounds keep this far apart, so that there is always a gap to step into. */
const APART = 4.4;
/** A pull counts from a little before his breath, and for a while after it: a press has to travel. */
const EARLY = 0.2;
const LATE = 0.45;
/** How long somebody is watched before they count as walking, in seconds, and how fast that is, in metres a second. */
const WATCHED = 0.2;
const WALKS = 0.9;
/** Seconds after his eye has opened in which somebody may still come to a stand. */
const STOPS = 0.35;
/** Two fingers that go for a walk along the bed: seconds from one to the next, and metres. */
const STRIDE = { every: 0.32, far: 4.6 };
/** What is left of the noise once he has half woken and nodded off again. */
const NODS = 0.3;
/** Seconds after a line that found nothing before the next. */
const AGAIN = 0.7;
/** Seconds that a pull counts for as help. */
const HELPS = 3;

/**
 * The Bedside. He sleeps, and nobody means to wake him. While the fish pulls, all have hold
 * of one line and pull as he breathes in, when he does not hear it; as he breathes out he
 * feels about for the edge of his blanket, or opens one eye. What was pulled in shows
 * afterwards: the longer it then lies still for the lines, which are let down to the depth
 * it hangs at. At last it lies beside the bed, and its hook is taken out.
 */
export class BedGround implements BossGround {
  private readonly tools: GroundTools<BedBoss>;
  /** Whoever has pulled, let a line down or laid a hand on: only these are struck. */
  private readonly joined = new Set<string>();
  private now = 0;
  private changed = true;

  private breath: BedBreath;
  private noise = { level: 0, at: 0 };
  private mark: number;
  private pulls = 0;
  private needs = 1;
  private readonly pulled = new Set<string>();
  private readonly holding = new Set<string>();

  /** Breaths still to come in this turn, and less than nothing while it is on the lines. */
  private left = -1;
  private wave = 0;
  /** The last breath that has gone in, and the last that has gone out. */
  private drawn = -1;
  private blown = -1;
  private stillAt: number | undefined;
  private easedAt: number | undefined;
  private readonly restsUntil = new Map<string, number>();
  private readonly seen = new Map<string, { x: number; z: number; at: number; walks: boolean }>();

  constructor(tools: GroundTools<BedBoss>) {
    this.tools = tools;
    const { breath, depths } = tools.boss;
    this.breath = { at: 0, in: breath.in[0] ?? 2, out: breath.out };
    this.mark = depths.marks.length - 1;
  }

  /** The last of it, when no line is out any more. */
  private get isHook(): boolean {
    return this.tools.number() === this.tools.boss.phases.length - 1;
  }

  private get isLoose(): boolean {
    return this.left >= 0 && this.stillAt === undefined;
  }

  // -------------------------------------------------------------- where things are

  holds(spot: Place): boolean {
    return onBed(this.tools.boss, spot);
  }

  tookPart(id: string): boolean {
    return this.joined.has(id);
  }

  isHit(mark: Mark, spot: Place & { id?: string }): boolean {
    const { id } = spot;
    if (id !== undefined && !this.joined.has(id)) return false;
    if (mark.kind === 'hush') return id !== undefined && this.seen.get(id)?.walks === true;
    return Math.hypot(spot.x - mark.x, spot.z - mark.z) <= mark.size;
  }

  later(mark: Mark): number {
    return mark.kind === 'hush' ? STOPS : 0;
  }

  headAt(): Spot {
    const { boss } = this.tools;
    return atBed(boss, this.isHook ? boss.hook.at : boss.arena.lies);
  }

  /** Whether a line gets to it: only one that hangs as deep as it does. */
  mayCast(one: BossFighter, out = 0): boolean {
    const { now, tools } = this;
    if (now < (this.restsUntil.get(one.id) ?? 0)) return false;
    if (bedMark(tools.boss, out) === this.mark) return true;
    this.joined.add(one.id);
    this.restsUntil.set(one.id, now + AGAIN);
    tools.say({ type: 'pull', by: one.id, what: 'empty' });
    return false;
  }

  took(one: BossFighter): void {
    this.joined.add(one.id);
  }

  /** Seconds it lies on the lines: the more was pulled in before, the longer. */
  lies(): number {
    const { hookedSeconds } = this.tools.secret;
    const { slack = hookedSeconds } = this.tools.phase();
    return slack + (hookedSeconds - slack) * Math.min(1, this.pulls / this.needs);
  }

  news(): BossEvent[] {
    const { now, breath, pulls, needs, noise, mark } = this;
    return [
      {
        type: 'bed',
        now,
        breath: { ...breath },
        pulls,
        needs,
        pulled: [...this.pulled],
        noise: { ...noise },
        mark,
        ...(this.isHook && { hook: { by: [...this.holding], needs: this.hands } }),
      },
    ];
  }

  private tell(): void {
    if (!this.changed) return;
    this.changed = false;
    for (const event of this.news()) this.tools.say(event);
  }

  // -------------------------------------------------------------- how loud it is

  /** Something was to be heard. In a crowd each is heard the less. */
  private loud(level: number): void {
    const { boss, counted } = this.tools;
    const { now } = this;
    const own = level / (1 + boss.quiet.crowd * (counted() - 1));
    this.noise = { level: noiseAt(boss, this.noise, now) + own, at: now };
    this.changed = true;
    if (this.noise.level < 1) return;
    // He half wakes, gives the line a tug, and nods off again.
    this.noise.level = NODS;
    this.tools.mend(boss.quiet.gives);
    this.tools.say({ type: 'all', what: 'woke' });
  }

  struck(id: string, by: 'mark' | 'snap'): void {
    this.letGo(id);
    const { snap, struck } = this.tools.boss.quiet;
    this.loud(by === 'snap' ? snap : struck);
  }

  gone(id: string): void {
    this.letGo(id);
    this.seen.delete(id);
  }

  private letGo(id: string): void {
    if (this.holding.delete(id)) this.changed = true;
  }

  // -------------------------------------------------------------- its turns

  hook(): void {
    const { boss, number, left } = this.tools;
    const [first, last] = boss.depths.at[number()] ?? [0, 0];
    this.mark = left() > 0.5 ? first : last;
    this.left = -1;
    this.stillAt = undefined;
    this.changed = true;
  }

  breakLoose(now: number): void {
    const { tools } = this;
    const { boss } = tools;
    this.left = tools.phase().count;
    this.stillAt = undefined;
    this.easedAt = undefined;
    this.pulls = 0;
    // As many as everybody can make in so many breaths.
    this.needs = Math.max(1, Math.round(boss.haul.breaths * tools.counted()));
    this.pulled.clear();
    this.holding.clear();
    this.drawn = -1;
    this.blown = -1;
    this.breath = {
      at: now + tools.secret.firstStrike,
      in: boss.breath.in[tools.number()] ?? 2,
      out: boss.breath.out,
    };
    this.changed = true;
  }

  phase(): void {
    this.wave = 0;
    // As it comes up it hangs where the next turn finds it.
    this.mark = this.tools.boss.depths.at[this.tools.number()]?.[0] ?? 0;
    this.changed = true;
  }

  end(): void {
    this.holding.clear();
    this.changed = true;
    this.tell();
  }

  tick(now: number): void {
    this.now = now;
    this.tell();
  }

  // -------------------------------------------------------------- the players

  keep(one: BossFighter, now: number): void {
    this.now = now;
    const { x, z, id } = one;
    const was = this.seen.get(id);
    if (!was) this.seen.set(id, { x, z, at: now, walks: false });
    else if (now - was.at >= WATCHED) {
      const speed = Math.hypot(x - was.x, z - was.z) / (now - was.at);
      this.seen.set(id, { x, z, at: now, walks: speed > WALKS });
    }
    if (this.holding.has(id) && !byHook(this.tools.boss, one, 0.5)) this.letGo(id);
  }

  work(one: BossFighter, what: string, now: number): void {
    this.now = now;
    if (!this.isLoose) return;
    const work = what as BedWork;
    if (work === 'haul' && !this.isHook) this.haul(one, now);
    else if (work === 'hook' && this.isHook) this.hand(one);
  }

  private haul(one: BossFighter, now: number): void {
    const { tools, breath } = this;
    const { boss, say } = tools;
    if (gripAt(boss, one, 0.6) === undefined) return;
    this.joined.add(one.id);
    // The breath that goes in, that is about to, or that has only just turned.
    const { number, into } = bedBreathAt(breath, now + EARLY);
    if (number < 0 || into >= breath.in + EARLY + LATE) {
      say({ type: 'pull', by: one.id, what: 'loud' });
      this.loud(boss.quiet.wrong);
      return;
    }
    if (number !== this.drawn) this.draws(number);
    if (this.pulled.has(one.id)) return;
    this.pulled.add(one.id);
    one.pulled += HELPS;
    say({ type: 'pull', by: one.id, what: 'pulled' });
    this.pullIn(1);
    // The last of them makes it one pull of all.
    const counted = tools.counted();
    if (counted < 2 || this.pulled.size < counted) return;
    this.pullIn(boss.haul.together * counted);
    say({ type: 'all', what: 'together' });
  }

  private pullIn(pulls: number): void {
    const { phase, weaken } = this.tools;
    const more = Math.min(pulls, this.needs - this.pulls);
    if (more <= 0) return;
    this.pulls += more;
    weaken(((phase().deed ?? 0) * more) / this.needs);
    this.changed = true;
  }

  private draws(number: number): void {
    this.drawn = number;
    this.pulled.clear();
    this.changed = true;
  }

  /** Hands that it takes on the hook: about half of all, and never more than there is room for. */
  private get hands(): number {
    const { boss, counted } = this.tools;
    return Math.min(boss.hook.most, Math.max(1, Math.ceil(counted() * boss.hook.share)));
  }

  private hand(one: BossFighter): void {
    if (this.holding.has(one.id)) {
      this.letGo(one.id);
      return;
    }
    if (!byHook(this.tools.boss, one, 0.6)) return;
    this.joined.add(one.id);
    this.holding.add(one.id);
    this.changed = true;
    this.tools.say({ type: 'pull', by: one.id, what: 'holds' });
  }

  // -------------------------------------------------------------- his breath, and what comes with it

  strike(now: number): boolean {
    this.now = now;
    if (this.stillAt !== undefined) return now >= this.stillAt + HOOKED_AFTER;
    if (this.isHook) this.ease(now);
    else if (this.pulls >= this.needs - 1e-6) {
      this.stillAt = now;
      return false;
    }
    const { number, isIn } = bedBreathAt(this.breath, now);
    if (number < 0) return false;
    if (isIn) {
      if (number === this.drawn) return false;
      if (this.left <= 0 && !this.isHook) this.stillAt = now;
      else this.draws(number);
      return false;
    }
    if (number === this.blown) return false;
    this.blown = number;
    if (!this.isHook) this.left--;
    const waves = this.tools.phase().waves as readonly BedWave[];
    this.blows(waves[this.wave++ % waves.length] ?? 'pat', now);
    return false;
  }

  /** The hook comes out a little at a time, for as long as enough hands are on it. */
  private ease(now: number): void {
    const { boss, weaken, left, finish, standing } = this.tools;
    const passed = now - (this.easedAt ?? now);
    this.easedAt = now;
    if (this.holding.size < this.hands || passed <= 0) return;
    for (const one of standing()) if (this.holding.has(one.id)) one.pulled += passed;
    // `weaken` never takes the last of it.
    const share = passed / boss.hook.seconds;
    if (left() - share <= 0.085) finish();
    else weaken(share);
  }

  private blows(wave: BedWave, now: number): void {
    const { tools } = this;
    const { boss } = tools;
    if (wave === 'calm') return;
    if (wave === 'hush') {
      const { size } = boss.marks.hush;
      const { x, z } = atBed(boss, boss.arena.lies);
      const warning = tools.warning('hush');
      const lasts = boss.breath.looks;
      tools.lay(now, [{ kind: 'hush', x, z, angle: 0, size, lands: warning, warning, lasts }]);
      return;
    }
    const { size } = boss.marks.circle;
    const warning = tools.warning('circle');
    const out: Laid[] = [];
    const add = (x: number, z: number, later = 0): void => {
      const lands = warning + later;
      out.push({
        kind: 'circle',
        ...{ x: tenth(x), z: tenth(z), angle: 0 },
        ...{ size, lands, warning: lands },
      });
    };
    const parts = shuffled(tools.random, tools.standing()).filter(({ id }) => this.joined.has(id));
    let most = mostMarks(tools.counted());
    const [first] = parts;
    if (wave === 'walk' && first) {
      // Two fingers, one after the other, along the bed and over wherever somebody stands.
      const [x, z] = [first.x - boss.arena.x, first.z - boss.arena.z];
      const isSouth = z > 12 && Math.abs(x) < 13;
      const way = tools.random() < 0.5 ? 1 : -1;
      for (let i = -2; i <= 2; i++) {
        const gone = i * STRIDE.far * way;
        const spot = atBed(boss, isSouth ? [x + gone, z] : [x, z + gone]);
        if (onBed(boss, spot)) add(spot.x, spot.z, (i + 2) * STRIDE.every);
      }
      most += out.length - 1;
    }
    for (const { x, z } of parts) {
      if (out.length >= most) break;
      if (out.every((one) => Math.hypot(one.x - x, one.z - z) >= APART)) add(x, z);
    }
    if (out.length > 0) tools.lay(now, out);
  }
}

const tenth = (value: number): number => Math.round(value * 10) / 10;
