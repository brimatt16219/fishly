import type { HuntThing } from '@fishly/content';
import { createRandom, streamSeed } from '../../random.ts';
import type { HuntPlayer, HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

export type DepthRules = Extract<HuntThing, { kind: 'depths' }>;

/** The mark a line stops at with this share of the gauge out: each has the same share of it. */
export function depthMark({ marks }: DepthRules, out: number): number {
  const share = Number.isFinite(out) ? Math.min(1, Math.max(0, out)) : 0;
  return Math.min(marks.length - 1, Math.floor(share * marks.length));
}

/** The share of the gauge that has run down after holding for so long. */
export const depthOut = ({ marks, runs }: DepthRules, seconds: number): number =>
  Math.min(1, Math.max(0, seconds / (runs * marks.length)));

/** Metres of line that are out, for the gauge alone. */
export function depthMetres({ marks }: DepthRules, out: number): number {
  const into = Math.min(1, Math.max(0, out)) * marks.length;
  const mark = Math.min(marks.length - 1, Math.floor(into));
  const from = marks[mark - 1]?.metres ?? 0;
  return Math.round(from + ((marks[mark]?.metres ?? 0) - from) * (into - mark));
}

/**
 * What Took the Sinker: it is too heavy to stay anywhere, and lies at another mark every
 * half minute. Nobody sees which. A line holds only if it was let down to that mark; one
 * that finds nothing comes back trembling, which tells whoever holds it whether to go
 * deeper, and tells all that it is not there. Whoever listens at the edge rules a mark out
 * for all as well, and needs no rod for that.
 */
export class Depths extends Thing<DepthRules> {
  private readonly random: () => number;
  private mark = -1;
  private readonly ruled = new Set<number>();
  private readonly heard = new Set<string>();

  constructor(run: HuntRun, rules: DepthRules) {
    super(run, rules);
    this.random = createRandom(streamSeed(run.seed, 'depths'));
  }

  begin(now: number): void {
    this.settle(now);
  }

  /** It has come to lie somewhere, and never where it lay before. */
  private settle(now: number): void {
    const { run, rules } = this;
    const count = rules.marks.length;
    this.mark =
      this.mark < 0
        ? Math.floor(this.random() * count)
        : (this.mark + 1 + Math.floor(this.random() * (count - 1))) % count;
    this.ruled.clear();
    this.heard.clear();
    run.enter('lies', now);
    run.pull?.begin(now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const long = now - run.moodAt;
    if (run.mood === 'lies' && long >= rules.lies) {
      run.pull?.end(now);
      run.enter('sinks', now);
    } else if (run.mood === 'sinks' && long >= rules.sinks) this.settle(now);
  }

  override touched(): string {
    return 'It is on its way to another mark. Wait a moment.';
  }

  override misses(out: number | undefined): string | undefined {
    const { marks } = this.rules;
    const at = depthMark(this.rules, out ?? 0);
    if (at === this.mark) return undefined;
    this.ruled.add(at);
    const way = at < this.mark ? 'The line trembles: deeper!' : 'The line hangs dead: too deep!';
    return `Nothing at ${marks[at]?.name}. ${way}`;
  }

  /** One mark fewer to try, the farthest from it first, and never the one it is at. */
  override work({ id, x, z }: HuntPlayer): boolean | undefined {
    const { run, rules } = this;
    if (run.mood !== 'lies' || run.away(x, z) > rules.near + 1) return undefined;
    if (this.heard.has(id)) return undefined;
    this.heard.add(id);
    let best = -1;
    rules.marks.forEach((_, i) => {
      if (i === this.mark || this.ruled.has(i)) return;
      if (best < 0 || Math.abs(i - this.mark) > Math.abs(best - this.mark)) best = i;
    });
    if (best >= 0) this.ruled.add(best);
    return true;
  }

  /** The marks it is known not to be at. */
  override get sight(): ThingSight {
    return { count: 0, taken: [...this.ruled].sort((a, b) => a - b), next: 0 };
  }
}
