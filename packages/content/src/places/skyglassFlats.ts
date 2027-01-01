import type { Corner } from '../types.ts';
import { OLD_AT } from './duskquill/at.ts';
import shape from './skyglassFlats.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** How high the water lies over the sea, the salt under it, the rim round it and the bleached boards. */
export const FLATS = { water: 0.2, bed: -0.02, rim: 0.36, boards: 0.5 } as const;
/** The water of the flats, which mirrors the sky (`apps/client/src/skyglass`), round the place's middle. */
export const FLATS_PAN = shape.pan as unknown as Outline;

/**
 * Where the bench of eighty metres goes once everybody has built it (`halfMade.ts`): along the far
 * shore, its back to the sea, in pieces of 2.5 m. `turn` is in degrees. Until then pegs and a string
 * stand there, and nobody walks on that last metre and a half of salt either way.
 */
export const BENCH_PIECE = 2.5;
const salt = shape.land.salt as unknown as Outline;
const inwards = ([x, z]: Corner, by: number): Corner => {
  const share = 1 - by / Math.hypot(x, z);
  return [x * share, z * share];
};
const farShore = salt.slice(14, 32);
export const FLATS_BENCH: readonly { x: number; z: number; turn: number }[] = (() => {
  const line = farShore.map((corner) => inwards(corner, 0.8));
  const pieces: { x: number; z: number; turn: number }[] = [];
  let from = BENCH_PIECE / 2;
  line.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = line[i] ?? [bx, bz];
    const long = Math.hypot(bx - ax, bz - az);
    for (; from <= long && pieces.length < 80 / BENCH_PIECE; from += BENCH_PIECE) {
      const share = from / long;
      const turn = (Math.atan2(az - bz, bx - ax) * 180) / Math.PI;
      pieces.push({
        x: ax + (bx - ax) * share,
        z: az + (bz - az) * share,
        turn: Math.round(turn + 180),
      });
    }
    from -= long;
  });
  return pieces;
})();

/** The square of boards that the walk leads to, and how far it reaches from its middle. */
const BOARDS = { x: 0, z: 14, half: 2.6 } as const;

/** The one chair there. A corner of the map to Enough is folded under a leg of it (`enough.ts`). */
export const FLATS_CHAIR = { x: -14.2, z: -14.8 } as const;

/**
 * Skyglass Flats: a white salt pan with a hand of still water on it that mirrors
 * the sky, and not a tree anywhere. The water is walked in. Fish are seen before
 * the cast, as shadows on the salt (`shadows.ts`): whoever runs sends them off,
 * and whoever puts a bobber down softly ahead of one has it.
 */
export const SKYGLASS_FLATS: PlaceData = {
  sea: {
    id: 'skyglass-flats',
    name: 'Skyglass Flats',
    note: 'Still water that mirrors the sky. See the fish, then cast.',
    ...OLD_AT.flats,
    radius: 40,
  },
  area: 'far-isles',
  shore: [['isle-skyglass-flats', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 34.5],
    ['dock-end', 0, 0, 37.7],
    ...[30.1, 27.1, 24.1, 21.1, 18.1].map((z, i) => ['salt-walk', 0, 0, z, 0, i % 2] as const),
    ['salt-deck', BOARDS.x, 0, BOARDS.z],
  ],
  lamps: [
    ['salt-lamp', -1.25, 0, 28.6],
    ['salt-lamp', 1.25, 0, 21.2, 180],
    ['salt-lamp', -2.9, 0, 11.4],
    ['salt-lamp', 2.9, 0, 11.4, 180],
    ['salt-lamp', -14.5, 0, 9, 60],
    ['salt-lamp', 10.5, 0, -7, 200],
  ],
  things: [
    ['landing-bell', 2.4, FLATS.rim, 32.9, -10],
    ['salt-hut', -4.9, 0, 13.8, 90],
    ['salt-sledge', -3.4, FLATS.rim, 32.2, 70],
    ['salt-heap', -8.6, 0, 21.4, 0, 0],
    ['salt-heap', -11.6, 0, 19, 40, 1],
    ['salt-heap', -8.2, 0, 17.6, 80, 2],
    ['salt-heap', -14.8, 0, 16.4, 130, 0],
    ['salt-heap', 13.4, 0, 14.6, 20, 1],
    ['salt-heap', 16.4, 0, 12, 70, 0],
    ['salt-heap', 5.8, 0, -16.6, 10, 0],
    ['salt-heap', 2.6, 0, -19.2, 60, 2],
    ['salt-heap', 15.6, 0, -12.8, 100, 1],
    ['salt-crust', -4.6, 0, 26.6, 0, 0],
    ['salt-crust', 5.6, 0, 27.4, 50, 1],
    ['salt-crust', -21.6, 0, 11.6, 90, 2],
    ['salt-crust', 23.6, 0, 4.8, 30, 0],
    ['salt-crust', -24.6, 0, -5.4, 0, 1],
    ['salt-crust', -8.6, 0, -25.4, 80, 2],
    ['salt-crust', 19.6, 0, -18.2, 10, 1],
    ['salt-wader', 6.8, 0, 17.8, -30, 0],
    ['salt-wader', 10.4, 0, 18.9, 110, 1],
    ['salt-wader', -17.6, 0, 1.4, 60, 1],
    // At the far side, facing nothing at all.
    ['sky-chair', FLATS_CHAIR.x, 0, FLATS_CHAIR.z, 225],
  ],
  afloat: [
    ['rock', -37.6, -0.3, 11, 0, 1, 1.6],
    ['rock', 36.4, -0.3, -14.6, 80, 3, 1.7],
    ['buoy', 9.4, 0, 40.4],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: [farShore.map((corner) => inwards(corner, 1.35))],
  waters: [],
  pools: [{ habitat: 'skyglass', y: FLATS.water, outline: FLATS_PAN, still: true }],
  blocking: {
    'salt-lamp': 0.5,
    'salt-hut': 0.95,
    'salt-sledge': 0.8,
    'salt-heap': 0.75,
    'salt-wader': 0.6,
    'sky-chair': 0.7,
  },
  dock: {
    x: 0,
    z: 33.2,
    reach: 2.6,
    name: 'Skyglass Flats',
    sells: false,
    ferry: true,
    moorings: [
      { x: -5.4, z: 38, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 42.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
