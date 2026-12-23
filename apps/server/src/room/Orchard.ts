import { ORCHARD, type OrchardRules } from '@fishly/content';
import { GRAFTED } from '@fishly/content/secret';
import { bearsAgain, type Fall, floats, fruitAt, fruitOf, treeAt } from '@fishly/shared';

/** What fallen fruit does to a cast that lands among it. */
export interface UnderFruit {
  fruit?: Fall['fruit'];
  wait?: number;
  temporaryLuck?: number;
}

/**
 * The trees of Windfall Orchard in one room, the same for everyone in it: who
 * shakes one shakes it for all, and all may fish among what falls. Times are
 * in seconds.
 */
export class Orchard {
  private readonly shaken = new Map<string, { fruit: Fall['fruit']; at: number }>();
  private sinceGolden = 0;

  private readonly seed: () => number;
  private readonly rules: OrchardRules;

  constructor(seed: () => number, rules: OrchardRules = ORCHARD) {
    this.seed = seed;
    this.rules = rules;
  }

  /** What each tree gave last, and how long ago, until it bears again. */
  falls(now: number): Fall[] {
    return [...this.shaken]
      .map(([tree, { fruit, at }]) => ({ tree, fruit, ago: now - at }))
      .filter(({ ago }) => !bearsAgain(this.rules, ago));
  }

  /** Shakes a tree from where a player stands, or says why nothing falls. */
  shake(
    id: string,
    from: { x: number; z: number },
    slack: number,
    now: number,
  ): { fell: Fall } | { problem: 'away' | 'bare' } {
    const tree = treeAt(this.rules, from.x, from.z, slack);
    if (!tree || tree.id !== id) return { problem: 'away' };
    if (this.falls(now).some((fall) => fall.tree === id)) return { problem: 'bare' };
    const fruit = fruitOf(tree, GRAFTED, this.sinceGolden, this.seed());
    if (tree.bears === 'grafted') this.sinceGolden = fruit === 'golden' ? 0 : this.sinceGolden + 1;
    this.shaken.set(id, { fruit, at: now });
    return { fell: { tree: id, fruit, ago: 0 } };
  }

  /** What a bobber lies among, where fish wait for so much of the usual time as it is. */
  under(x: number, z: number, now: number, wait = 1): UnderFruit {
    const falls = this.falls(now).filter(({ ago }) => floats(this.rules, ago));
    const fruit = fruitAt(this.rules, falls, x, z);
    if (!fruit) return {};
    return {
      fruit,
      wait: Math.min(wait, this.rules.wait),
      ...(fruit === 'golden' && { temporaryLuck: this.rules.goldenLuck }),
    };
  }
}
