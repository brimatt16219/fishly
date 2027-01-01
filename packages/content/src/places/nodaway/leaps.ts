import type { GlidePoint } from '../../gliders.ts';
import { DRIFTING, LEVEL, NODAWAY_AT } from './at.ts';

/**
 * The long floating jumps of Nodaway, where the ground does not pull as it does elsewhere: over the
 * Bay of Stars from the Brink, by five rocks, to the Far Rim, and back. Each is a way written from end
 * to end, as those of the gliders are (`src/gliders.ts`), so the room and every page agree on it.
 * Written round the middle of the island.
 */
type Spot = readonly [x: number, y: number, z: number];

/** How far inside its edge one leaps from a rock, and comes down on the next. */
const INSIDE = 1.5;
/** One keeps to the right, so that whoever comes down does not stand on the stone for going back. */
const RIGHT = 1.15;
/** Metres over the straight line from end to end, at the top, and how many more for each metre of way. */
const ARCH = { least: 2.6, more: 0.13 } as const;

/** And how many more for each metre that the one end lies over the other. */
const STEEP = 0.12;

interface Ground {
  x: number;
  z: number;
  y: number;
  r: number;
}
const rock = (i: number): Ground => {
  const { x = 0, z = 0, y = 0, r = 0 } = DRIFTING[i - 1] ?? {};
  return { x, z, y, r };
};
/** A level place on the land, as though it were a rock of its own. */
const land = (x: number, z: number, y: number): Ground => ({ x, z, y, r: INSIDE });
const BRINK = land(20.6, 2.6, LEVEL.brink);
const RIM = land(87, 2, LEVEL.rim);
/** Down from the highest rock there is a short way to the meadow as well. */
const MEADOW = land(60, -47, LEVEL.lawn);

const two = (metres: number): number => Math.round(metres * 100) / 100;

const leap = (a: Ground, b: Ground) => {
  const far = Math.hypot(b.x - a.x, b.z - a.z);
  const [dx, dz] = [(b.x - a.x) / far, (b.z - a.z) / far];
  const beside = (one: Ground, along: number): Spot => [
    one.x + dx * along - dz * RIGHT,
    one.y,
    one.z + dz * along + dx * RIGHT,
  ];
  const from = beside(a, a.r - INSIDE);
  const to = beside(b, INSIDE - b.r);
  // The top of a way that ends lower has to be over its beginning as well.
  const arch =
    ARCH.least +
    ARCH.more * Math.hypot(to[0] - from[0], to[2] - from[2]) +
    Math.abs(to[1] - from[1]) * STEEP;
  const inSea = ([x, y, z]: Spot): GlidePoint => [
    two(NODAWAY_AT.x + x),
    two(y),
    two(NODAWAY_AT.z + z),
  ];
  const through = [0.14, 0.32, 0.5, 0.68, 0.86].map((share) =>
    inSea([
      from[0] + (to[0] - from[0]) * share,
      from[1] + (to[1] - from[1]) * share + arch * 4 * share * (1 - share),
      from[2] + (to[2] - from[2]) * share,
    ]),
  );
  return {
    from: inSea(from),
    through,
    to: inSea(to),
    turn: Math.round((Math.atan2(dx, dz) * 180) / Math.PI),
  };
};

export const LEAPS = {
  brinkone: leap(BRINK, rock(1)),
  onebrink: leap(rock(1), BRINK),
  onetwo: leap(rock(1), rock(2)),
  twoone: leap(rock(2), rock(1)),
  twothree: leap(rock(2), rock(3)),
  threetwo: leap(rock(3), rock(2)),
  threefour: leap(rock(3), rock(4)),
  fourthree: leap(rock(4), rock(3)),
  twofive: leap(rock(2), rock(5)),
  fivetwo: leap(rock(5), rock(2)),
  fiverim: leap(rock(5), RIM),
  rimfive: leap(RIM, rock(5)),
  fourdown: leap(rock(4), MEADOW),
} as const;
