import { ASKING } from './places/swelter/asking.ts';
import { onSwelter } from './places/swelter/at.ts';
import { HUFF_TREES } from './places/swelter/huff.ts';
import { NIGHT_FLOWERS, SWEET_NOD } from './places/swelter/night.ts';
import { SHAPE } from './places/swelter/shape.ts';
import { CLOCK } from './places/swelter/town.ts';
import type { Shelter } from './swelterTypes.ts';

const { leaf, yard } = SHAPE;
const far = (z: number): number => onSwelter(0, z).z;

/** What Swelter does that a page draws: the rain itself is in `swelterRain.ts`. All spots are the sea's. */
export const SWELTER = {
  place: 'swelter',
  /** It rains on all of the island but these two: under the leaf, and in the Dry Yard. */
  shelters: [
    { ...onSwelter(leaf.x, leaf.z), halfX: leaf.halfX, halfZ: leaf.halfZ },
    { ...onSwelter(yard.x, yard.z), halfX: yard.radius, halfZ: yard.radius },
  ] satisfies Shelter[],
  /** The leaf over the town, and how high its rim is. */
  leaf: { ...onSwelter(leaf.x, leaf.z), halfX: leaf.halfX, halfZ: leaf.halfZ, y: leaf.y },
  clock: { ...CLOCK, ...onSwelter(CLOCK.x, CLOCK.z) },
  temple: {
    ...ASKING,
    x: onSwelter(ASKING.x, 0).x,
    foot: far(ASKING.foot),
    head: far(ASKING.head),
    hall: far(ASKING.hall),
    bowl: { ...ASKING.bowl, z: far(ASKING.bowl.z) },
    doors: ASKING.doors.map((door) => onSwelter(door.x, door.z)),
  },
  /** The offended trees of the Huff, as high as each is, and where sweet-nod grows. */
  huff: {
    y: SHAPE.levels.low,
    trees: HUFF_TREES.map(({ x, y, z, variant }) => ({
      ...onSwelter(x, z),
      y,
      tall: [4.6, 5.6, 6.6][variant] ?? 5,
    })),
    nods: SWEET_NOD.map(({ x, z }) => onSwelter(x, z)),
  },
  /** The great flowers of the Night Bed, and the hours at which they begin to open and to shut. */
  flowers: NIGHT_FLOWERS.map((flower) => ({ ...flower, ...onSwelter(flower.x, flower.z) })),
  opens: { from: 18.4, to: 5.2, takes: 1 },
} as const;
