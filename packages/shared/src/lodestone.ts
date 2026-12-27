import type { AreaId, LodeRules } from '@fishly/content';

/**
 * The sliding bobbers of Lodestone Rock. From where one came down it goes straight to the
 * stone, always as fast, and rests there. The room reckons where it was as a fish took it, and
 * every page draws it on its way, by the same rule and without a word between them.
 */

type Spot = { x: number; z: number };
type Water = { area: AreaId; habitat: string };

/** Whether a water is one of the pool about the stone. */
export const isLodeWater = (rules: LodeRules, { area, habitat }: Water): boolean =>
  area === rules.area &&
  (habitat === rules.open ||
    habitat === rules.foot.habitat ||
    rules.irons.some((iron) => iron.habitat === habitat));

/** Whether a spot is over the pool about the stone, by how far it is from it. */
export const isByStone = ({ x, z }: LodeRules, spot: Spot, within = 13): boolean =>
  Math.hypot(spot.x - x, spot.z - z) < within;

/** Where a bobber is so many seconds after it was at a spot. */
export function lodeSlide(rules: LodeRules, from: Spot, seconds: number): Spot {
  const [dx, dz] = [from.x - rules.x, from.z - rules.z];
  const away = Math.sqrt(dx * dx + dz * dz);
  if (away <= rules.stops) return from;
  const left = Math.max(rules.stops, away - rules.pace * Math.max(0, seconds));
  return { x: rules.x + (dx * left) / away, z: rules.z + (dz * left) / away };
}

/** Which water of the pool a spot is in: the foot of the stone, that of something of iron, or the open one. */
export function lodeWater<W extends Water>(rules: LodeRules, water: W, spot: Spot): W {
  if (!isLodeWater(rules, water)) return water;
  const away = ({ x, z }: Spot): number => Math.hypot(spot.x - x, spot.z - z);
  if (away(rules) <= rules.foot.r) return { ...water, habitat: rules.foot.habitat };
  const iron = rules.irons.find((one) => away(one) <= one.r);
  return { ...water, habitat: iron?.habitat ?? rules.open };
}
