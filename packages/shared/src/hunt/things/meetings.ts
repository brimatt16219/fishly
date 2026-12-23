import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'meetings' }>;

/** Seconds it takes to be rid of a bell, and go down. */
const RINGS = 3.5;
/** What a connection adds to the moment somebody presses, in seconds, about. */
const LAG = 0.1;
/** Seconds between two answers of one player. */
const ANSWERS_AGAIN = 1.5;

/** How long after it came up a ring of its hum reaches somebody, over and over: seconds until the next. */
export function untilRing(hums: Rules['hums'], sinceUp: number, away: number): number {
  const phase = (sinceUp - away / hums.speed) % hums.every;
  return phase <= 0 ? -phase : hums.every - phase;
}

/**
 * The Hum Below: it crosses the sea under water and comes up again and again,
 * for a while each time. At each meeting everybody pulls at one of the bells
 * on its back; with that one off it goes down at once, and whoever wants to be
 * there for the next sails on ahead. What was pulled is kept for the next
 * meeting. Whoever answers its hum as a ring of it goes by keeps it up longer.
 */
export class Meetings extends Thing<Rules> {
  private won = 0;
  private upAt = 0;
  private downAt = 0;
  private longer = 0;
  private readonly answered = new Map<string, number>();

  begin(now: number): void {
    this.goDown(now);
    // One is met soon after it comes, wherever on its way that is.
    this.upAt = Math.ceil((this.run.along(now) + 12) / this.rules.every) * this.rules.every;
  }

  tick(now: number): void {
    const { run, rules } = this;
    switch (run.mood) {
      case 'under':
        if (run.along(now) >= this.upAt) this.comeUp(now);
        else if (run.along(now) >= run.way.length) run.finish(false, now);
        break;
      case 'up':
        // It minds a line, and nearly stops.
        run.setSpeed(run.pull && run.pull.count > 0 ? rules.held : rules.drifts, now);
        if (now >= this.downAt) this.goDown(now);
        break;
      case 'rings':
        if (now - run.moodAt < RINGS) break;
        run.strength = 1;
        this.goDown(now);
        break;
    }
  }

  private comeUp(now: number): void {
    const { run, rules } = this;
    run.enter('up', now);
    run.setSpeed(rules.drifts, now);
    this.downAt = now + rules.up;
    this.longer = 0;
    this.answered.clear();
    run.pull?.begin(now);
  }

  private goDown(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'up') run.pull?.end(now);
    run.enter('under', now);
    run.setSpeed(run.hunt.way.speed, now);
    this.upAt = run.along(now) + rules.every;
  }

  override tired(now: number): void {
    const { run, rules } = this;
    if (run.mood !== 'up') return;
    this.won++;
    if (this.won >= rules.wins) {
      run.finish(true, now);
      return;
    }
    run.pull?.stop();
    run.enter('rings', now);
    run.setSpeed(rules.held, now);
  }

  /** It never leaves anybody in the middle of a meeting. */
  override get mayLeave(): boolean {
    return this.run.mood === 'under';
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    const { hums, longer } = rules;
    if (run.mood !== 'up') return undefined;
    const at = run.at(now);
    const away = Math.hypot(at.x - x, at.z - z);
    if (away > hums.reach || now - (this.answered.get(id) ?? -99) < ANSWERS_AGAIN) return undefined;
    this.answered.set(id, now);
    const left = untilRing(hums, now - run.moodAt - LAG, away);
    if (Math.min(left, hums.every - left) > hums.slack) return false;
    const more = Math.min(longer.seconds, longer.most - this.longer);
    this.longer += more;
    this.downAt += more;
    return true;
  }

  override get sight(): ThingSight {
    // The water lies smooth over the place for a good while before.
    const isNext = this.run.mood === 'under' && this.upAt < this.run.way.length;
    return { count: this.won, taken: [], next: isNext ? this.upAt : 0 };
  }
}
