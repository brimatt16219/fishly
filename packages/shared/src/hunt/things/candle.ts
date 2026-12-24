import type { HuntThing } from '@fishly/content';
import { Thing } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'candle' }>;

/**
 * The Walking Light: it goes round under the ice, and stops at every hole on its
 * way to look up. A line let down to it while it is there is taken at once.
 * Holes are what players saw (`HuntRun.holes`), so a chain of them has it stop
 * again and again.
 */
export class Candle extends Thing<Rules> {
  private readonly seen = new Map<number, number>();

  begin(now: number): void {
    this.run.enter('walks', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'looks') {
      if (now - run.moodAt < rules.looks) return;
      run.enter('walks', now);
      run.setSpeed(run.hunt.way.speed, now);
      return;
    }
    const at = run.at(now);
    // Only one that it is right beside: it looks up at the nearest point of its way.
    const next = run.way.at(run.along(now) + 0.35);
    for (const { id, x, z } of run.holes) {
      const away = Math.hypot(x - at.x, z - at.z);
      if (away > rules.sees || Math.hypot(x - next.x, z - next.z) < away) continue;
      if (now < (this.seen.get(id) ?? 0)) continue;
      this.seen.set(id, now + rules.again);
      run.setSpeed(0, now);
      run.enter('looks', now);
      return;
    }
  }

  /** It is one light, and whoever has a line down to it lights one of their own at it. */
  override hold(x: number, z: number, now: number): number | undefined {
    const { run } = this;
    if (run.isOver) return undefined;
    const at = run.at(now);
    return Math.hypot(at.x - x, at.z - z) <= run.hunt.reach ? 0 : undefined;
  }
}
