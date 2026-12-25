import type { StrayRules, StrayWeather } from '@fishly/content';
import { HuntWay } from './hunt/way.ts';

/**
 * Where the four stray weathers are (`packages/content/src/strays.ts`). It follows from the
 * real time alone, which is handed in, so nothing is stored and every server agrees.
 */

const ways = new WeakMap<StrayWeather, HuntWay>();
const wayOf = (stray: StrayWeather): HuntWay => {
  let way = ways.get(stray);
  if (!way) {
    way = new HuntWay({ corners: stray.way, closed: true });
    ways.set(stray, way);
  }
  return way;
};

/** The middle of one, and which way it wanders. */
export function strayAt(
  { speed }: Pick<StrayRules, 'speed'>,
  stray: StrayWeather,
  seconds: number,
) {
  const way = wayOf(stray);
  const { x, z, heading } = way.at((stray.from + speed * seconds) % way.length);
  return { x, z, heading };
}

/** The one that a spot lies under, if any does. */
export const strayOver = (
  rules: StrayRules,
  x: number,
  z: number,
  seconds: number,
): StrayWeather | undefined =>
  rules.weathers.find((stray) => {
    const at = strayAt(rules, stray, seconds);
    return Math.hypot(at.x - x, at.z - z) <= rules.radius;
  });
