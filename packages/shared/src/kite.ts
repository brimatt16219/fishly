import type { AreaId, KiteRules, Weather } from '@fishly/content';
import { inside } from './walk.ts';

/**
 * A bait on a kite, over the cloud under Kitehook Bluff. How long the button
 * is held says how much string is out, and that how high the bait hangs. The
 * page flies the kite by this while the button is down; the room is told the
 * share of the string with the cast, in place of how hard it was thrown, and
 * says which layer of air that is.
 */

/** Whether somebody stands where a line goes up on a kite: on the top of the bluff. */
export const fliesFrom = ({ top }: KiteRules, x: number, z: number): boolean => inside(top, x, z);

/** Where the bait hangs over, however high: straight out, at one distance. */
export function kiteSpot(
  { out }: KiteRules,
  x: number,
  z: number,
  facing: number,
): { x: number; z: number } {
  return { x: x + Math.sin(facing) * out, z: z + Math.cos(facing) * out };
}

/** The share of the string that is out after holding for so long: out to the end, and in again, and out. */
export function stringOut({ climbs, wind }: KiteRules, seconds: number, weather: Weather): number {
  const whole = climbs * (wind[weather] ?? 1);
  const turns = Math.max(0, seconds) / whole;
  const into = turns % 2;
  return into <= 1 ? into : 2 - into;
}

const share = (out: number): number => (Number.isFinite(out) ? Math.min(1, Math.max(0, out)) : 0);

/** Metres over the cloud that a bait hangs, with this share of the string out. */
export const hangsAt = ({ hangs }: KiteRules, out: number): number =>
  hangs.least + (hangs.most - hangs.least) * share(out);

/** The number of the layer it hangs in. */
export function bandAt({ bands }: KiteRules, out: number): number {
  let index = 0;
  bands.forEach(({ from }, i) => {
    if (share(out) >= from) index = i;
  });
  return index;
}

/** The water a bait is in, by how high it hangs over the cloud. Any other water stays what it is. */
export function kiteWater<W extends { area: AreaId; habitat: string }>(
  rules: KiteRules,
  water: W,
  out: number,
): W {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  return { ...water, habitat: rules.bands[bandAt(rules, out)]?.habitat ?? rules.habitat };
}
