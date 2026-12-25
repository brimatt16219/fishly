import { onCrown } from './places/stormcrown/at.ts';
import { FORK_POSTS, GREAT_JAR } from './places/stormcrown/jarSpots.ts';
import type { AreaId } from './types.ts';

/**
 * The great jar of Lee Harbour (task 5.22): three times a day lightning runs round all
 * the points of the crown. Whoever has set a copper fork at one of the five posts by
 * then, one for each player and in any order, leads it into the jar, and the town has
 * light until the next. Then fish in the lee bite a little sooner, for everybody.
 */
export interface JarRules {
  area: AreaId;
  /** The hours of the day at which it runs. */
  runs: readonly number[];
  /** Where a fork can be set, and how near one has to be. */
  posts: readonly { id: string; x: number; y: number; z: number }[];
  reach: number;
  jar: { x: number; y: number; z: number };
  /** The water it shines on, and what the wait for a bite is multiplied by with one fork and with all of them. */
  habitat: string;
  wait: { one: number; all: number };
}

export const JAR: JarRules = {
  area: 'stormcrown-isles',
  runs: [4, 12, 20],
  posts: FORK_POSTS.map(({ id, x, y, z }) => ({ id, y, ...onCrown(x, z) })),
  reach: 2.4,
  jar: { ...onCrown(GREAT_JAR.x, GREAT_JAR.z), y: GREAT_JAR.y },
  habitat: 'lee-water',
  wait: { one: 0.95, all: 0.85 },
};
