import type { Row } from '../../maps/rows.ts';
import { DECK } from '../../maps/rows.ts';
import shape from '../simmerdown.json' with { type: 'json' };

/** The middle of Simmerdown in the sea. */
export const SIMMERDOWN_AT = { x: 90, z: -240 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Simmerdown in the sea, from the island's own middle. */
export const onSimmerdown = (x: number, z: number): { x: number; z: number } => ({
  x: round(SIMMERDOWN_AT.x + x),
  z: round(SIMMERDOWN_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's own. */
export const SPOTS = {
  kettle: spot('kettle'),
  forts: spot('forts'),
  knoll: spot('knoll'),
  /** Where the rafts of the Long Way Down set off. */
  river: { x: -12, z: 1 },
} as const;
/** What stood round the kettle of the smith who lives beside it stands round this now. */
const SMITH = { x: 28, z: -15.4 } as const;

/** The same in the sea, for what is written round them. */
export const KETTLE_ROCK_AT = onSimmerdown(SPOTS.kettle.x, SPOTS.kettle.z);
export const SMITH_AT = onSimmerdown(SMITH.x, SMITH.z);
export const FORTS_AT = onSimmerdown(SPOTS.forts.x, SPOTS.forts.z);
export const KNOLL_AT = onSimmerdown(SPOTS.knoll.x, SPOTS.knoll.z);

/**
 * Its heights over the sea, in metres. `garden` is the shelf that the kettle and the forts'
 * end of the river lie on, `upper` and `top` lead up to the kettle's rim, and `knoll` is the shrine's.
 */
export const LEVEL = shape.levels;
/** Round the shrine, a step over the knoll. */
export const SHRINE_Y = round(LEVEL.knoll + 0.7);
/** How far hot water stands over the ground that its kerb is laid on. */
export const BROUGHT_UP = 0.28;

/** The kettle on the summit, from its own middle: the ledge round it, and the water in it. */
export const KETTLE = {
  x: 0,
  z: 0,
  ledge: round(LEVEL.top + 0.9),
  water: round(LEVEL.top + 0.76),
  /** How far from its middle the water goes, and the ledge. */
  inner: 7.6,
  outer: 10.9,
  /** Where it stands on its fire. */
  foot: LEVEL.garden,
  /** What stands over it: the handle's lugs, and the mouth of the spout, which way that points and how high it is. */
  handle: round(LEVEL.top + 0.1),
  spout: { x: -9.95, z: 13.47, y: 12.35 },
} as const;

/** Its jetties: where each leaves the shore, and the way it goes, in degrees from +z towards +x. */
export const JETTIES = {
  street: { x: 2, z: 91, turn: 0 },
  kettle: { x: 0, z: -104.2, turn: 180 },
  knoll: { x: 90, z: -20.4, turn: 0 },
  forts: { x: -101, z: 18, turn: -90 },
  landing: { x: 94.2, z: 45, turn: 90 },
} as const;
/** Where a jetty leaves the shore of an island, and the way it goes. */
export interface Jetty {
  x: number;
  z: number;
  turn: number;
}

/** A spot so far out along a jetty, and so far to one side of it. */
export const offJetty = ({ x, z, turn }: Jetty, side: number, out: number) => {
  const [sin, cos] = [
    Math.round(Math.sin((turn * Math.PI) / 180)),
    Math.round(Math.cos((turn * Math.PI) / 180)),
  ];
  return { x: round(x + sin * out + cos * side), z: round(z + cos * out - sin * side) };
};
/** Its planks, a lamp at its end and the bell at its foot. */
export const jettyWalk = (jetty: Jetty): Row[] =>
  (['dock-straight', 'dock-straight', 'dock-end'] as const).map((model, i) => {
    const { x, z } = offJetty(jetty, 0, i * 3);
    return [model, x, 0, z, jetty.turn];
  });
export const jettyLamp = (jetty: Jetty): Row => {
  const { x, z } = offJetty(jetty, -2.3, 7.2);
  return ['lantern-post', x, DECK, z];
};
export const jettyBell = (jetty: Jetty): Row => {
  const { x, z } = offJetty(jetty, 2.8, -2.6);
  return ['landing-bell', x, LEVEL.sand, z, jetty.turn - 20];
};

/** The fort's outlines are round its own middle, as it was built (`fortPretend.json`). */
export const FORTS_CHAIR = { x: 4.6, z: 11.4 } as const;
/** What the rafts set off from and come out at, for `lines.ts` and whoever has to do with them. */
export const RAFTS = {
  start: shape.start,
  end: shape.end,
  /** The water at the start. */
  y: round(LEVEL.garden + BROUGHT_UP),
  board: { x: -2.4, z: -4.8 },
  landing: { x: 78, z: 13 },
} as const;
