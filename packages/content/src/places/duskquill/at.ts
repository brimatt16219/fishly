import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../duskquill.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Duskquill in the sea: the lawn between the outer court and the river of ink. */
export const DUSKQUILL_AT = { x: 565, z: 310 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Duskquill in the sea, from the island's own middle. */
export const onDuskquill = (x: number, z: number): { x: number; z: number } => ({
  x: round(DUSKQUILL_AT.x + x),
  z: round(DUSKQUILL_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  'lending-rocks': spot('lending-rocks'),
  'brushwork-cove': spot('brushwork-cove'),
  'skyglass-flats': spot('skyglass-flats'),
  'lodestone-rock': spot('lodestone-rock'),
};
const inSea = (id: OldSpot) => onDuskquill(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  rocks: inSea('lending-rocks'),
  cove: inSea('brushwork-cove'),
  flats: inSea('skyglass-flats'),
  lodestone: inSea('lodestone-rock'),
} as const;

/** Its heights over the sea: beach, lawn, ink, the three terraces of the castle, and the hills. */
export const LEVEL = shape.levels;

/** The landing, and the two of the old places that have a new one. The Rocks and the Flats kept theirs. */
export const JETTY = { x: -4, z: 94, turn: 0 } as const;
export const JETTIES = {
  'brushwork-cove': { x: 80.6, z: -66, turn: 90 },
  'lodestone-rock': { x: -100.4, z: 44, turn: -90 },
} as const;
/** The middle of the landing's last piece, where a boat is called. */
export const LANDING = offJetty(JETTY, 0, 6);

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (at: OldSpot, rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, ...rest]): Row => [
      model,
      round(x + SPOTS[at].x),
      y,
      round(z + SPOTS[at].z),
      ...rest,
    ],
  );
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);

const pair = ([x = 0, z = 0]: readonly number[]) => ({ x, z });
/** The great tower with the dome of the observatory, the parts of the castle, and its two towers that stand apart. */
export const DOME = pair(shape.dome);
export const CASTLE = shape.castle;
export const NEEDLE = shape.needle;
export const SEATOWER = shape.seatower;
const GATE = CASTLE.find(({ kind }) => kind === 'gate');
/** The great door of the castle, at the top of the stairs. */
export const CASTLE_DOOR = {
  x: GATE?.x ?? 0,
  z: round((GATE?.z ?? 0) + 1),
  y: LEVEL.third,
} as const;

/** Where the west range breaks off: from the upper terrace into what is left of the lost wing. */
export const WING_DOOR = { x: -57, z: -20.8 } as const;

/** The outer court: its gatehouse over the way in, and what stands inside the wall. */
export const GATEHOUSE = { x: -6, z: 56 } as const;
export const STABLE = { x: -31.6, z: 44.4 } as const;
export const LODGE = { x: -23, z: 14.6 } as const;
export const GLASSHOUSE = { x: 5.6, z: 20.4 } as const;
export const FOUNDER = { x: -14.4, z: 37 } as const;
/** The great orrery in the forecourt. */
export const ORRERY = { x: -7.4, z: -15.6 } as const;
/** The lane: the shop, the light by the landing, and the houses: x, z, which way the door looks, and which of the five. */
export const SHOP = { x: 5, z: 73.4, turn: 0 } as const;
export const BEACON = { x: 5.4, z: 90 } as const;
export const HOUSES = [
  [-12.4, 69.6, 0, 0],
  [-20.6, 69, 6, 1],
  [-29.4, 67.2, 10, 4],
  [-38, 64.4, 22, 3],
  [-13, 84.6, 180, 2],
  [-22.4, 83.8, 187, 3],
  [-32, 81.4, 200, 0],
  [15.4, 72.2, -8, 1],
] as const;
/** The mouth in the rock that the ink comes out of, and where it comes down. */
export const CULVERT = { x: 28, z: -66.4, turn: 20 } as const;
export const INKFALL = { x: 29.4, z: -64.2, from: LEVEL.third + 0.8, to: LEVEL.ink } as const;
/** The leaning tower on the crag, and the beast on the down. */
export const WATCH = { x: -66.4, z: 71.6 } as const;
export const BONES = { x: 67, z: -30 } as const;
export const OLD_TREE = { x: -95.6, z: -10, size: 0.84 } as const;
/** What the page moves or lights there by itself, from the middle of the island. */
export const DUSK_SPOTS = {
  lawn: LEVEL.lawn,
  yard: LEVEL.yard,
  orrery: { ...ORRERY, y: LEVEL.lawn },
  dome: { ...DOME, y: LEVEL.third },
  beacon: { ...BEACON, y: LEVEL.sand },
  inkfall: INKFALL,
  founder: { ...FOUNDER, y: LEVEL.yard },
  tree: { ...OLD_TREE, y: LEVEL.heap },
} as const;
