import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'lure' }>;

/**
 * Nobody's Ship: it is a ship for as long as nobody rings. Enough bells, and
 * the whole hull opens: that is its mouth, and every line goes in there. A hook
 * thrown at the ship has it dive in alarm, once a visit, and come up farther on.
 */
export class Lure extends Thing<Rules> {
  private rung = 0;
  private longer = 0;
  private hasFled = false;
  private readonly again = new Map<string, number>();

  begin(now: number): void {
    this.pose(now);
  }

  private pose(now: number): void {
    const { run } = this;
    this.rung = 0;
    this.again.clear();
    run.enter('poses', now);
    run.setSpeed(run.hunt.way.speed, now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const since = now - run.moodAt;
    switch (run.mood) {
      case 'under':
        if (since >= rules.flees.seconds) this.pose(now);
        break;
      case 'gapes':
        if (since < rules.gapes + this.longer) break;
        run.pull?.end(now);
        run.enter('shuts', now);
        break;
      case 'shuts':
        if (since >= rules.shuts) this.pose(now);
        break;
    }
  }

  override touched(now: number): string | undefined {
    const { run, rules } = this;
    if (run.mood !== 'poses') return undefined;
    if (this.hasFled) return 'It is a ship as long as nobody rings. Ring your bell!';
    this.hasFled = true;
    const { metres, seconds } = rules.flees;
    run.setSpeed(metres / seconds, now);
    run.enter('under', now);
    return 'Your hook went through the man at the rail, and the whole ship took fright.';
  }

  override get mayLeave(): boolean {
    return this.run.mood === 'poses';
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near || now < (this.again.get(id) ?? 0)) return undefined;
    if (run.mood === 'gapes') {
      // Somebody without a line rings on, and it goes on listening.
      if (run.pull?.has(id)) return undefined;
      this.again.set(id, now + rules.stays.again);
      this.longer = Math.min(rules.stays.most, this.longer + rules.stays.seconds);
      return true;
    }
    if (run.mood !== 'poses') return undefined;
    this.again.set(id, now + rules.again);
    this.rung++;
    if (this.rung >= rules.rings) {
      this.longer = 0;
      run.setSpeed(0, now);
      run.enter('gapes', now);
      run.pull?.begin(now);
    }
    return true;
  }

  /** The bells it has heard since it was last open. */
  override get sight(): ThingSight {
    const isOpen = this.run.mood === 'gapes';
    return { count: isOpen ? this.rules.rings : this.rung, taken: [], next: 0 };
  }
}
