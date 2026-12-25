import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import type { OnWay } from '../way.ts';
import type { Side } from './quarrel.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'sides' }>;

/** The side of a body that a spot is on: 0 to its left, 1 to its right. */
export const sideOf = (at: OnWay, x: number, z: number): Side =>
  (x - at.x) * Math.cos(at.heading) - (z - at.z) * Math.sin(at.heading) < 0 ? 0 : 1;

/** How many lines have to be on the weaker side, of so many in all. */
export const linesNeeded = ({ eachMore }: Pick<Rules, 'eachMore'>, lines: number): number =>
  Math.max(1, Math.floor(lines / eachMore));

/** Whether so many lines and anchors to its left and right hold it from both sides. */
export function holdsBoth(
  rules: Pick<Rules, 'eachMore'>,
  lines: readonly [number, number],
  anchors: readonly [boolean, boolean],
): boolean {
  const all = lines[0] + lines[1];
  const needed = linesNeeded(rules, all);
  return all > 0 && lines.every((count, side) => count + (anchors[side] ? 1 : 0) >= needed);
}

/**
 * Bergback: pull at it from one side and it simply goes round. It tires only while enough
 * lines hold it on its other side as well. An anchor thrown over its back holds there as one
 * line would, and comes off as it rolls, which it does again and again, to its weaker side.
 */
export class Sides extends Thing<Rules> {
  private readonly anchors: [boolean, boolean] = [false, false];
  /** Who has thrown one since it last rolled. */
  private readonly threw = new Set<string>();
  private rollsAt = 0;

  begin(now: number): void {
    this.rollsAt = now + this.rules.every;
    this.run.enter('lumbers', now);
    this.run.pull?.begin(now);
  }

  private get lines(): [number, number] {
    const { run } = this;
    const at = run.at();
    const count: [number, number] = [0, 0];
    for (const { id, x, z } of run.everybody()) if (run.pull?.has(id)) count[sideOf(at, x, z)]++;
    return count;
  }

  override drain(_id: string, amount: number): number {
    const { run, rules } = this;
    const isHeld = run.mood !== 'rolls' && holdsBoth(rules, this.lines, this.anchors);
    return isHeld ? Math.max(0, run.strength - amount) : run.strength;
  }

  tick(now: number): void {
    const { run, rules } = this;
    switch (run.mood) {
      case 'lumbers':
        if (now >= this.rollsAt - rules.warns) run.enter('sways', now);
        break;
      case 'sways':
        if (now < this.rollsAt) break;
        this.anchors.fill(false);
        this.threw.clear();
        run.enter('rolls', now);
        break;
      case 'rolls':
        if (now - run.moodAt < rules.rolls) break;
        this.rollsAt = now + rules.every;
        run.enter('lumbers', now);
        break;
    }
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules, anchors } = this;
    if (run.away(x, z, now) > rules.near + 1) return undefined;
    if (run.mood === 'rolls') return false;
    const far = sideOf(run.at(now), x, z) === 0 ? 1 : 0;
    // A second one on a side holds no more, and is thrown in as good faith.
    if (anchors[far] && this.threw.has(id)) return undefined;
    this.threw.add(id);
    anchors[far] = true;
    return true;
  }

  /** How many are needed on the weaker side; the lines to its left and right, and its anchors there. */
  override get sight(): ThingSight {
    const { lines, anchors, rules } = this;
    return {
      count: linesNeeded(rules, lines[0] + lines[1]),
      taken: [...lines, ...anchors.map(Number)],
      next: 0,
    };
  }
}
