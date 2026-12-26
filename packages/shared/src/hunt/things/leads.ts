import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import type { Side } from './quarrel.ts';
import { linesNeeded, sideOf } from './sides.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'leads' }>;

/** Seconds from one look at where it should be to the next. */
const LOOKS = 1;

/** How many of the places where it is to be turned lie behind it, so far along its way. */
export const turnsBehind = ({ turns }: Pick<Rules, 'turns'>, share: number): number =>
  turns.filter((turn) => share >= turn).length;

/** The side it is to turn to after so many of them: first to its left, where the shore is. */
export const wantedAfter = (behind: number): Side => (behind % 2 === 0 ? 0 : 1);

/**
 * The One Outside: nobody lands it. As its strength goes, so it comes along its way, but only
 * while enough lines are on the side it is to turn to. That side changes at every point of the
 * shore, where it shakes every line off. A boat with a lamp can be sent there and stands for one line. With nobody there it
 * swings out again, and never farther than to the last point.
 */
export class Leads extends Thing<Rules> {
  private behind = 0;
  /** When it was last held, when it last thought about where it is, and until when the boat stays. */
  private heldAt = 0;
  private lookedAt = 0;
  private tickedAt = 0;
  private boatUntil = Number.NEGATIVE_INFINITY;
  private readonly sent = new Set<string>();

  begin(now: number): void {
    this.heldAt = now;
    this.lookedAt = now;
    this.tickedAt = now;
    this.run.place(0, 0, now);
    this.run.enter('follows', now);
    this.run.pull?.begin(now);
  }

  private get lines(): [number, number] {
    const { run } = this;
    const at = run.at();
    const count: [number, number] = [0, 0];
    for (const { id, x, z } of run.everybody()) if (run.pull?.has(id)) count[sideOf(at, x, z)]++;
    return count;
  }

  private get hasBoat(): boolean {
    return this.run.time < this.boatUntil;
  }

  /** Whether enough are where it is to go, and somebody at all has a line on it. */
  private get isHeld(): boolean {
    const { lines, rules } = this;
    const all = lines[0] + lines[1];
    const there = lines[wantedAfter(this.behind)] + (this.hasBoat ? 1 : 0);
    return all > 0 && there >= linesNeeded(rules, all);
  }

  override drain(_id: string, amount: number): number {
    const { run } = this;
    return this.isHeld ? Math.max(0, run.strength - amount) : run.strength;
  }

  tick(now: number): void {
    const { run, rules } = this;
    const passed = now - this.tickedAt;
    this.tickedAt = now;
    const behind = turnsBehind(rules, 1 - run.strength);
    if (behind > this.behind) {
      this.behind = behind;
      this.boatUntil = now;
      this.sent.clear();
      // It shakes off every line at a point, so nobody holds one from far behind it: they go
      // along, and round to the other side. It waits for them a little.
      run.pull?.begin(now);
      this.heldAt = now + 2 * rules.minds;
    }
    if (this.isHeld) {
      this.heldAt = Math.max(this.heldAt, now);
      if (run.mood !== 'follows') run.enter('follows', now);
    } else if (now - this.heldAt > rules.minds) {
      if (run.mood !== 'strays') run.enter('strays', now);
      const last = 1 - (rules.turns[this.behind - 1] ?? 0);
      run.strength = Math.max(run.strength, Math.min(last, run.strength + rules.swings * passed));
    }
    if (now - this.lookedAt < LOOKS) return;
    this.lookedAt = now;
    this.follow(now);
  }

  /** It swims to where it should be by now, in the second until the next look. */
  private follow(now: number): void {
    const { run } = this;
    const along = run.along(now);
    const speed = (run.way.length * (1 - run.strength) - along) / LOOKS;
    const steady = Math.abs(speed) < 0.02 ? 0 : speed;
    if (steady !== run.going.speed) run.place(along, steady, now);
  }

  override tired(now: number): void {
    this.run.place(this.run.way.length, 0, now);
    super.tired(now);
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near + 1) return undefined;
    // It takes no second boat, and whoever called for one too has helped as well.
    if (this.hasBoat && this.sent.has(id)) return undefined;
    if (!this.hasBoat) {
      this.sent.clear();
      this.boatUntil = now + rules.boat;
    }
    this.sent.add(id);
    return true;
  }

  /** How many are needed where it is to go; the lines there and on the other side, whether the boat is there, and which side that is. */
  override get sight(): ThingSight {
    const { lines, rules } = this;
    const wanted = wantedAfter(this.behind);
    return {
      count: linesNeeded(rules, lines[0] + lines[1]),
      taken: [lines[wanted], lines[wanted === 0 ? 1 : 0], this.hasBoat ? 1 : 0, wanted],
      next: 0,
    };
  }
}
