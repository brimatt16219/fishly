import {
  ABOVE_AT,
  above,
  type Isle,
  levelOf,
  lineAbove,
  onDangles,
  SHAPE,
  seen,
} from './places/dangles/at.ts';
import { BOBBER } from './places/dangles/index.ts';
import type { DangleIsle, DanglesRules } from './types.ts';

/**
 * The Dangles (tasks 5.68.1 and 5.68.2). The clouds fish too, and what hangs on their lines
 * is islands. Up there one tugs at a line in time with its swing, the cloud thinks that it
 * has a bite and reels, and the whole isle goes up one height with everybody on it. Bridges
 * hold only between isles that hang level, and an isle that hangs over another has its
 * water, and its fish, fall into the other's pond.
 *
 * The ground is worked out by `tools/models/dangles_shape.mjs`. The numbers grew from the
 * plain test 5.65.3 (`placeTests.ts`): tug and not pull, four metres to a height.
 */
const NAMES: Readonly<Record<Isle, string>> = {
  first: 'First Bite',
  drippings: 'the Drippings',
  askew: 'Askew',
  sunny: 'the Sunny Side',
  loose: 'the Loose End',
};
/** The four ponds, and what lies round the jetty of the Loose End. */
export const PONDS: Readonly<Record<Isle, string>> = {
  first: 'first-pond',
  drippings: 'wet-pond',
  askew: 'askew-pond',
  sunny: 'sunny-pond',
  loose: 'loose-cloud',
};

const spot = ([x = 0, z = 0]: readonly number[]) => above({ x, z });
const { outline: _, ...stage } = { outline: 0, ...SHAPE.landings.first };
const out = (stage.turn * Math.PI) / 180;
/** A spot of the landing stage: metres to its side and outwards from its middle. */
export const onStage = (side: number, outwards: number): { x: number; z: number } => ({
  x: stage.x + Math.cos(out) * side + Math.sin(out) * outwards,
  z: stage.z - Math.sin(out) * side + Math.cos(out) * outwards,
});

const posts = SHAPE.spots.post as Readonly<Partial<Record<Isle, readonly number[]>>>;
const isle = (id: Isle): DangleIsle => {
  const { x, z, radius, rest } = SHAPE.isles[id];
  const room = SHAPE.rooms['dangles-isles'];
  const post = posts[id];
  return {
    ...{ id, name: NAMES[id], ...above({ x, z }), radius, rest },
    outline: lineAbove(room.isles[id].outline),
    ...(post && { post: spot(post) }),
    pond: { habitat: PONDS[id], outline: lineAbove(room.pools[id].outline) },
  };
};

export const DANGLES: DanglesRules = {
  place: 'the-dangles',
  area: 'the-dangles',
  room: 'dangles-isles',
  bobber: 'dangles-bobber',
  at: ABOVE_AT,
  height: SHAPE.height,
  heights: SHAPE.heights,
  lowest: SHAPE.lowest,
  isles: (['first', 'drippings', 'askew', 'sunny', 'loose'] as const).map(isle),
  bridges: SHAPE.bridges.map(({ id, a, b, x, z, turn, ...one }) => ({
    ...{ id, a: a as Isle, b: b as Isle, ...above({ x, z }), turn },
    ...('stair' in one && one.stair && { stair: true as const }),
  })),
  falls: SHAPE.falls.map(({ from, to, x, z, foot: [fx = 0, fz = 0], into }) => ({
    ...{ from: from as Isle, to: to as Isle, into: spot(into) },
    // From the lip of its spout, 1.1 m out from the edge of the 2.8 m that were kept for it.
    ...above({ x: fx + (x - fx) * 0.41, z: fz + (z - fz) * 0.41 }),
  })),
  met: { habitat: 'met-waters', share: 0.4 },
  through: { habitat: 'long-fall', share: 0.5 },
  reach: 2.4,
  swings: 2.4,
  window: 0.34,
  tugs: 4,
  forgets: 9,
  warns: { up: 3, down: 10 },
  rises: 4.5,
  hangs: 180,
  ride: {
    door: 'dangles-bite',
    seconds: 12,
    twitches: [1.6, 3.4],
    under: 5,
    lands: (
      [
        [0, 0.6],
        [1.3, 0.2],
        [-1.3, 0.2],
        [0.7, -1.1],
        [-0.7, -1.1],
        [2, -1.2],
      ] as const
    ).map(([side, outwards]) => above(onStage(side, outwards))),
  },
  loose: { ...above(seen('loose', 2.2, 1.8)), reach: 2.4 },
  nibbles: { twitches: [2, 4], gap: [1.7, 3.6], twitch: 0.5, bite: 1.5 },
  float: { ...onDangles(BOBBER.x, BOBBER.z), radius: BOBBER.radius },
};

export { levelOf, seen };
