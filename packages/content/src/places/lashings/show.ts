import { inSea, KEEL, LEVEL, onShip, polar, SHAPE } from './at.ts';
import { DROP_LAMPS } from './quay.ts';
import { wreckAngle } from './ships.ts';

/**
 * What the page moves at Lashings (`apps/client/src/lashings`), where it is in
 * the sea: the ship that hangs, the lamps in the Drop, the pump and the bell.
 * None of it decides anything, so the room never asks.
 */
const { hung, keelson } = SHAPE;
const pump = onShip(wreckAngle('pumps'));
const KEEL_END = 8 * keelson.long;

export const LASHINGS_SHOW = {
  /** Her keel, and which way her bow points. She is 28 m long and 9 wide, and hangs from `from` on. */
  hung: {
    ...inSea([0, 0]),
    y: hung.keel,
    turn: hung.axis,
    half: { long: 14.6, wide: 5 },
    tall: 9,
    from: 22,
  },
  /** Her windows on the side of the first camera: along her, over her keel, and how far out the glass is. */
  windows: [
    [-11.4, 5.33, 3.9],
    [-9.7, 5.08, 4.21],
    [-6.9, 4.72, 4.51],
    [-2.6, 2.78, 4.73],
    [2.6, 2.81, 4.62],
  ],
  /** Lamps on the ends of ropes, and how far the light of one goes. */
  drop: { lamps: DROP_LAMPS.map(([x, z]) => inSea([x, z])), reach: 4.6 },
  /** Who has a stove: out of the roof of every sawn stern, and off Nettie's pot. */
  chimneys: (['soup', 'pumps', 'maps', 'washing'] as const).map((id) =>
    inSea(onShip(wreckAngle(id)).at(-2.2, -9.6)),
  ),
  chimneyTop: 8.2,
  pot: { ...inSea(onShip(wreckAngle('soup')).at(-1.7, -4.4)), y: LEVEL.deck + 1.2 },
  /** The gulls keep to whoever buys fish. */
  gulls: inSea(polar(wreckAngle('buyer'), 38)),
  pump: { ...inSea(pump.at(-1.4, 5.4)), y: LEVEL.deck + 2.44, turn: pump.turn + 180 },
  /** The third gangway, at the bow of the square: in, or let down for whom both other crews swear by. */
  gangway: {
    ...inSea(onShip(wreckAngle('square')).at(0, 11)),
    y: LEVEL.deck,
    turn: onShip(wreckAngle('square')).turn,
  },
  bell: { ...inSea(KEEL.at(-3.6, KEEL_END + 1.9)), y: 4.1, turn: KEEL.turn + 180 },
} as const;
