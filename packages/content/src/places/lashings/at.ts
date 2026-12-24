import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../lashings.json' with { type: 'json' };

/**
 * How Lashings is written (task 5.67.1). The town is a wheel: eleven wrecks lie
 * with their bows inwards round a lagoon, every 30 degrees, and where the
 * twelfth should be is a quay, on the side of the first camera. An angle is in
 * degrees from +z towards +x, as `turn` is; the quay lies at 45.
 */

/** Its middle in the sea: what cannot be read from `sea.ts` without a circle takes it from here. */
export const LASHINGS_AT = { x: -712, z: 312 } as const;
export const RING = shape.ring;
/** The quay's planks, the ships' decks, the decks at their sterns, and the lookout. */
export const LEVEL = {
  quay: shape.quay,
  deck: 2.4,
  aft: 4.2,
  top: shape.lookout.top,
  keel: shape.keelson.top,
} as const;

const round = (metres: number): number => Math.round(metres * 1000) / 1000;
const sine = (degrees: number): number => Math.sin((degrees * Math.PI) / 180);
const cosine = (degrees: number): number => Math.cos((degrees * Math.PI) / 180);

/** A spot so many metres from the middle of the town, in the direction of an angle. */
export const polar = (angle: number, out: number): Corner => [
  round(out * sine(angle)),
  round(out * cosine(angle)),
];

export interface Frame {
  at: (u: number, v: number) => Corner;
  /** Rows written in the frame, moved to where it lies. */
  rows: (rows: readonly Row[]) => Row[];
  /** What a turn of nothing is in it, for people. */
  turn: number;
}

/** Spots and rows written round a middle of their own, all of it turned by an angle. */
export function frame([x, z]: Corner, turn: number): Frame {
  const [sin, cos] = [sine(turn), cosine(turn)];
  const at = (u: number, v: number): Corner => [
    round(x + u * cos + v * sin),
    round(z + v * cos - u * sin),
  ];
  return {
    at,
    turn,
    rows: (rows) =>
      rows.map(([model, u, y, v, own = 0, ...rest]): Row => {
        const [toX, toZ] = at(u, v);
        return [model, toX, y, toZ, round(own + turn), ...rest];
      }),
  };
}

/** The quay and everything before it, as the first camera sees it: x to the right, z towards it. */
export const QUAY = frame([0, 0], RING.berth);
/** The spot on a ship of the ring: `v` runs along her from -12 at her stern to 12 at her bow, which is at the lagoon. */
export const onShip = (angle: number): Frame => frame(polar(angle, RING.middle), angle + 180);
/** The thirteenth ship: `v` runs along her keel from where one steps onto it. */
export const KEEL = frame([-50, 64], 32);

/** The same in the sea, for people, shops and quests. */
export const inSea = ([x, z]: Corner): { x: number; z: number } => ({
  x: round(LASHINGS_AT.x + x),
  z: round(LASHINGS_AT.z + z),
});
export const SHAPE = shape;
