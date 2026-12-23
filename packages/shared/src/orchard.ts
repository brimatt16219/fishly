import type { FruitId, OrchardRules, OrchardTree } from '@fishly/content';
import { stream } from './random.ts';

/** Fruit that somebody shook into the stream, and how many seconds ago. */
export interface Fall {
  tree: string;
  fruit: FruitId;
  ago: number;
}

/** Whether its fruit is still in the water. */
export const floats = ({ lasts }: OrchardRules, ago: number): boolean => ago >= 0 && ago < lasts;

/** Whether a tree shaken so long ago bears again. */
export const bearsAgain = ({ bears }: OrchardRules, ago: number): boolean => ago >= bears;

/** The tree a player at a spot can shake, the nearest if there are two, whether it bears or not. */
export function treeAt(
  { trees, reach }: OrchardRules,
  x: number,
  z: number,
  slack = 0,
): OrchardTree | undefined {
  const away = (tree: OrchardTree): number => Math.hypot(tree.x - x, tree.z - z);
  const [nearest] = trees
    .filter((tree) => away(tree) <= reach + slack)
    .sort((a, b) => away(a) - away(b));
  return nearest;
}

/** The fruit a bobber lies among, the last fallen if two lie together. */
export function fruitAt(
  rules: OrchardRules,
  falls: readonly Fall[],
  x: number,
  z: number,
): FruitId | undefined {
  const near = falls.filter(({ tree, ago }) => {
    const drop = rules.trees.find(({ id }) => id === tree)?.drop;
    return drop && floats(rules, ago) && Math.hypot(drop.x - x, drop.z - z) <= rules.radius;
  });
  return near.reduce<Fall | undefined>(
    (last, fall) => (last && last.ago <= fall.ago ? last : fall),
    undefined,
  )?.fruit;
}

/**
 * What comes down from a tree. The grafted one gives by its shares, and gold
 * for certain once it has given none for so many shakes. Server only: the
 * shares are handed in from the secret half.
 */
export function fruitOf(
  tree: Pick<OrchardTree, 'bears'>,
  grafted: { shares: Readonly<Record<FruitId, number>>; goldenBy: number },
  sinceGolden: number,
  seed: number,
): FruitId {
  if (tree.bears !== 'grafted') return tree.bears;
  if (sinceGolden + 1 >= grafted.goldenBy) return 'golden';
  const shares = Object.entries(grafted.shares) as [FruitId, number][];
  let left = stream(seed, 'grafted')() * shares.reduce((sum, [, share]) => sum + share, 0);
  for (const [fruit, share] of shares) {
    left -= share;
    if (left < 0) return fruit;
  }
  return 'golden';
}
