import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import type { OnWay } from '../way.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'quarrel' }>;

/** One of the two of them, by its place in the list. */
export type Side = 0 | 1;

export function headAt({ heads }: Pick<Rules, 'heads'>, at: OnWay, side: Side) {
  const [across, ahead] = heads[side];
  const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
  return { x: at.x + sin * ahead + cos * across, z: at.z + cos * ahead - sin * across };
}

/** Which of them a line from a spot goes to: the nearer. */
export function nearerHead(rules: Pick<Rules, 'heads'>, at: OnWay, x: number, z: number): Side {
  const [one, other] = ([0, 1] as const).map((side) => {
    const head = headAt(rules, at, side);
    return Math.hypot(head.x - x, head.z - z);
  });
  return (one ?? 0) <= (other ?? 0) ? 0 : 1;
}

/**
 * The Quarrel: two of them in one knot, and each has a strength of its own. Tired alike they
 * give in. Let one fall too far behind, and the strong one gives it a bite of its own, from
 * which it recovers; being scolded keeps it from that for a while.
 */
export class Quarrel extends Thing<Rules> {
  private readonly left: [number, number] = [1, 1];
  private readonly lines = new Map<string, Side>();
  private hushedUntil = Number.NEGATIVE_INFINITY;
  /** Who has had a word with them since they were last quiet. */
  private readonly scolds = new Set<string>();

  begin(now: number): void {
    this.run.enter('bickers', now);
    this.run.pull?.begin(now);
  }

  override hooked({ id, x, z }: HuntPlayer, now: number): void {
    this.lines.set(id, nearerHead(this.rules, this.run.at(now), x, z));
  }

  /** Each of them is half of all there is to pull. */
  override drain(id: string, amount: number): number {
    const { left } = this;
    const side = this.lines.get(id) ?? 0;
    left[side] = Math.max(0, left[side] - amount * 2);
    return (left[0] + left[1]) / 2;
  }

  private get weaker(): Side {
    return this.left[0] <= this.left[1] ? 0 : 1;
  }

  tick(now: number): void {
    const { run, rules, left, weaker } = this;
    const behind = Math.abs(left[0] - left[1]);
    if (run.mood === 'feeds') {
      if (now - run.moodAt < rules.feeds) return;
      left[weaker] = Math.min(left[1 - weaker] ?? 1, left[weaker] + rules.gives);
      run.strength = (left[0] + left[1]) / 2;
      run.enter('bickers', now);
      return;
    }
    const allowed = run.counted === 1 ? rules.alone : rules.apart;
    if (behind > allowed && now >= this.hushedUntil) run.enter('feeds', now);
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near + 1) return undefined;
    if (now < this.hushedUntil && !this.scolds.has(id)) {
      // Two who say so are heard as well as one, and no longer.
      this.scolds.add(id);
      return true;
    }
    if (now < this.hushedUntil + rules.deaf) return false;
    this.scolds.clear();
    this.scolds.add(id);
    this.hushedUntil = now + rules.hush;
    // It had the bite between its teeth already, and pretends that it was for itself.
    if (run.mood === 'feeds') run.enter('bickers', now);
    return true;
  }

  /** What is left of each in hundredths, and whether they are being good just now. */
  override get sight(): ThingSight {
    const { left, run } = this;
    return {
      count: run.time < this.hushedUntil ? 1 : 0,
      taken: left.map((one) => Math.ceil(one * 100)),
      next: 0,
    };
  }
}
