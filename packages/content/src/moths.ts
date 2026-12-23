import { lampAt, MOTHWICK_AT, WOOD_LAMPS } from './places/mothwick-wood.ts';

/** The moths of Mothwick Wood, in the order of the versions of the `moth-body` and `moth-wing` models. */
export const MOTH_IDS = ['paper', 'candle', 'fern', 'dusk', 'cinder'] as const;
export type MothId = (typeof MOTH_IDS)[number];

export interface MothKind {
  id: MothId;
  name: string;
  /** The bait it is, one piece for each caught. */
  bait: string;
  /** Its dust, first to last, for the sparks as it is caught. */
  colors: readonly number[];
}

/**
 * Bait that is caught and not bought. Moths fly from lamp to lamp of the wood
 * and go round each for a while; whoever has the keeper's net swings at them.
 * The room keeps the moths, the same for everybody, and says who caught which.
 * How often each kind comes is secret (`secret/moths.ts`).
 */
export interface MothRules {
  place: string;
  /** The quest from whose start the player has the net. */
  quest: string;
  kinds: readonly MothKind[];
  /** The lamps they go round, in the sea, and how far from one they are seen at most. */
  lamps: readonly { x: number; z: number }[];
  /** How high over the sea they fly. */
  y: number;
  /** How far a net reaches from the player's middle, in metres, and how far to each side, in radians. */
  reach: number;
  aside: number;
  /** A swing that misses sends moths this near off to another lamp. */
  startles: number;
  /** Seconds before the same player swings again. */
  rests: number;
  /** Seconds a moth stays in the wood. */
  stays: number;
}

export const MOTHS: MothRules = {
  place: 'mothwick-wood',
  quest: 'a-borrowed-net',
  kinds: [
    {
      id: 'paper',
      name: 'Paper Moth',
      bait: 'paper-moth',
      colors: [0xffffff, 0xf4f0e7, 0xddd0ba],
    },
    {
      id: 'candle',
      name: 'Candle Moth',
      bait: 'candle-moth',
      colors: [0xfff8e2, 0xf2c14e, 0xc8a040],
    },
    { id: 'fern', name: 'Fern Moth', bait: 'fern-moth', colors: [0xeafff0, 0x8fd0a0, 0x3f7a3a] },
    { id: 'dusk', name: 'Dusk Moth', bait: 'dusk-moth', colors: [0xe6e4ff, 0x7f78d8, 0x5a4aa0] },
    {
      id: 'cinder',
      name: 'Cinder Moth',
      bait: 'cinder-moth',
      colors: [0xffe0a0, 0xe0603c, 0x8f3a34],
    },
  ],
  lamps: WOOD_LAMPS.map((lamp) => {
    const [x, z] = lampAt(lamp);
    return {
      x: Math.round((MOTHWICK_AT.x + x) * 100) / 100,
      z: Math.round((MOTHWICK_AT.z + z) * 100) / 100,
    };
  }),
  y: 2.35,
  reach: 2.1,
  aside: 1.05,
  startles: 3,
  rests: 0.6,
  stays: 170,
};
