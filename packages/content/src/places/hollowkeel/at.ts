import shape from '../hollowkeel.json' with { type: 'json' };

/** The middle of Hollowkeel in the sea. */
export const HOLLOWKEEL_AT = { x: -195, z: 140 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Hollowkeel in the sea, from the island's own middle. */
export const onHollowkeel = (x: number, z: number): { x: number; z: number } => ({
  x: round(HOLLOWKEEL_AT.x + x),
  z: round(HOLLOWKEEL_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's own. */
export const SPOTS = {
  reef: spot('reef'),
  light: spot('light'),
  drizzle: spot('drizzle'),
  bar: spot('bar'),
} as const;
/** Two of them in the sea, for what is written round them. */
export const SNUFFED_LIGHT_AT = onHollowkeel(SPOTS.light.x, SPOTS.light.z);
export const DRIZZLE_END_AT = onHollowkeel(SPOTS.drizzle.x, SPOTS.drizzle.z);
export const LEVEL = shape.levels;

/** The door without a house, round the middle of Gullwing Bar (`insides/tidyFlat.ts`). */
export const BAR_DOOR = { x: 2.4, z: -3.4 } as const;
