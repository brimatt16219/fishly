import type { HuntThing } from '@fishly/content';
import { type Random, stream } from '../../random.ts';
import type { HuntPlayer, HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'lure' }>;

/** Seconds from its last stroke until it listens, to shut its mouth, and between two rings of one player. */
const HUSH = 0.7;
const SHUTS = 1.6;
const RINGS_AGAIN = 0.22;
/** Once somebody has rung and nobody has for so long, it has heard what there is to hear. */
const HEARD = 2.2;
/** Seconds it drifts at first, so that whoever is there sees what this is. */
const FIRST = 4;

/**
 * Nobody's Ship: it drifts, strikes its bell some times over, and listens.
 * Whoever rings back as often is answered, and it opens its mouth: longer for
 * each more who had it right. With no right answer it strikes again.
 */
export class Lure extends Thing<Rules> {
  private readonly random: Random;
  private strokes = 0;
  private wait = FIRST;
  private longer = 0;
  private rangAt = 0;
  private readonly rung = new Map<string, { count: number; at: number }>();

  constructor(run: HuntRun, rules: Rules) {
    super(run, rules);
    this.random = stream(run.seed, 'strokes');
  }

  begin(now: number): void {
    this.run.enter('drifts', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const since = now - run.moodAt;
    switch (run.mood) {
      case 'drifts':
        if (since < this.wait) break;
        this.wait = rules.drifts;
        this.strokes = this.another();
        this.rung.clear();
        run.enter('calls', now);
        break;
      case 'calls':
        if (since < (this.strokes - 1) * rules.beat + HUSH) break;
        this.rangAt = 0;
        run.enter('listens', now);
        break;
      case 'listens':
        if (since >= rules.listens || (this.rangAt > 0 && now - this.rangAt > HEARD)) {
          this.judge(now);
        }
        break;
      case 'opens':
        if (since < rules.opens + this.longer) break;
        run.pull?.end(now);
        run.enter('shuts', now);
        break;
      case 'shuts':
        if (since >= SHUTS) run.enter('drifts', now);
        break;
    }
  }

  /** How often it strikes next: never as often as the last time. */
  private another(): number {
    const { least, most } = this.rules.strokes;
    const next = least + Math.floor(this.random() * (most - least));
    return next >= this.strokes && this.strokes > 0 ? next + 1 : next;
  }

  private judge(now: number): void {
    const { run, rules, strokes } = this;
    let right = 0;
    for (const [id, { count }] of this.rung) {
      if (count === strokes) right++;
      run.credit(id, count === strokes);
    }
    if (right === 0) {
      run.enter('drifts', now);
      return;
    }
    this.longer = Math.min(rules.longer.most, rules.longer.seconds * (right - 1));
    run.enter('opens', now);
    run.pull?.begin(now);
  }

  /** What a ring was worth is said once it has stopped listening, and not before. */
  override work({ id, x, z }: HuntPlayer, now: number): undefined {
    const { run, rules } = this;
    if (run.mood !== 'listens' || run.away(x, z, now) > rules.near + 1) return undefined;
    const known = this.rung.get(id) ?? { count: 0, at: Number.NEGATIVE_INFINITY };
    if (now - known.at < RINGS_AGAIN) return undefined;
    this.rung.set(id, { count: known.count + 1, at: now });
    this.rangAt = now;
    return undefined;
  }

  /** It never goes with its mouth open. */
  override get mayLeave(): boolean {
    return this.run.mood === 'drifts';
  }

  override get sight(): ThingSight {
    return { count: this.strokes, taken: [], next: 0 };
  }
}
