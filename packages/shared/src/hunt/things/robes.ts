import type { HuntThing } from '@fishly/content';
import type { HuntPlayer, HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'robes' }>;

/** Seconds by which a press may come before the drum: the rest of `slack` is after it, for it has to travel. */
const EARLY = 0.4;

/** Which stroke of the drum a press is for, and how far off it that is, in seconds. Less than 0 is early. */
export function strokeAt({ every }: Rules['drum'], since: number): { stroke: number; off: number } {
  const stroke = Math.round(since / every);
  return { stroke, off: since - stroke * every };
}

/**
 * The Empty Robes: a line of them goes round the aisle to a drum, and a fish swims in each
 * hood. They take no notice of anybody, unless somebody walks beside them for so many
 * steps, one with each stroke. Then a hood turns to that player, and whoever is in it
 * takes their hook, in whatever water is near. There are always more robes than players.
 */
export class Robes extends Thing<Rules> {
  private readonly count: number;
  private readonly gone = new Set<number>();
  /** The last stroke each has answered, or spoilt. */
  private readonly stepped = new Map<string, number>();

  constructor(run: HuntRun, rules: Rules, players: number) {
    super(run, rules);
    this.count = Math.min(rules.most, rules.least + rules.each * (players - 1));
  }

  begin(now: number): void {
    this.run.enter('marches', now);
  }

  tick(): void {}

  /** The robe nearest to a spot that somebody is still in, and how far off it is. */
  private nearest(x: number, z: number, now: number): { one: number; away: number } | undefined {
    const { run, rules } = this;
    let best: { one: number; away: number } | undefined;
    for (let one = 0; one < this.count; one++) {
      if (this.gone.has(one)) continue;
      const at = run.way.at(run.along(now) - one * rules.gap);
      const away = Math.hypot(at.x - x, at.z - z);
      if (!best || away < best.away) best = { one, away };
    }
    return best;
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if ((run.player(id)?.worked ?? 0) >= rules.steps) return undefined;
    const beside = this.nearest(x, z, now);
    if (!beside || beside.away > rules.near + 1) return undefined;
    const { stroke, off } = strokeAt(rules.drum, now - run.moodAt);
    const last = this.stepped.get(id) ?? -1;
    if (stroke <= last) return off < 0 ? false : undefined;
    const isGood = off <= rules.drum.slack && off >= -rules.drum.slack * EARLY;
    // Out of step: the next stroke is lost as well, so that nobody only drums on the button.
    this.stepped.set(id, isGood ? stroke : Math.max(stroke, last + 1));
    return isGood;
  }

  override hold(x: number, z: number, now: number, player?: string): number | undefined {
    const { run, rules } = this;
    if (run.isOver || player === undefined) return undefined;
    if ((run.player(player)?.worked ?? 0) < rules.steps) return undefined;
    const nearest = this.nearest(x, z, now);
    return nearest && nearest.away <= run.hunt.reach ? nearest.one : undefined;
  }

  override take(one: number): void {
    this.gone.add(one);
  }

  override giveBack(one: number): void {
    this.gone.delete(one);
  }

  override get sight(): ThingSight {
    return { count: this.count, taken: [...this.gone], next: 0 };
  }
}
