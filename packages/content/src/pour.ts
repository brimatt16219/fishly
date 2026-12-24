import { onSwelter } from './places/swelter/at.ts';
import { JUGS } from './places/swelter/jugs.ts';
import type { PourJug, PourRules } from './pourTypes.ts';

const SHELVES = ['court', 'four', 'three', 'two', 'one'] as const;

/** The two jugs of the next shelf that stand nearest to one, from left to right. */
function below({ shelf, x }: (typeof JUGS)[number]): PourJug['to'] {
  const next = SHELVES[SHELVES.indexOf(shelf) + 1];
  const [a, b] = JUGS.map((jug, at) => ({ ...jug, at }))
    .filter((jug) => jug.shelf === next)
    .sort((one, other) => Math.abs(one.x - x) - Math.abs(other.x - x));
  if (!a || !b) return null;
  return a.x < b.x ? [a.at, b.at] : [b.at, a.at];
}

/** By the jug of the lowest shelf that they come out of, from the left. */
const ROADS = [
  { habitat: 'basin-amber', words: 'The Basin runs amber.' },
  { habitat: 'basin-mint', words: 'The Basin runs mint green.' },
  { habitat: 'basin-rose', words: 'The Basin runs rose.' },
  { habitat: 'basin-milk', words: 'The Basin runs as white as milk.' },
  { habitat: 'basin-plum', words: 'The Basin runs plum.' },
  { habitat: 'basin-ink', words: 'The Basin runs as dark as ink.' },
] as const;
const LOWEST = JUGS.filter(({ shelf }) => shelf === 'one');

/**
 * The jugs of Swelter: they fill in the rain, and are tipped one into the next,
 * down from the court of the temple to the Basin. The rules are in
 * `packages/shared/src/pour.ts`.
 */
export const POUR: PourRules = {
  place: 'swelter',
  area: 'swelter',
  habitat: 'basin',
  jugs: JUGS.map((jug) => {
    const road = LOWEST.indexOf(jug);
    return {
      shelf: SHELVES.indexOf(jug.shelf),
      ...onSwelter(jug.x, jug.z),
      y: jug.y,
      to: below(jug),
      ...(road >= 0 && { road }),
    };
  }),
  roads: ROADS.map((road, i) => ({ ...road, x: onSwelter(LOWEST[i]?.x ?? 0, 0).x })),
  reach: 2.7,
  flight: 1.6,
  // From one jug to the next is some eight seconds' walk.
  own: 15,
  stands: 90,
  lasts: 45,
  most: 480,
  whole: 5,
};
