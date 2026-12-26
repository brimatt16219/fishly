import type { HuntThing } from '@fishly/content';
import { type Nibbles, nibbleAt, nibblesOf } from '../../nibbles.ts';
import { createRandom, streamSeed } from '../../random.ts';
import type { HuntPlayer, HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'nibbles' }>;

/** A pull may come in this much after the bite is over, in seconds: it was made in time. */
const LATE = 0.45;
/** And a player may be so much farther off than their page thinks, in metres. */
const SLACK = 1;

/** How long it holds still, for so many who pulled at the bite. */
export const hauledFor = (
  { holds, eachMore, most }: Pick<Rules, 'holds' | 'eachMore' | 'most'>,
  hands: number,
): number => Math.min(most, holds + eachMore * Math.max(0, hands - 1));

/**
 * The Small Tug: it goes from one line of the clouds to another and plays with it. A few
 * twitches are nothing, and whoever pulls at one has to leave this line to the others.
 * Then it bites. If anybody pulls while it does, it is on that line for a while and can be
 * held; the more of them there were, the longer. What it has lost it does not get back.
 */
export class Nibble extends Thing<Rules> {
  private readonly random: () => number;
  private line = -1;
  private count = 0;
  private nibbles: Nibbles | undefined;
  private startedAt = 0;
  /** Who pulled at a twitch of this one, and who at its bite. */
  private readonly tooSoon = new Set<string>();
  private readonly pulled = new Set<string>();

  constructor(run: HuntRun, rules: Rules) {
    super(run, rules);
    this.random = createRandom(streamSeed(run.seed, 'lines'));
  }

  begin(now: number): void {
    this.settle(now);
  }

  /** It has come to a line, and never to the one it was at. */
  private settle(now: number): void {
    const { run, rules } = this;
    const lines = run.hunt.way.corners.length;
    this.line =
      this.line < 0
        ? Math.floor(this.random() * lines)
        : (this.line + 1 + Math.floor(this.random() * (lines - 1))) % lines;
    this.nibbles = nibblesOf(rules, Math.floor(this.random() * 2 ** 31));
    this.startedAt = now;
    this.count = 0;
    this.tooSoon.clear();
    this.pulled.clear();
    run.place(run.way.stop(this.line), 0, now);
    run.enter('nibbles', now);
  }

  tick(now: number): void {
    const { run, rules, nibbles } = this;
    if (!nibbles) return;
    const long = now - run.moodAt;
    switch (run.mood) {
      case 'nibbles': {
        const gone = now - this.startedAt;
        this.count = nibbles.twitches.filter((at) => at <= gone).length;
        if (nibbleAt(nibbles, rules, gone) === 'bites') run.enter('bites', now);
        break;
      }
      case 'bites':
        if (long >= rules.bite + LATE) run.enter('slips', now);
        break;
      case 'hauls':
        if (long < hauledFor(rules, this.pulled.size)) break;
        run.pull?.end(now);
        run.enter('slips', now);
        break;
      case 'slips':
        if (long >= rules.moves) this.settle(now);
        break;
    }
  }

  /** It never goes with a line on it. */
  override get mayLeave(): boolean {
    return this.run.mood !== 'hauls';
  }

  override touched(): string {
    return this.run.mood === 'slips'
      ? 'It has gone to another line.'
      : 'It is not on the hook yet. Wait for the bite, and pull!';
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near + SLACK) return undefined;
    // The others at the bite pull with whoever was first.
    const isLate = run.mood === 'hauls' && now - run.moodAt < rules.bite;
    if (run.mood !== 'nibbles' && run.mood !== 'bites' && !isLate) return undefined;
    if (this.pulled.has(id)) return undefined;
    if (this.tooSoon.has(id)) return false;
    if (run.mood === 'nibbles') {
      this.tooSoon.add(id);
      return false;
    }
    this.pulled.add(id);
    if (run.mood === 'bites') {
      run.enter('hauls', now);
      run.pull?.begin(now);
    }
    return true;
  }

  /** How often it has twitched at this line; the line, and how many pulled at the bite. */
  override get sight(): ThingSight {
    return { count: this.count, taken: [Math.max(0, this.line), this.pulled.size], next: 0 };
  }
}
