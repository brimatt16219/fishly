import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'strikes' }>;

/** How many of its marks are still lit, so long after it began to hum. The last goes out as it strikes. */
export const marksLeft = (
  { marks, warns }: Pick<Rules, 'marks' | 'warns'>,
  since: number,
): number => Math.max(0, Math.min(marks, Math.ceil(marks * (1 - since / warns))));

/**
 * The Stray Point: it can be held all the time, but lightning looks for it.
 * Whoever holds the button down as a bolt lands loses the line, and whoever has
 * let go keeps it. Somebody without a line may hum along with it before that.
 */
export class Strikes extends Thing<Rules> {
  private strikesAt = 0;
  private struck = 0;
  /** Who has hummed along with this one. */
  private readonly hummed = new Set<string>();

  begin(now: number): void {
    this.strikesAt = now + this.rules.every;
    this.run.enter('pulls', now);
    this.run.pull?.begin(now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'pulls' && now >= this.strikesAt - rules.warns) {
      this.hummed.clear();
      run.enter('hums', now);
    } else if (run.mood === 'hums' && now >= this.strikesAt) {
      run.pull?.shock(now);
      this.struck++;
      this.strikesAt = now + rules.every;
      run.enter('pulls', now);
    }
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules, hummed } = this;
    if (run.mood !== 'hums' || hummed.has(id) || run.pull?.has(id)) return undefined;
    if (run.away(x, z, now) > rules.near) return undefined;
    // The first steadies it. The others are heard, and paid, all the same.
    if (hummed.size === 0) run.strength = Math.max(0.01, run.strength - rules.helps);
    hummed.add(id);
    return true;
  }

  override get sight(): ThingSight {
    return { count: this.struck, taken: [], next: 0 };
  }
}
