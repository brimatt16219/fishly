import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'yawn' }>;

/** It has hardly settled when it yawns for the first time, so that whoever is there sees what this is. */
const FIRST_SLEEP = 14;

/**
 * Yawnshell: it sleeps, draws breath, and yawns; only while it yawns do lines
 * hold. Yawning is catching: each player who yawns at it while it sleeps, once
 * a sleep, takes some of the wait away.
 */
export class Yawn extends Thing<Rules> {
  private wakesAt = 0;
  private readonly yawned = new Set<string>();

  begin(now: number): void {
    this.run.enter('sleeps', now);
    this.wakesAt = now + Math.min(FIRST_SLEEP, this.rules.sleeps);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const since = now - run.moodAt;
    switch (run.mood) {
      case 'sleeps':
        if (now >= this.wakesAt) run.enter('draws', now);
        break;
      case 'draws':
        if (since < rules.draws) break;
        run.enter('yawns', now);
        run.pull?.begin(now);
        break;
      case 'yawns':
        if (since < rules.opens) break;
        run.enter('shuts', now);
        run.pull?.end(now);
        break;
      case 'shuts':
        if (since < rules.shuts) break;
        run.enter('sleeps', now);
        this.wakesAt = now + rules.sleeps;
        this.yawned.clear();
        break;
    }
  }

  /** It never goes with its mouth open. */
  override get mayLeave(): boolean {
    return this.run.mood === 'sleeps';
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near + 1) return undefined;
    if (run.mood !== 'sleeps' || this.yawned.has(id)) return false;
    this.yawned.add(id);
    const left = this.wakesAt - now;
    if (left > rules.soonest) this.wakesAt = now + Math.max(rules.soonest, left * rules.wakes);
    return true;
  }
}
