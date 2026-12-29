import { DECK, type Row } from '../../maps/rows.ts';
import shape from '../hollowkeel.json' with { type: 'json' };

/** The middle of Hollowkeel in the sea. */
export const HOLLOWKEEL_AT = { x: -200, z: 143 } as const;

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
/** The jetties of the old places: where each leaves the shore, and the way it goes, in degrees from +z towards +x. */
export const JETTIES = {
  bar: { x: 50, z: 85, turn: 0 },
  drizzle: { x: -96.4, z: 18, turn: -90 },
  light: { x: 60, z: -76.6, turn: 180 },
} as const;
type Jetty = (typeof JETTIES)[keyof typeof JETTIES];

/** A spot so far out along a jetty, and so far to one side of it. */
export const offJetty = ({ x, z, turn }: Jetty, side: number, out: number) => {
  const [sin, cos] = [
    Math.round(Math.sin((turn * Math.PI) / 180)),
    Math.round(Math.cos((turn * Math.PI) / 180)),
  ];
  return { x: round(x + sin * out + cos * side), z: round(z + cos * out - sin * side) };
};
/** Its planks, and the lamp at its end. */
export const jettyWalk = (jetty: Jetty): Row[] =>
  (['dock-straight', 'dock-straight', 'dock-end'] as const).map((model, i) => {
    const { x, z } = offJetty(jetty, 0, i * 3);
    return [model, x, 0, z, jetty.turn];
  });
export const jettyLamp = (jetty: Jetty): Row => {
  const { x, z } = offJetty(jetty, -2.3, 7.2);
  return ['lantern-post', x, DECK, z];
};
